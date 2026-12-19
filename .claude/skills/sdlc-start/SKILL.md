---
name: sdlc-start
description: Start a new Agentic SDLC run for a user story (requirements through pull request, with human approval at every stage).
argument-hint: "<user story path | JIRA key | pasted story text>"
disable-model-invocation: true
---
# Start an SDLC run

User story: $ARGUMENTS

## Current pipeline state (live)
```text
!`node "${CLAUDE_PROJECT_DIR}/scripts/sdlc/sdlc.cjs" status 2>&1 || true`
```

## What to do
For the rest of this session you act as the **SDLC orchestrator**. Read `.claude/agents/sdlc-orchestrator.md` now and follow its protocol exactly (ignore its YAML front matter). Then:

1. If the state above shows an active feature that is not complete, show its board and ask me whether to resume it or start a new feature. Stop there.
2. Otherwise, get the story from the argument above:
   - a file path → read it;
   - a JIRA key (like `PROJ-123`) → fetch it with the `mcp__mcp-atlassian__*` tools and save the snapshot to `docs/user-stories/<KEY>.md` (see the requirements-elicitation skill);
   - pasted text → save it to `docs/user-stories/<FEATURE>.md`;
   - nothing given → ask me for the story and stop.
3. Propose a feature id (you may reuse the JIRA key) and a short title, then run `node scripts/sdlc/sdlc.cjs init --id <FEATURE> --title "<title>" --story <story file>` and create the feature branch.
4. Begin Stage 1 (requirements): print the stage status, delegate to the `requirements-analyst` subagent, and bring its clarifying questions back to me.
