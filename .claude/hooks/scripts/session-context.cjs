/**
 * HOOK 6: session-context.cjs        (event: SessionStart: startup, resume, clear, compact)
 *
 * Briefs Claude at the start of every session, and again after /clear or context compaction,
 * with the live SDLC board: active feature, every stage's status, and the next action.
 * So Claude never "forgets" where the pipeline is, even after a long conversation is summarised.
 *
 * Output: {"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"..."}}
 * Never blocks: any error just means no briefing.
 */
'use strict';

const u = require('./utils.cjs');

try {
  const evt = u.readEvent();
  const { sdlc } = u;
  const cfg = sdlc.loadConfig(evt.root);
  const state = sdlc.activeFeature(evt.root, cfg);

  const lines = ['## SDLC pipeline briefing (from the session-context hook)'];
  if (!state) {
    lines.push('No SDLC feature has been started yet. To begin, the human runs `/sdlc-start <user story path | JIRA key | pasted text>`.');
  } else {
    const approved = cfg.stages.filter((s) => state.stages[s.id].status === sdlc.STATUS.APPROVED).length;
    lines.push(`Active feature: **${state.featureId}: ${state.title}** (${approved}/${cfg.stages.length} stages approved). Story: ${state.story || 'Not Found'}.`);
    lines.push('', '| # | Stage | Status | Iteration |', '|---|---|---|---|');
    cfg.stages.forEach((st, i) => {
      const s = state.stages[st.id];
      lines.push(`| ${i + 1} | ${st.id} | ${s.status} | ${s.iteration} |`);
    });
    lines.push('', `Next action: ${sdlc.nextAction(cfg, state)}`);
    lines.push(`Dashboard: ${cfg.artifactRoot}/${state.featureId}/status.md. Application folder: ${cfg.applicationDir || '../application'}.`);
  }
  lines.push('Reminder: stage status changes only through `node scripts/sdlc/sdlc.cjs`; never approve on the human\'s behalf.');

  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: lines.join('\n') } }));
} catch { /* no briefing, never block */ }
