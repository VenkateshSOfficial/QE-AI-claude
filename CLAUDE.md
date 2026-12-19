# Agentic SDLC pipeline (Claude Code)

This repository delivers features through an **8-stage, human-gated SDLC pipeline**, driven by Claude Code subagents, skills, rules and hooks. It holds only the AI framework and the stage documents; the application is built in `../application`.

## How work flows
1. The `sdlc-orchestrator` agent runs the stages in order: requirements → architecture → design-review → impl-plan → implementation → code-review → verification → pull-request. Start it with `claude --agent sdlc-orchestrator`, or with `/sdlc-start` in a normal session.
2. Each stage is delegated to a specialist subagent (`.claude/agents/`) that writes one document under `docs/sdlc/<FEATURE>/<NN-stage>/`.
3. After every stage the orchestrator prints the stage status and **stops** until the human replies `APPROVE <stage>` or `REJECT <stage>: <reason>`.
4. All state (status, iteration, timeline) changes through `node scripts/sdlc/sdlc.cjs`, which rewrites the document front matter, the per-stage `status.md` and the feature dashboard `docs/sdlc/<FEATURE>/status.md`.

## Non-negotiable rules
- Never approve, reject or mark anything Approved on the human's behalf.
- Never hand-edit `status.md`, `sdlc-state.json`, `history/` snapshots or document front matter.
- No production code before requirements, architecture, design-review and impl-plan are all Approved.
- No secrets in prompts, code, documents or logs. No destructive or irreversible commands.
- If a hook or permission rule denies something, report the reason. Don't work around it.

## Conventions
- **The application is built in its own folder**, `../application` (`applicationDir` in `scripts/sdlc/sdlc.config.json`).
- Stable ids across documents: `FR-`, `NFR-`, `AC-`, `DR-`, `DD-`, `T-`, `CR-`, `VD-`.
- Branch per feature: `feature/<feature-id>`. Commit messages: `docs(sdlc): …` for documents, conventional commits for code.
- Missing data in generated output is shown as **"Not Found"**, never left blank or invented.

## Commands
- Pipeline board: `node scripts/sdlc/sdlc.cjs status`
- Framework tests: `node --test .claude/hooks/tests/hooks.test.cjs`
