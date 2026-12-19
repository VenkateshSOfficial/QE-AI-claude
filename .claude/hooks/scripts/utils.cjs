/**
 * utils.cjs: small helpers shared by the hook scripts.
 *
 * How a hook talks to Claude Code (https://code.claude.com/docs/en/hooks):
 *   - Claude Code sends a JSON description of the event on stdin:
 *       { session_id, hook_event_name, cwd, permission_mode, agent_type?, prompt?, tool_name?, tool_input? ... }
 *   - The script answers on stdout and with its exit code:
 *       exit 0, no output                                → no opinion (normal permission flow continues)
 *       exit 0 + {"hookSpecificOutput":{"hookEventName":"PreToolUse",
 *                 "permissionDecision":"deny","permissionDecisionReason":"..."}}  → block the tool call
 *       exit 2 + message on stderr                       → block (used when a guard crashes: fail closed)
 *
 * Note: in Claude Code any OTHER non-zero exit code (e.g. an uncaught exception, exit 1) is a
 * NON-blocking error and the tool call would go ahead. That is why runGuard() turns a crash into exit 2.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const rules = require('./rules.cjs');
const sdlc = require('../../../scripts/sdlc/sdlc.cjs'); // reuse the pipeline helpers (root, config, active feature)

// ───────────── reading the event ─────────────

/** Read the event Claude Code sends and give it one simple shape. */
function readEvent() {
  let raw = {};
  try { raw = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { raw = {}; }
  const root = sdlc.findRoot(); // the framework folder, found from this script's own location
  return {
    root,
    event: raw.hook_event_name || '',
    prompt: typeof raw.prompt === 'string' ? raw.prompt : '',
    toolName: raw.tool_name || '',
    args: raw.tool_input && typeof raw.tool_input === 'object' ? raw.tool_input : {},
    sessionId: raw.session_id || null,
    agent: raw.agent_type || null, // set when a subagent (or the --agent main thread) makes the call
    raw,
  };
}

// ───────────── understanding the tool call ─────────────
// Claude Code's built-in tool names. MCP tools are named mcp__<server>__<tool>.

const SHELL_TOOLS = ['Bash', 'PowerShell'];
const WRITE_TOOLS = ['Write', 'Edit', 'MultiEdit', 'NotebookEdit'];

const isShellTool = (name) => SHELL_TOOLS.includes(name);
const isWriteTool = (name) => WRITE_TOOLS.includes(name);

/** The terminal command, if the tool runs one. */
function getCommand(args) {
  return args && typeof args.command === 'string' ? args.command : '';
}

/** Every file path the tool call touches (Read/Write/Edit: file_path, NotebookEdit: notebook_path, Grep/Glob: path). */
function getPaths(args) {
  const out = new Set();
  if (!args || typeof args !== 'object') return [];
  for (const k of ['file_path', 'notebook_path', 'path']) {
    if (typeof args[k] === 'string' && args[k]) out.add(args[k]);
  }
  return [...out];
}

/**
 * All text the tool call would WRITE (Write: content, Edit: new_string, MultiEdit: edits[].new_string,
 * NotebookEdit: new_source). old_string is left out on purpose: it is the text being removed, so
 * deleting a leaked secret must not be blocked.
 */
function getWrittenText(args) {
  const parts = [];
  const walk = (v, key) => {
    if (typeof v === 'string') { if (!/path|^old_string$/i.test(key || '')) parts.push(v); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, k);
  };
  walk(args, '');
  return parts.join('\n');
}

/** Absolute or relative path → "folder/file.ext" relative to the repo, with forward slashes. */
function toRepoPath(root, p) {
  const abs = path.resolve(root, String(p));
  const rel = path.relative(root, abs);
  return (rel.startsWith('..') || path.isAbsolute(rel) ? abs : rel).replace(/\\/g, '/');
}

/**
 * If the path is inside the application folder (applicationDir in sdlc.config.json, default ../application),
 * return it relative to that folder (e.g. "src/app.ts"). Otherwise return null.
 */
function toAppPath(root, p) {
  const appDir = sdlc.applicationDir(root, sdlc.loadConfig(root));
  const rel = path.relative(appDir, path.resolve(root, String(p)));
  if (rel.startsWith('..') || path.isAbsolute(rel)) return null;
  return rel.replace(/\\/g, '/');
}

/** Simple glob match: "**" = any folders, "*" = anything except "/". */
function matchesAny(file, globs) {
  return globs.some((g) => {
    // Convert piece by piece so one replacement can't be rewritten by the next.
    const re = g.replace(/\*\*\/|\*\*|\*|\?|[.+^${}()|[\]\\]/g, (t) =>
      t === '**/' ? '(?:.*/)?' : t === '**' ? '.*' : t === '*' ? '[^/]*' : t === '?' ? '[^/]' : `\\${t}`);
    return new RegExp(`^${re}$`, 'i').test(file);
  });
}

// ───────────── secrets ─────────────

/** Names of the secret rules the text breaks (empty list = clean). */
function findSecrets(text, { inTestFile = false } = {}) {
  const hits = [];
  for (const rule of rules.SECRET_PATTERNS) {
    if (inTestFile && rule.allowedInTests) continue;
    const global = new RegExp(rule.pattern.source, rule.pattern.flags.replace('g', '') + 'g');
    for (const m of String(text).matchAll(global)) {
      if (rule.allowPlaceholders && rules.PLACEHOLDER_WORDS.test(m[1] || m[0])) continue;
      hits.push(rule.name);
      break;
    }
  }
  return hits;
}

/** Replace secrets with [REDACTED] before anything is written to the log. */
function redact(text) {
  let out = String(text || '');
  for (const rule of rules.SECRET_PATTERNS) out = out.replace(new RegExp(rule.pattern.source, rule.pattern.flags.replace('g', '') + 'g'), '[REDACTED]');
  return out;
}

// ───────────── audit log ─────────────

/** Append one line to .sdlc/audit/audit-YYYY-MM-DD.jsonl. Never throws. */
function log(root, entry) {
  try {
    const dir = path.join(root, '.sdlc', 'audit');
    fs.mkdirSync(dir, { recursive: true });
    const line = JSON.stringify({ time: new Date().toISOString(), ...entry });
    fs.appendFileSync(path.join(dir, `audit-${line.slice(9, 19)}.jsonl`), redact(line) + '\n');
  } catch { /* logging must never break the agent */ }
}

// ───────────── answering Claude Code ─────────────

/** No opinion: exit 0 with no output, so Claude Code's normal permission rules still apply. */
const allow = () => {};

function deny(evt, guard, reason) {
  log(evt.root, { event: 'PreToolUse', guard, decision: 'deny', tool: evt.toolName, agent: evt.agent || undefined, reason });
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: `[${guard}] ${reason}` },
  }));
}

/**
 * Run a guard. If the script itself crashes, exit with code 2: Claude Code then BLOCKS the tool call
 * (fail closed: a broken guard never lets things through). settings.json also sets "onFailure": "block".
 */
function runGuard(name, fn) {
  try {
    fn();
  } catch (e) {
    process.stderr.write(`[${name}] guard crashed, tool call blocked (fail closed): ${e && e.message ? e.message : e}\n`);
    process.exit(2);
  }
}

module.exports = { rules, sdlc, readEvent, isShellTool, isWriteTool, getCommand, getPaths, getWrittenText, toRepoPath, toAppPath, matchesAny, findSecrets, redact, log, allow, deny, runGuard };
