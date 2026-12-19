/**
 * HOOK 5: audit-log.cjs              (events: SessionStart/End, PostToolUse, PostToolUseFailure,
 *                                     SubagentStart/Stop, Stop, PreCompact)
 *
 * Writes one line per event to .sdlc/audit/audit-YYYY-MM-DD.jsonl. Like CCTV: it records, never blocks.
 * Secrets are replaced with [REDACTED]. Blocked actions are logged by the guard that blocked them.
 *
 * Read the log:  type .sdlc\audit\audit-2026-12-19.jsonl      (Windows)
 *                cat  .sdlc/audit/audit-2026-12-19.jsonl      (Mac/Linux)
 */
'use strict';

const u = require('./utils.cjs');

try {
  const evt = u.readEvent();
  const r = evt.raw;
  const entry = { event: evt.event || process.argv[2] || 'unknown', session: evt.sessionId || undefined };
  if (evt.agent) entry.agent = evt.agent; // which subagent acted (requirements-analyst, developer …)
  if (evt.toolName) {
    entry.tool = evt.toolName;
    const cmd = u.getCommand(evt.args);
    if (cmd) entry.command = cmd.slice(0, 300);
    const files = u.getPaths(evt.args).map((p) => u.toRepoPath(evt.root, p));
    if (files.length) entry.files = files;
  }
  if (r.error) entry.error = String(r.error.message || r.error).slice(0, 300); // PostToolUseFailure
  if (r.source) entry.source = r.source; // SessionStart: startup | resume | clear | compact
  if (r.reason) entry.reason = String(r.reason).slice(0, 200); // SessionEnd
  if (r.trigger) entry.trigger = r.trigger; // PreCompact: manual | auto
  u.log(evt.root, entry);
} catch { /* never block */ }
