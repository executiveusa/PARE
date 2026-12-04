#!/usr/bin/env node
/**
 * Repeatable upstream synchronization helper for PARÉ (EVAL 25).
 * Usage:
 *   node scripts/pare-upstream-sync.mjs --check
 *   node scripts/pare-upstream-sync.mjs --prepare-branch <branch-name>
 *
 * Never auto-merges unverified upstream changes into main or production.
 */
import { execSync } from 'node:child_process';

const args = process.argv.slice(2);
const mode = args.includes('--prepare-branch') ? 'prepare' : 'check';
const targetBranch =
  mode === 'prepare'
    ? args[args.indexOf('--prepare-branch') + 1] || `pare/upstream-sync-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`
    : null;

function run(cmd) {
  return execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

const currentBranch = run('git rev-parse --abbrev-ref HEAD');
const currentHead = run('git rev-parse HEAD');
run('git fetch upstream main --quiet');
const upstreamHead = run('git rev-parse upstream/main');
const behindCount = Number(run(`git rev-list --count ${currentHead}..${upstreamHead}`));
const aheadCount = Number(run(`git rev-list --count ${upstreamHead}..${currentHead}`));

const wrapperFiles = [
  'apps/web/src/pare',
  'apps/web/app/layout.tsx',
  'apps/web/app/[[...slug]]/page.tsx',
  'apps/web/app/[[...slug]]/client-app.tsx',
  'apps/web/src/i18n/index.tsx',
  'netlify.toml',
];

const report = {
  currentBranch,
  currentHead,
  upstreamHead,
  behindUpstreamCommits: behindCount,
  aheadDownstreamCommits: aheadCount,
  wrapperTouchpoints: wrapperFiles,
  status: behindCount === 0 ? 'UP_TO_DATE' : 'UPSTREAM_UPDATES_AVAILABLE',
};

if (mode === 'prepare' && targetBranch) {
  run(`git branch ${targetBranch} ${upstreamHead}`);
  report.preparedBranch = targetBranch;
  report.nextStep = `git checkout ${targetBranch} && cherry-pick wrapper commits && pnpm --filter @open-design/web run build`;
}

console.log(JSON.stringify(report, null, 2));
