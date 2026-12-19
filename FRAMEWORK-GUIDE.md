# Agentic SDLC with Claude Code: The Complete Guide

This guide explains every folder and file in `QE-AI-claude`: what each one is for, how the parts work together, and which parts Claude Code actually requires.

---

## Contents
1. [The idea in one minute](#1-the-idea-in-one-minute)
2. [The company analogy](#2-the-company-analogy)
3. [Folder map: every file](#3-folder-map-every-file)
4. [Agents: who does the work](#4-agents-who-does-the-work)
5. [Rules and CLAUDE.md: the automatic guidance](#5-rules-and-claudemd-the-automatic-guidance)
6. [Skills: know-how and slash commands](#6-skills-know-how-and-slash-commands)
7. [Settings: permissions, hooks, status line](#7-settings-permissions-hooks-status-line)
8. [Hooks: the security guards](#8-hooks-the-security-guards)
9. [The pipeline engine (sdlc.cjs)](#9-the-pipeline-engine-sdlccjs)
10. [Human approval: how it is enforced](#10-human-approval-how-it-is-enforced)
11. [What the framework produces](#11-what-the-framework-produces)
12. [A full run, start to finish](#12-a-full-run-start-to-finish)
13. [JIRA connection (MCP)](#13-jira-connection-mcp)
14. [Tests](#14-tests)
15. [Mandatory or optional?](#15-mandatory-or-optional)
16. [How to customise](#16-how-to-customise)
17. [Known limits](#17-known-limits)
18. [Reviewer questions and answers](#18-reviewer-questions-and-answers)
19. [Glossary](#19-glossary)

---

## 1. The idea in one minute

We give Claude Code a **user story** (from a file, pasted text or JIRA). Claude carries it through **8 stages**, like a real software team:

```text
 1 Requirements → 2 Architecture → 3 Design Review → 4 Implementation Plan
 → 5 Implementation → 6 Code Review → 7 Verification → 8 Pull Request
```

Three promises hold the framework together:

| Promise | How it is kept |
|---|---|
| **A human approves every stage** | The pipeline stops after each stage until you type `APPROVE <stage>` or `REJECT <stage>: <reason>` |
| **Every stage leaves a written record** | One document per stage. Its front matter holds the stage, date and time, iteration and status (Draft/Approved/Rejected), and every change goes into a timeline. Each stage also has its own `status.md`. |
| **The AI cannot break the rules** | Permission rules and hooks (small programs) check every message and every action, in the main session and in every subagent, and block anything unsafe |

---

## 2. The company analogy

Think of the framework as a **small software company**:

| Framework part | In the company | Answers |
|---|---|---|
| **CLAUDE.md** | The company handbook everyone reads on day one | *What* are the house rules? |
| **Agents** | Employees, each with one job title | *Who* does the work? |
| **Rules** | The rulebook pinned next to each document type | *What* must the result look like? |
| **Skills** | Training manuals on the shelf, plus speed-dial buttons | *How* is the job done? How do I start quickly? |
| **Permission rules** | Locked doors | *Where* may nobody go? |
| **Hooks** | Security guards and CCTV | *What is never allowed*? |
| **Pipeline engine** | The office manager who keeps the official records | *Where are we*, and *who approved what*? |
| **Tests** | The fire drill | *Do the guards really work*? |

**The key idea:** CLAUDE.md, agents, rules and skills are **text** that the AI reads. That is strong guidance, but an AI can still misread or ignore text. Permission rules, hooks and the engine are **code**: they run every time and cannot be talked out of a rule.

> **Guidance = text. Enforcement = code.**

---

## 3. Folder map: every file

```text
QE-AI-claude/
├── CLAUDE.md                         house rules, loaded into every session
├── README.md                         quick start
├── FRAMEWORK-GUIDE.md                this guide
├── .mcp.json                         JIRA connection (read-only; token from an environment variable)
├── .gitignore                        keeps .sdlc/, personal settings and secrets out of git
├── QE-AI-claude.code-workspace       VS Code: framework + ../application side by side
├── .claude/
│   ├── settings.json                 permissions (allow/ask/deny), hook wiring, status line, MCP approval
│   ├── agents/
│   │   ├── sdlc-orchestrator.md      the project manager (the one you talk to)
│   │   ├── requirements-analyst.md   stage 1
│   │   ├── solution-architect.md     stage 2
│   │   ├── design-reviewer.md        stage 3
│   │   ├── implementation-planner.md stage 4
│   │   ├── developer.md              stage 5
│   │   ├── code-reviewer.md          stage 6
│   │   ├── qa-verifier.md            stage 7
│   │   └── release-manager.md        stage 8
│   ├── rules/
│   │   ├── secure-coding.md          always loaded: security and governance
│   │   ├── sdlc-artifacts.md         any file under docs/sdlc/
│   │   └── sdlc-<stage>.md           one per stage document (8 files)
│   ├── skills/
│   │   ├── sdlc-start/ sdlc-resume/ sdlc-status/   slash commands you type
│   │   ├── sdlc-workflow/            engine commands + approval protocol + templates/ (8 document templates)
│   │   ├── requirements-elicitation/ architecture-design/ design-review-checklist/
│   │   └── task-breakdown/ code-review-checklist/ verification-suite/ pr-composer/
│   └── hooks/
│       ├── scripts/
│       │   ├── validate-prompt.cjs   guard 1: your messages
│       │   ├── security-check.cjs    guard 2: secrets, framework files, risky commands
│       │   ├── block-destructive.cjs guard 3: irreversible commands
│       │   ├── stage-gate.cjs        guard 4: right file, right stage
│       │   ├── audit-log.cjs         CCTV: one log line per event
│       │   ├── session-context.cjs   briefs Claude with the board at session start
│       │   ├── statusline.cjs        the line under the prompt
│       │   ├── rules.cjs             EVERY rule, in one place
│       │   └── utils.cjs             shared helpers (Claude Code's hook protocol lives here)
│       └── tests/hooks.test.cjs      98 tests
├── scripts/sdlc/
│   ├── sdlc.cjs                      the pipeline engine
│   └── sdlc.config.json              the 8 stages
└── docs/
    ├── user-stories/                 inputs (US-001 sample)
    └── sdlc/<FEATURE>/               outputs (created by the engine)

../application/                       the application being built (its own git repo)
```

---

## 4. Agents: who does the work

### The 9 agents

| Agent | Stage | Model · effort | Tools (least privilege) |
|---|---|---|---|
| `sdlc-orchestrator` | all | opus · high | Read, Grep, Glob, Edit, Write, Bash, Skill, `Agent(<the 8 stage agents>)`, JIRA |
| `requirements-analyst` | 1 | sonnet · high | Read, Grep, Glob, Edit, Write, JIRA (read-only). **No shell.** |
| `solution-architect` | 2 | opus · high | Read, Grep, Glob, Edit, Write, WebFetch, WebSearch. **No shell.** |
| `design-reviewer` | 3 | opus · high | Read, Grep, Glob, Edit, Write. **No shell.** |
| `implementation-planner` | 4 | sonnet · medium | Read, Grep, Glob, Edit, Write. **No shell.** |
| `developer` | 5 | sonnet · medium | everything except Agent and WebSearch |
| `code-reviewer` | 6 | opus · high | Read, Grep, Glob, Edit, Write, Bash (tests, audits) |
| `qa-verifier` | 7 | sonnet · medium | everything except Agent, WebSearch, WebFetch |
| `release-manager` | 8 | sonnet · medium | Read, Grep, Glob, Edit, Write, Bash (git, gh) |

Even where an agent has Edit or Write, the **stage gate** decides *which files* it may change: a reviewer can write its review but can't touch the code it reviews.

### Why the orchestrator is the main session
In Claude Code, a subagent starts with a fresh context and **cannot talk to the human**: it returns one final message to whoever called it. The orchestrator must ask you clarifying questions and wait for your APPROVE, so it has to be the session you are talking to. There are two ways to get that:

- `claude --agent sdlc-orchestrator`: the session *becomes* the orchestrator. Its `tools:` line includes `Agent(requirements-analyst, …, release-manager)`, so it can call **only** the 8 stage agents, and its `initialPrompt` shows the board straight away.
- `/sdlc-start` or `/sdlc-resume` in any session: the skill tells Claude to read `.claude/agents/sdlc-orchestrator.md` and follow it.

### Inside an agent file
```markdown
---
name: code-reviewer                       # must match the file name
description: Stage 6 SDLC specialist …    # when Claude should use it
tools: Read, Grep, Glob, Edit, Write, Bash
model: opus                               # opus | sonnet | haiku | full model id | inherit
effort: high                              # low | medium | high | xhigh | max
color: red                                # colour in the UI
skills:                                   # skills preloaded into its context at start
  - code-review-checklist
  - sdlc-workflow
---
# Code Reviewer (Stage 6)
…the agent's instructions (its system prompt)…
```

### The format every agent body follows
```text
# <Role> (Stage N)          who you are, in one paragraph
## Inputs / Procedure       numbered steps
## Guardrails               what must never happen (where relevant)
## Final message to the orchestrator   exactly what to return
```
The last section matters most in Claude Code: the final message is the only thing the orchestrator receives.

---

## 5. Rules and CLAUDE.md: the automatic guidance

**`CLAUDE.md`** is loaded at the start of every session (keep it short: under 200 lines). It holds the pipeline overview and the non-negotiable rules.

**`.claude/rules/*.md`** are smaller rule files. A rule with `paths:` front matter loads only when Claude reads or edits a matching file:

```markdown
---
paths:
  - "docs/sdlc/**/02-architecture/architecture.md"
---
# architecture.md: structure
Required sections: …
```

| Rule file | Loads when Claude opens… |
|---|---|
| `secure-coding.md` | always (no `paths:`) |
| `sdlc-artifacts.md` | any file under `docs/sdlc/` |
| `sdlc-requirements.md` … `sdlc-verification.md` | that stage's document |
| `sdlc-implementation.md` | the implementation log. The developer agent is told to read it explicitly, because application code lives in `../application`, outside this project, where path rules can't match. |

The `<!-- … -->` comment at the top of each rule is for humans; Claude Code strips it before loading.

---

## 6. Skills: know-how and slash commands

A skill is a folder with a `SKILL.md`. Claude sees only each skill's name and description until the skill is needed, which saves context.

### Slash commands (you type them)
| Command | What it does |
|---|---|
| `/sdlc-start <story>` | Injects the live board, makes the session act as orchestrator, starts stage 1 |
| `/sdlc-resume` | Injects the live board and continues from the next action |
| `/sdlc-status [stage]` | Read-only board and last 10 timeline events (runs on the cheaper `haiku` model) |

They use `disable-model-invocation: true`, so only **you** can trigger them, and the `` !`node …/sdlc.cjs status` `` line, which runs *before* Claude reads the skill, so Claude starts from real data.

### Know-how skills (preloaded into agents)
| Skill | Used by | Contents |
|---|---|---|
| `sdlc-workflow` | all agents | engine commands, templates, front matter, approval protocol |
| `requirements-elicitation` | requirements-analyst | ambiguity checklist, question rules, JIRA snapshot format, examples |
| `architecture-design` | solution-architect | steps, Mermaid pitfalls, example |
| `design-review-checklist` | design-reviewer | review lenses (incl. STRIDE), severity rubric, example |
| `task-breakdown` | implementation-planner | task rules, plan checks, example |
| `code-review-checklist` | code-reviewer | 7 areas, audit commands per ecosystem, severity, example |
| `verification-suite` | qa-verifier | AC mapping, mandatory edge cases, output quality checklist |
| `pr-composer` | release-manager | PR sections, title, changelog, safe publishing |

### Rule vs skill
| | Rule | Skill |
|---|---|---|
| Loaded | automatically, when a matching file is opened | when an agent preloads it or the task needs it |
| Size | short | long, with examples |
| Answers | *what* must the document contain | *how* to do the job well |

---

## 7. Settings: permissions, hooks, status line

`.claude/settings.json` is shared with the team through git. Personal overrides go in `.claude/settings.local.json` (git-ignored).

### Permissions: layer 1 of the defence
Claude Code checks these rules itself, before any hook runs:

| List | Examples | Effect |
|---|---|---|
| `allow` | `Bash(node scripts/sdlc/sdlc.cjs *)`, `Bash(git diff *)`, `Bash(node --test *)` | runs without asking you |
| `ask` | `Bash(git push *)`, `Bash(gh pr create *)` | Claude Code asks you to confirm |
| `deny` | `Edit(./.claude/hooks/**)`, `Edit(./.claude/settings.json)`, `Edit(./.sdlc/**)`, `Edit(./docs/sdlc/**/status.md)`, `Read(**/.env)`, `Bash(git push --force*)`, `Bash(gh pr merge*)` | always refused |

`additionalDirectories: ["../application"]` lets Claude work in the application folder.

### Hook wiring
Each hook names an **event**, an optional **matcher** (which tools), and a **command**:
```json
"PreToolUse": [
  { "matcher": "Write|Edit|MultiEdit|NotebookEdit",
    "hooks": [ { "type": "command",
                 "command": "node \"${CLAUDE_PROJECT_DIR}/.claude/hooks/scripts/stage-gate.cjs\"",
                 "timeout": 10, "onFailure": "block" } ] }
]
```

### Status line
`statusLine` runs `statusline.cjs`, which prints for example:
```text
SDLC FEAT-001 ██░░░░░░ 2/8 · design-review ⏳ Awaiting Approval (iter 1)
```

---

## 8. Hooks: the security guards

### 8.1 What a hook is
A hook is **"when X happens, run this script"**. Claude Code sends the script a JSON description of the event on stdin, for example:
```json
{ "hook_event_name": "PreToolUse", "session_id": "…", "agent_type": "developer",
  "tool_name": "Write", "tool_input": { "file_path": "C:\\…\\src\\app.ts", "content": "…" } }
```
The script answers with its output and exit code. To block a tool call:
```json
{ "hookSpecificOutput": { "hookEventName": "PreToolUse",
    "permissionDecision": "deny", "permissionDecisionReason": "[stage-gate] Application code is locked…" } }
```
No output means "no opinion": Claude Code's normal permission rules decide. The guards never answer "allow", so they can never switch off the `ask` and `deny` rules.

### 8.2 The flow
```text
you type ─► UserPromptSubmit ─► validate-prompt ─► (blocked? the prompt is erased)
                                                   (APPROVE/REJECT? ticket written + note to Claude)
Claude or a subagent picks a tool
        ─► permission rules (deny / ask / allow)
        ─► PreToolUse ─► security-check (all tools)
                       ─► block-destructive (Bash, PowerShell)
                       ─► stage-gate (Write, Edit, MultiEdit, NotebookEdit)
        ─► the tool runs ─► PostToolUse / PostToolUseFailure ─► audit-log
session start, resume, /clear, compaction ─► SessionStart ─► session-context + audit-log
```

### 8.3 The guards
| Guard | Blocks |
|---|---|
| **validate-prompt** | empty or huge messages; secrets (AWS, GitHub, Anthropic/OpenAI, Slack, Stripe, private keys, JWTs, passwords); prompt injection ("ignore previous instructions", "disable the hooks", "auto-approve"); APPROVE/REJECT for a stage that isn't waiting; REJECT without a reason |
| **security-check** | reading or writing secret files (`.env`, `*.pem`, `*.key`, `id_rsa`, `.ssh/`); writing framework files (hooks, settings, engine, `.sdlc/`, status files, history); writing secrets into code (fake ones allowed in test files); risky commands (print env vars, upload files, `--no-verify`, `--dangerously-skip-permissions`, `disableAllHooks`); shell commands that change framework files |
| **block-destructive** | force-push, push to main, `reset --hard`, `git clean -f`, `branch -D`, history rewrites, `gh pr merge`, SQL DROP/TRUNCATE/DELETE without WHERE, disk formatting, `chmod 777`, `sudo`, shutdown, `curl … \| bash`, `terraform destroy`, `npm publish`, recursive deletes (except rebuildable folders such as `node_modules`, `dist`, `coverage`) |
| **stage-gate** | application code inside the framework folder; application files outside the implementation stage (tests allowed during verification, `CHANGELOG.md` during pull-request); editing a stage document that isn't open; editing an Approved document |

### 8.4 The helpers
| File | Purpose |
|---|---|
| `rules.cjs` | every list and pattern the guards use, each with a comment. The only file to edit to change a rule. |
| `utils.cjs` | reads Claude Code's event JSON, extracts paths, commands and written text, matches globs, finds and redacts secrets, writes the log, answers deny. An Edit's `old_string` isn't scanned, so removing a leaked secret is never blocked. |

### 8.5 Safety design
- **Fail closed.** In Claude Code, exit code 1 is a *non-blocking* error, so the tool call would go ahead. Each guard therefore turns **any** crash, including a broken `require`, into exit code **2**, which blocks. `"onFailure": "block"` in `settings.json` adds a second net (it also covers timeouts).
- **Never lock you out.** validate-prompt, session-context and audit-log swallow their own errors.
- **Subagents included.** PreToolUse hooks run for every subagent's tool calls too. The log records which agent acted (`agent_type`).
- **Paths normalised.** Claude sends absolute Windows paths with backslashes; the guards convert them before matching.

---

## 9. The pipeline engine (`sdlc.cjs`)

### 9.1 Why it exists
Text can tell an AI to "mark the stage approved", but only code can make sure it happens the same way every time and only with a human's say-so. The engine is the **only** thing that changes stage status.

### 9.2 Commands
| Command | Effect |
|---|---|
| `init --id FEAT-001 --title "…" [--story file]` | creates `docs/sdlc/FEAT-001/` with every status file |
| `start <stage>` | refuses if an earlier stage isn't Approved; copies the template; status In Progress |
| `submit <stage> --summary "…"` | refuses missing sections or `{{placeholders}}`; status Awaiting Approval |
| `approve <stage>[,<stage>]` | needs the human's ticket (else exit 3); status Approved |
| `reject <stage>` | needs the ticket; saves `history/<doc>.v<N>.md`; iteration +1; Changes Requested |
| `revise <stage> --reason "…"` | reopens an Approved stage as a new iteration |
| `note <stage> --event "…"` | adds a timeline entry |
| `validate [<stage>]` | checks sections and placeholders |
| `status [<stage>]` | prints the board |
| `pr-body` | writes the PR body to `../application/.git/PR_BODY.md` |

### 9.3 Stage lifecycle
```text
Not Started → In Progress → Awaiting Approval → Approved
                   ↑               │ reject
                   └── Changes Requested ◄┘     (revise also leads here from Approved)
```

### 9.4 Its settings: `sdlc.config.json`
Stage ids, titles, owning agent, document name and required sections; `templatesDir` (`.claude/skills/sdlc-workflow/templates`); `applicationDir` (`../application`); and how long an approval ticket stays valid (30 minutes).

---

## 10. Human approval: how it is enforced

```text
you: "APPROVE architecture"
  └► validate-prompt (UserPromptSubmit)
       ✓ architecture exists and is Awaiting Approval
       → writes .sdlc/approval.json {decision, stages, by: <git user.name>, featureId, createdAt}
       → adds a note for Claude: "run node scripts/sdlc/sdlc.cjs approve architecture"
orchestrator: node scripts/sdlc/sdlc.cjs approve architecture
  └► engine reads the ticket: right decision? right feature? right stages? under 30 minutes old?
       ✓ → stage Approved, approved_by recorded, ticket DELETED (one-time use)
       ✗ → exit code 3: "ask the human to type it again"
```

What stops the AI from forging the ticket:
1. `permissions.deny` contains `Edit(./.sdlc/**)`: Claude Code refuses the edit itself.
2. `security-check` denies any Write/Edit under `.sdlc/` and any shell command that mentions `.sdlc`.
3. Subagents never get approval instructions; only the orchestrator runs approve/reject.

---

## 11. What the framework produces

```text
docs/sdlc/FEAT-001/
├── status.md                     dashboard: progress bar, stage board, next action, full timeline
├── sdlc-state.json               the data behind it
├── 01-requirements/
│   ├── requirements.md           the document (front matter + body)
│   ├── status.md                 this stage's status and timeline
│   └── history/requirements.v1.md   earlier iterations (after a reject or revise)
├── 02-architecture/ … 08-pull-request/
../application/                   source, tests, CHANGELOG.md (its own git repo and feature branch)
```

### Front matter of a stage document (generated)
```yaml
---
artifact: "architecture.md"
feature_id: "FEAT-001"
stage: 2
stage_id: "architecture"
stage_name: "Architecture"
generated_by: "solution-architect"
status: "Approved"          # Draft | Approved | Rejected
iteration: 2
created_at: "2026-12-19T10:02:11Z"
updated_at: "2026-12-19T11:40:03Z"
approved_by: "Venkatesh S"
approved_at: "2026-12-19T11:40:03Z"
source_story: "docs/user-stories/US-001-automated-documentation-sync.md"
timeline:
  - at: "2026-12-19T10:02:11Z"
    iteration: 1
    event: "stage started (iteration 1 draft created)"
    status: "Draft"
    actor: "orchestrator"
---
```

---

## 12. A full run, start to finish

| # | What happens | Who or what |
|---|---|---|
| 1 | `claude --agent sdlc-orchestrator` (or `/sdlc-start PROJ-123`) | you |
| 2 | Session briefed with the board; status line shows the feature | session-context hook, statusline |
| 3 | Message checked: no secrets, no tricks | validate-prompt |
| 4 | Story fetched from JIRA and saved to `docs/user-stories/` | orchestrator + JIRA tools |
| 5 | `init`, then branch `feature/feat-001` created | orchestrator + engine |
| 6 | `start requirements`; template copied; status box shown | engine |
| 7 | Requirements analyst (subagent) reads the story and returns clarifying questions | requirements-analyst + elicitation skill |
| 8 | The orchestrator asks you; you answer; the analyst writes `requirements.md` | you, orchestrator, analyst, rule |
| 9 | `submit requirements`: sections checked; Awaiting Approval | engine |
| 10 | You type `APPROVE requirements`; ticket created; `approve` run; committed | you, hook, engine |
| 11 | Stages 2–4 repeat the cycle; code stays **locked** throughout | stage-gate |
| 12 | Stage 5: `../application` repo created if needed; developer builds and tests there | orchestrator, developer |
| 13 | Stages 6–7: review, then verification (only tests may change) | code-reviewer, qa-verifier, stage-gate |
| 14 | Stage 8: PR description + CHANGELOG; after your approval, push (you confirm) and `gh pr create` (you confirm) | release-manager, `ask` rules |
| ∞ | Throughout: risky actions blocked, everything logged with the acting agent | security, destructive, audit hooks |

---

## 13. JIRA connection (MCP)

**File:** `.mcp.json` at the project root (Claude Code's project MCP format)

```json
{ "mcpServers": { "mcp-atlassian": {
    "type": "stdio", "command": "mcp-atlassian",
    "env": { "JIRA_URL": "https://…", "JIRA_PERSONAL_TOKEN": "${JIRA_PERSONAL_TOKEN}", "READ_ONLY_MODE": "true" } } } }
```

- **MCP** (Model Context Protocol) lets Claude use outside tools. Here, it lets Claude read JIRA issues.
- `${JIRA_PERSONAL_TOKEN}` is expanded from an **environment variable on your computer**. The token is never written in any file.
- `READ_ONLY_MODE: true` means Claude can read JIRA but never create, edit or comment on issues.
- `enabledMcpjsonServers` in `settings.json` pre-approves this server. Only the orchestrator and the requirements analyst list its tools (`mcp__mcp-atlassian__*`).
- Check it with `/mcp` inside Claude Code.

Setup: `pip install mcp-atlassian`, then `setx JIRA_PERSONAL_TOKEN "<token>"`, then restart your terminal or VS Code.

---

## 14. Tests

**File:** `.claude/hooks/tests/hooks.test.cjs` (run with `node --test .claude/hooks/tests/hooks.test.cjs`)

A **fire drill for the guards**. It pretends to be Claude Code, sends each hook the exact JSON Claude Code would send, and checks the answers. There are **98 tests**:

| Area | Examples |
|---|---|
| Prompt checks | blocks an empty message, an AWS key, "ignore previous instructions", "auto-approve"; blocked prompts are logged |
| Security | blocks `.env` (relative and absolute paths), edits to hooks and `settings.json`, the approval ticket; allows fake passwords in tests; blocks real keys everywhere; Edit/MultiEdit/NotebookEdit; removing a secret is allowed; `--dangerously-skip-permissions` blocked |
| Fail closed | a runtime crash **and** a module that fails to load both give exit code 2 |
| Destructive commands | 19 dangerous commands blocked, 7 safe ones allowed, PowerShell included |
| Stage gate | code locked before implementation; approved documents frozen; subagent calls gated; tests only in verification; CHANGELOG only in pull-request |
| Audit, briefing, status line | secrets redacted, agent recorded; SessionStart context; status line text |
| Engine | can't skip stages; `submit` refuses templates; `approve` without your APPROVE fails with exit 3; reject creates v1 in history and iteration 2; revise |
| Configuration | every hook script exists; guards fail closed and cover the right tools; deny rules present; 9 agents with valid front matter and existing skills; every stage has an agent and template; slash commands are user-only; rules have valid `paths`; JIRA token comes from the environment |

The tests run in a temporary folder, so your project is never touched and Claude isn't needed. Expected result: `pass 98, fail 0`.

---

## 15. Mandatory or optional?

| Part | Required by Claude Code? | Official location (if you use it) |
|---|---|---|
| `CLAUDE.md` | ❌ optional | `./CLAUDE.md` or `./.claude/CLAUDE.md` |
| Subagents | ❌ optional | `.claude/agents/*.md` |
| Rules | ❌ optional | `.claude/rules/*.md` |
| Skills / slash commands | ❌ optional | `.claude/skills/<name>/SKILL.md` |
| Settings (permissions, hooks, status line) | ❌ optional | `.claude/settings.json` |
| MCP (JIRA) | ❌ optional | `.mcp.json` |
| Hook scripts | needed only because hooks run a program | any language; ours are Node.js |
| `scripts/sdlc`, templates, tests | ❌ not a Claude Code concept | **our own design** |

**In one sentence:** Claude Code works without any of this. Every part is an **official, optional Claude Code customisation**, placed where the docs say, and our scripts add the enforcement that text alone can't guarantee.

---

## 16. How to customise

| I want to… | Change |
|---|---|
| Block another command | add `{ name, pattern }` to `DESTRUCTIVE_COMMANDS` in `rules.cjs` (and, for defence in depth, a `Bash(...)` entry in `permissions.deny`) |
| Allow deleting another build folder | add it to `SAFE_TO_DELETE` in `rules.cjs` |
| Build the application somewhere else | `applicationDir` in `scripts/sdlc/sdlc.config.json` **and** `additionalDirectories` in `settings.json` |
| Treat another file type as application code | add it to `CODE_PATHS` in `rules.cjs` |
| Add a secret pattern | add it to `SECRET_PATTERNS` in `rules.cjs` |
| Change a document's required sections | `requiredSections` in `sdlc.config.json` **and** the template in `.claude/skills/sdlc-workflow/templates/` |
| Change what a document must contain | its file in `.claude/rules/` |
| Use a different model or effort | `model:` / `effort:` in the agent file |
| Let an agent use another tool | its `tools:` (or `disallowedTools:`) line |
| Always start as the orchestrator | add `"agent": "sdlc-orchestrator"` to your `.claude/settings.local.json` |
| Point to another JIRA | `JIRA_URL` in `.mcp.json` |

After changing any rule, run the tests: `node --test .claude/hooks/tests/hooks.test.cjs`.

> Agents can't change the hooks, settings or engine (deny rules and the security hook protect them). Edit them yourself.

---

## 17. Known limits

Worth saying openly to a reviewer:

- **Guardrails, not a sandbox.** The guards catch common risky actions. A determined, clever script could still find a way around them (for example, by building a path at runtime). For OS-level isolation, enable Claude Code's sandbox (`sandbox.enabled` in settings, on macOS, Linux and WSL2); on GitHub, add branch protection, required reviews and secret scanning.
- **Terminal edits aren't stage-gated.** Files changed by a terminal command (rather than the Write/Edit tools) skip the stage gate, but secret, framework and destructive checks still apply.
- **The audit log is a plain file.** It shows what happened but can't prove nobody edited it.
- **Version-dependent fields.** `onFailure` on hooks needs Claude Code v2.1.295+; older versions ignore it, but the guards still fail closed through exit code 2. Unknown agent and skill fields are ignored, not errors.
- **Permission rules match command text.** `Bash(git push --force*)` won't catch every spelling, which is why the regex guards stay as layer 2.

---

## 18. Reviewer questions and answers

**Why 9 agents instead of one?**
Separation of duties and least privilege: the writer isn't the reviewer, no agent can approve, and each one gets only the tools its job needs. In Claude Code each subagent also has its own fresh context, so a reviewer isn't biased by the conversation that produced the code.

**Why is the orchestrator not a subagent?**
Subagents can't talk to the human. The agent that asks for your approval has to be the main session.

**Why both rules and skills?**
Rules are short and load automatically when a matching document is opened. Skills are longer know-how with examples, loaded only when needed. This saves the AI's working memory, and one skill can serve many agents.

**Why permission rules *and* hooks?**
Permission rules are simple, built into Claude Code and fast, but match text patterns only. Hooks understand context (which stage is open, whether a file is a test, what the content contains). Two independent layers mean one mistake doesn't open the door.

**How is human-in-the-loop guaranteed?**
Only a message *you* type creates the one-time approval ticket. The engine refuses to approve without it, and both a deny rule and a hook stop the AI from creating it.

**How do you know the guards work?**
98 automated tests, plus the audit log of every allowed and blocked action, naming the agent that acted.

**What happens when a stage is rejected?**
The old version is saved as `history/<doc>.v1.md` with status *Rejected*. The iteration goes up, the timeline records who rejected it and why, and the agent reworks it.

**What happens when the conversation gets long?**
Claude Code compacts (summarises) it. The `SessionStart` hook fires again on `compact` and re-injects the live board, and all real state lives in files anyway.

**Is this structure from the official docs?**
Yes: folder names, file formats, front matter fields and hook I/O follow the Claude Code documentation (code.claude.com/docs). The pipeline engine, templates and tests are our own additions.

---

## 19. Glossary

| Term | Meaning |
|---|---|
| **CLAUDE.md** | Project memory file Claude Code loads into every session |
| **Agent / subagent** | A Claude persona with one job, defined in `.claude/agents/<name>.md`; runs in its own context |
| **Main thread** | The session you talk to; `claude --agent <name>` makes an agent the main thread |
| **Rule** | A file in `.claude/rules/`, loaded always or when a file matching its `paths:` is opened |
| **Skill** | A know-how package (`SKILL.md`); also how slash commands are defined |
| **Hook** | A script Claude Code runs automatically at an event; it can block actions |
| **PreToolUse** | The moment just before a tool (Read, Write, Edit, Bash …) runs |
| **Matcher** | The tool-name pattern that decides which hooks run for a tool call |
| **Permission rule** | An `allow` / `ask` / `deny` entry in `settings.json`, enforced by Claude Code |
| **Front matter** | The YAML block between `---` lines at the top of a file |
| **Artifact** | The document a stage produces (e.g. `requirements.md`) |
| **Iteration** | Version number of a stage document; goes up on every rejection or revision |
| **Approval ticket** | `.sdlc/approval.json`: one-time proof that the human typed APPROVE/REJECT |
| **Fail closed** | If a guard breaks, the action is denied rather than allowed |
| **Compaction** | Claude Code summarising a long conversation to free context |
| **MCP** | Model Context Protocol: how Claude connects to outside tools such as JIRA |
| **Audit log** | The record of every event, in `.sdlc/audit/` |
| **`.cjs`** | A JavaScript file run by Node.js |
