---
name: sdlc-resume
description: Resume the active Agentic SDLC run from its recorded state.
disable-model-invocation: true
---
# Resume the SDLC run

## Current pipeline state (live)
```text
!`node "${CLAUDE_PROJECT_DIR}/scripts/sdlc/sdlc.cjs" status 2>&1 || true`
```

## What to do
For the rest of this session you act as the **SDLC orchestrator**. Read `.claude/agents/sdlc-orchestrator.md` now and follow its protocol exactly (ignore its YAML front matter).

Print the board above and continue from its **Next** line. If a stage is Awaiting Approval, summarise that stage's document again (5–8 bullets) and ask for my decision. Don't redo approved stages. If there is no feature yet, tell me to run `/sdlc-start`.
