# Agentic SDLC with Claude Code

Claude Code takes a user story through **8 stages**, from requirements to pull request. **A human approves every stage**:

```text
Requirements → Architecture → Design Review → Implementation Plan → Implementation → Code Review → Verification → Pull Request
     ⏸ APPROVE      ⏸ APPROVE       ⏸ APPROVE          ⏸ APPROVE           ⏸ APPROVE      ⏸ APPROVE      ⏸ APPROVE      ⏸ APPROVE
```

Each stage produces one document with front matter (stage, date and time, iteration, Draft/Approved/Rejected status, timeline), plus its own `status.md`. Hooks and permission rules guard everything the AI does, including every subagent.

This is the Claude Code edition of the `QE-AI-copilot` framework: the same pipeline, engine and governance, rebuilt on Claude Code's own building blocks.

> 📘 New to this? Read **[FRAMEWORK-GUIDE.md](FRAMEWORK-GUIDE.md)**: the whole framework explained in plain language, file by file.

---

## 1. The project at a glance

```text
CLAUDE.md              general rules Claude reads at the start of every session
.claude/
├── settings.json      hook wiring + permission rules (allow / ask / deny) + status line + MCP approval
├── agents/            9 AI team members: 1 orchestrator (the one you talk to) + 8 stage specialists
├── rules/             rules Claude loads automatically when it opens a matching stage document
├── skills/            know-how loaded when needed (checklists, templates) + the /sdlc-* slash commands
└── hooks/
    ├── scripts/       5 guards + session briefing + status line + rules.cjs (every rule) + utils.cjs
    └── tests/         98 automatic tests proving the guards and the configuration work
scripts/sdlc/
├── sdlc.cjs           the record keeper: the only thing that changes stage status
└── sdlc.config.json   the 8 stages: names, agents, documents, required sections
docs/
├── user-stories/      input stories (sample included)
└── sdlc/<FEATURE>/    OUTPUT: 8 stage folders, each with its document + status.md, plus the dashboard
.mcp.json              JIRA connection (the token comes from an environment variable, never this file)

../application/        THE APPLICATION: its own folder and git repo NEXT TO this framework
```

