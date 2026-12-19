<!-- Secure coding & governance (repository-wide): Security and governance guardrails that apply to every file Claude touches in this repository. -->
# Secure coding and governance

- Never read, print or write secret material (`.env`, keys, tokens, credentials, `~/.ssh`, cloud configs). Use environment variable **names** only.
- Never hard-code credentials, even in tests. Use clearly fake placeholders such as `example-token`.
- Validate and sanitise all external input. Never interpolate untrusted input into shell commands, SQL or HTML.
- Pin new dependencies to maintained, non-vulnerable versions, and justify each addition.
- Destructive or irreversible operations need a human, and the hooks deny them: recursive deletes, force-push, history rewrites, pushes to protected branches, merges, infrastructure destroy, publishing, DB drops.
- Don't modify `.claude/hooks/**`, `.claude/settings.json`, `scripts/sdlc/**`, `.mcp.json` or `.sdlc/**`. Governance changes are human-only.
- If a hook denies an action, report the reason. Don't retry it in another form.
