---
name: sdlc-status
description: Show the current SDLC stage board, the status of one stage, and recent timeline events (read-only).
argument-hint: "[stage id, e.g. architecture]"
disable-model-invocation: true
allowed-tools: Read
model: haiku
---
# SDLC status (read-only)

## Board (live)
```text
!`node "${CLAUDE_PROJECT_DIR}/scripts/sdlc/sdlc.cjs" status 2>&1 || true`
```

Stage asked about (optional): $ARGUMENTS

## What to do
- Present the board above: the current stage, iterations, approvals and the next action.
- Read `docs/sdlc/<active feature>/status.md` and list the last 10 rows of its timeline. If I named a stage, read that stage's `status.md` instead.
- Don't change any state, don't run other commands, and don't start any work.