| Part | Think of it as | Claude Code feature |
|---|---|---|
| `CLAUDE.md` | the company handbook | [Memory](https://code.claude.com/docs/en/memory) |
| Agents | employees with one job each | [Subagents](https://code.claude.com/docs/en/sub-agents) (`.claude/agents/*.md`) |
| Rules | the rulebook next to each document type | [Path-scoped rules](https://code.claude.com/docs/en/memory) (`.claude/rules/*.md` with `paths:`) |
| Skills | manuals on the shelf + speed-dial buttons | [Skills](https://code.claude.com/docs/en/skills) (`.claude/skills/<name>/SKILL.md`) |
| Hooks | security guards and CCTV | [Hooks](https://code.claude.com/docs/en/hooks) (in `.claude/settings.json`) |
| Permissions | locked doors | [Permission rules](https://code.claude.com/docs/en/permissions) (in `.claude/settings.json`) |
| `scripts/sdlc` | the official record keeper | Our own design |

---

## 2. Guards in 2 minutes

Two layers, both enforced by code that the AI can't argue with:

```text
 Layer 1  permissions.deny     Claude Code itself refuses: editing hooks/settings/engine/status files,
          (settings.json)      reading .env and keys, force-push, reset --hard, gh pr merge, sudo …

 Layer 2  hooks (scripts)
   You press Enter ──► validate-prompt     empty? secret? "ignore your rules"? → prompt erased
                       (also records APPROVE / REJECT as a one-time ticket)

   Any agent wants a tool ──► security-check      secret files, framework files, secrets in code, risky commands
                              block-destructive   rm -rf, force-push, reset --hard, DROP TABLE, sudo …
                              stage-gate          app code only in ../application, only in the right stage
                       any "deny" ──► the tool call does not happen (also inside subagents)

   Session starts / resumes / compacts ──► session-context   briefs Claude with the live board
   After anything happens ──► audit-log    one line per event in .sdlc/audit/ (secrets redacted, agent named)
```

| Your requirement | Script | Claude Code event |
|---|---|---|
| User prompt validation | `validate-prompt.cjs` | `UserPromptSubmit` |
| Security checks | `security-check.cjs` | `PreToolUse` (all tools) |
| Prevent destructive commands | `block-destructive.cjs` | `PreToolUse` (`Bash\|PowerShell`) |
| Stage order (governance) | `stage-gate.cjs` | `PreToolUse` (`Write\|Edit\|MultiEdit\|NotebookEdit`) |
| Audit logging | `audit-log.cjs` | `PostToolUse`, `PostToolUseFailure`, `SessionStart/End`, `SubagentStart/Stop`, `Stop`, `PreCompact` |
| Never lose the thread | `session-context.cjs` | `SessionStart` (startup, resume, clear, compact) |

**To change a rule**, edit [`.claude/hooks/scripts/rules.cjs`](.claude/hooks/scripts/rules.cjs). Every list (secret patterns, blocked commands, protected files, code paths) lives there with a comment. Then run the tests.

**Fail closed:** in Claude Code, a hook that crashes with exit code 1 would *allow* the action. So every guard turns any crash (even a broken `require`) into exit code **2**, which blocks, and `settings.json` also sets `"onFailure": "block"`. A crash in the prompt check, the briefing or the audit log never locks you out.

---

## 3. How a human approval works (why the AI can't approve itself)

1. The orchestrator submits a stage and asks you to review it.
2. You type `APPROVE architecture` (or `REJECT architecture: add retry logic`).
3. The prompt hook checks that the stage is waiting, writes a one-time ticket `.sdlc/approval.json`, and tells Claude which command to run.
4. The orchestrator runs `node scripts/sdlc/sdlc.cjs approve architecture`. The engine uses the ticket and deletes it.
5. With no ticket, the command fails (exit code 3). The security hook **and** a permission deny rule stop the AI from writing the ticket itself.

On **REJECT**, the old version is saved to `history/<document>.v1.md` (status *Rejected*), the iteration goes to 2, and the agent reworks it.

---

## 4. Getting started

Requirements: Node.js 18+, git, Claude Code (CLI or the VS Code extension, a recent version: `onFailure` on hooks needs v2.1.295+), and the GitHub CLI (`gh`) for the last stage.

1. Open the folder in Claude Code (VS Code: open **`QE-AI-claude.code-workspace`**, which shows the framework and `../application` side by side). **Trust the folder** when asked: project hooks, agents and settings load only in trusted folders.
2. Check the guards work:
   ```bash
   node --test .claude/hooks/tests/hooks.test.cjs
   ```
   Expected: `pass 98`, `fail 0`.
3. Check Claude Code sees everything: `/agents` lists the 9 agents, `/hooks` lists the hooks, and the status line shows `SDLC: no feature yet`.
4. Start a run, in either of these ways:
   - **Recommended (CLI):** `claude --agent sdlc-orchestrator`. The whole session *is* the orchestrator, and it may call only the 8 stage agents.
   - **Any session (CLI or VS Code):** type
     ```text
     /sdlc-start docs/user-stories/US-001-automated-documentation-sync.md
     ```
5. Answer the clarifying questions. At each stage, reply with one line:
   ```text
   APPROVE requirements
   REJECT architecture: add a retry strategy for API rate limits
   ```
6. Watch progress in the status line, in `docs/sdlc/<FEATURE>/status.md`, with `/sdlc-status`, or with `node scripts/sdlc/sdlc.cjs status`. Come back later with `/sdlc-resume`.

**Models:** each agent picks a model alias (`opus` for orchestration, architecture and reviews; `sonnet` for writing, coding and testing) and an `effort` level. Change them in `.claude/agents/*.md`.

### JIRA (optional)
1. `pip install mcp-atlassian`
2. Set your token as an environment variable (Windows: `setx JIRA_PERSONAL_TOKEN "<token>"`), then restart your terminal or VS Code.
3. Change `JIRA_URL` in `.mcp.json` to your JIRA server if it's different. Check the connection with `/mcp`.
4. `/sdlc-start PROJ-123`. The story is saved to `docs/user-stories/PROJ-123.md` and Stage 1 starts.

Never put the token in `.mcp.json` or any other file.

---

## 5. What changed from the Copilot edition

| Copilot edition | Claude Code edition | Why |
|---|---|---|
| `.github/copilot-instructions.md` | `CLAUDE.md` | Claude's always-loaded project memory |
| `.github/agents/*.agent.md` | `.claude/agents/*.md` | Claude subagent format: `tools`, `disallowedTools`, `model`, `effort`, `skills`, `color` |
| Orchestrator as a chat agent | Orchestrator as the **main thread** (`--agent`) with `Agent(...)` allowlist, or via `/sdlc-start` | Subagents can't talk to the human, so the one that asks for approval must be the main session |
| `.github/instructions/*.instructions.md` (`applyTo`) | `.claude/rules/*.md` (`paths:`) | Claude loads a rule when it opens a matching file |
| `.github/prompts/*.prompt.md` | `.claude/skills/sdlc-{start,resume,status}/` with `disable-model-invocation: true` | Skills are Claude's slash commands; `` !`sdlc.cjs status` `` injects the live board |
| `.github/hooks/hooks.json` | `hooks` in `.claude/settings.json` with matchers | Claude's hook wiring; matchers send each tool only to the guards that care |
| `{"permissionDecision":"deny"}` | `{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny",…}}` | Claude's hook output format |
| Crash → exit 1 → denied | Crash → **exit 2** → denied (+ `onFailure: block`) | In Claude, exit 1 is a non-blocking error |
| `blocked-prompt.json` safety net | removed | Claude Code really erases a blocked prompt |
| Hooks only | Hooks **+ permission deny/ask rules** | Two independent layers; `git push` / `gh pr create` ask you first |
| — | `session-context` hook | Board re-injected after `/clear` and context compaction |
| — | status line | Current feature and stage always visible |
| 74 tests | 98 tests | Claude event format, PowerShell, MultiEdit, fail-closed on load errors, config integrity |

**Bug fixed on the way:** the release manager was told to update `../application/CHANGELOG.md` during the pull-request stage, but the stage gate locked every application file then. The gate now allows `CHANGELOG.md` (only) while pull-request is open.

**Honest limits** (worth saying to a reviewer):
- Guards catch the common risky actions. They are not a sandbox: a determined script could still find a way around them. For stronger isolation, turn on Claude Code's [sandbox](https://code.claude.com/docs/en/settings) and, on GitHub, branch protection and required reviews.
- File edits made through the terminal (not the edit tools) aren't stage-gated, although secret and destructive checks still apply.
- The audit log is a plain file, so it can show what happened but can't prove nobody edited it.

---

## References
- Claude Code: [Subagents](https://code.claude.com/docs/en/sub-agents) · [Skills](https://code.claude.com/docs/en/skills) · [Memory & rules](https://code.claude.com/docs/en/memory) · [Hooks](https://code.claude.com/docs/en/hooks) · [Settings](https://code.claude.com/docs/en/settings) · [Permissions](https://code.claude.com/docs/en/permissions) · [MCP](https://code.claude.com/docs/en/mcp)
