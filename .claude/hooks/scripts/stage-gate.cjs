/**
 * HOOK 4: stage-gate.cjs             (event: PreToolUse on Write|Edit|MultiEdit|NotebookEdit)
 *                                     Applies to the main session AND every subagent.
 *
 * Makes the AI follow the stage order and keeps the application out of the framework:
 *   - The application lives in its OWN folder (applicationDir in scripts/sdlc/sdlc.config.json,
 *     default ../application). Code written inside the framework folder is always blocked.
 *   - Application files can be edited only while the implementation stage is open.
 *     During verification, the QA agent may add test files (rules.TEST_PATHS).
 *     During pull-request, the release manager may update CHANGELOG.md (rules.RELEASE_PATHS).
 *     If no SDLC feature has been started yet, the application folder is not locked.
 *   - A stage document (e.g. architecture.md) can be edited only while that stage is open
 *     (In Progress or Changes Requested). Approved documents are frozen.
 */
'use strict';

// Fail closed even if loading a module crashes (exit 1 would let the tool call through in Claude Code).
process.on('uncaughtException', (e) => { process.stderr.write('[' + require('path').basename(__filename) + '] crashed, tool call blocked: ' + (e && e.message) + '\n'); process.exit(2); });

const u = require('./utils.cjs');
const { rules, sdlc } = u;

const GUARD = 'stage-gate';

u.runGuard('stage-gate', () => {
  const evt = u.readEvent();
  if (!u.isWriteTool(evt.toolName)) return u.allow();

  const cfg = sdlc.loadConfig(evt.root);
  const active = sdlc.activeFeature(evt.root, cfg);
  const isOpen = (state, id) => sdlc.OPEN_STATUSES.includes(state.stages[id].status);
  const docsRoot = cfg.artifactRoot.replace(/\\/g, '/');
  const appFolder = cfg.applicationDir || '../application';

  for (const p of u.getPaths(evt.args)) {
    const file = u.toRepoPath(evt.root, p);
    const appFile = u.toAppPath(evt.root, p);

    // 1. A file in the application folder
    if (appFile !== null) {
      if (!active) continue;
      if (isOpen(active, 'implementation')) continue;
      if (isOpen(active, 'verification') && u.matchesAny(appFile, rules.TEST_PATHS)) continue;
      if (isOpen(active, 'pull-request') && u.matchesAny(appFile, rules.RELEASE_PATHS)) continue;
      const cur = sdlc.currentStage(cfg, active);
      return u.deny(evt, GUARD, `Application code is locked. ${appFolder}/${appFile} can be changed only while the implementation stage is open ` +
        `(tests also during verification, CHANGELOG.md during pull-request). Current stage: ${cur ? `${cur.id} (${active.stages[cur.id].status})` : 'all stages approved'}.`);
    }

    // 2. A stage document:  docs/sdlc/<FEATURE>/<NN-stage>/<artifact>.md
    const m = file.match(new RegExp(`^${docsRoot}/([^/]+)/\\d\\d-([a-z-]+)/([^/]+)$`, 'i'));
    if (m) {
      const [, featureId, stageId, name] = m;
      const stage = cfg.stages.find((s) => s.id === stageId);
      const state = sdlc.readState(evt.root, cfg, featureId);
      if (stage && state && name === stage.artifact && !isOpen(state, stageId)) {
        return u.deny(evt, GUARD, `${name} is "${state.stages[stageId].status}" and cannot be edited now. ` +
          (state.stages[stageId].status === sdlc.STATUS.APPROVED
            ? `To change it, the orchestrator must run: node scripts/sdlc/sdlc.cjs revise ${stageId} --reason "..."`
            : `It can be edited only while the stage is In Progress or Changes Requested.`));
      }
      continue;
    }

    // 3. Application code in the wrong place (inside the framework folder)
    if (u.matchesAny(file, rules.CODE_PATHS)) {
      return u.deny(evt, GUARD, `${file} looks like application code, but this is the AI framework folder. ` +
        `Create application files in ${appFolder}/ instead (applicationDir in scripts/sdlc/sdlc.config.json).`);
    }
  }
  u.allow();
});
