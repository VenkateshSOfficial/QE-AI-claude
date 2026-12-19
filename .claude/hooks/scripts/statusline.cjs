/**
 * statusline.cjs: the line shown under the Claude Code prompt (statusLine in .claude/settings.json).
 *
 *   SDLC FEAT-001 ██░░░░░░ 2/8 · design-review ⏳ Awaiting Approval (iter 1)
 *
 * Claude Code sends session JSON on stdin (model, workspace …); we only need the framework folder,
 * which we find from this script's own location. Prints one line and never fails.
 */
'use strict';

try {
  const sdlc = require('../../../scripts/sdlc/sdlc.cjs');
  const root = sdlc.findRoot();
  const cfg = sdlc.loadConfig(root);
  const state = sdlc.activeFeature(root, cfg);
  if (!state) {
    process.stdout.write('SDLC: no feature yet (/sdlc-start)');
  } else {
    const icon = { 'Not Started': '○', 'In Progress': '◐', 'Awaiting Approval': '⏳', 'Changes Requested': '↺', Approved: '✔' };
    const approved = cfg.stages.filter((s) => state.stages[s.id].status === sdlc.STATUS.APPROVED).length;
    const bar = '█'.repeat(approved) + '░'.repeat(cfg.stages.length - approved);
    const cur = sdlc.currentStage(cfg, state);
    const tail = cur
      ? `${cur.id} ${icon[state.stages[cur.id].status] || ''} ${state.stages[cur.id].status} (iter ${state.stages[cur.id].iteration})`
      : 'complete ✔';
    process.stdout.write(`SDLC ${state.featureId} ${bar} ${approved}/${cfg.stages.length} · ${tail}`);
  }
} catch {
  process.stdout.write('SDLC: status unavailable');
}
