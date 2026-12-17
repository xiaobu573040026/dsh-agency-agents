#!/usr/bin/env node
// sync-upstream.mjs — 拉取上游并重建 skill；幂等，可定时检查。
// 用法：
//   node scripts/sync-upstream.mjs [--upstream <dir>] [--ref main]
//   node scripts/sync-upstream.mjs --check-only   （上游有更新时退出码 2）
//   --remote <url> / --lock <file> 可覆盖远端与 lock 路径（供自动化回归测试注入本地假远端）

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
function argValue(flag, fallback) { const i = args.indexOf(flag); return i !== -1 && args[i + 1] ? args[i + 1] : fallback; }
const has = (f) => args.includes(f);

const upstream = resolve(argValue('--upstream', process.env.AGENCY_UPSTREAM || join(REPO_ROOT, '.upstream', 'agency-agents')));
const ref = argValue('--ref', 'main');
const checkOnly = has('--check-only');
const forceBuild = has('--force-build');
const REMOTE = argValue('--remote', 'https://github.com/msitarzewski/agency-agents.git');
const LOCK = resolve(argValue('--lock', join(REPO_ROOT, 'upstream.lock.json')));

function run(cmd, cmdArgs) {
  const r = spawnSync(cmd, cmdArgs, { cwd: REPO_ROOT, stdio: 'inherit' });
  if (r.status !== 0) {
    console.error('sync: 命令失败 (' + r.status + ')：' + cmd + ' ' + cmdArgs.join(' '));
    process.exit(r.status ?? 1);
  }
}
function gitOut(dir, gitArgs) {
  try { return execFileSync('git', ['-C', dir, ...gitArgs], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
  catch { return ''; }
}

let lockCommit = null;
if (existsSync(LOCK)) {
  try { lockCommit = JSON.parse(readFileSync(LOCK, 'utf8')).upstream?.commit || null; } catch { /* ignore */ }
}

let fetchedCommit = null;
if (!existsSync(join(upstream, '.git'))) {
  if (checkOnly) {
    try {
      const line = execFileSync('git', ['ls-remote', REMOTE, 'refs/heads/' + ref], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
      fetchedCommit = line ? line.split(/\s+/)[0] : null;
    } catch { fetchedCommit = null; }
    if (!fetchedCommit) { console.error('sync: 无法访问远端（git ls-remote 失败）'); process.exit(1); }
  } else {
    run('git', ['clone', '--depth', '1', '--branch', ref, REMOTE, upstream]);
    fetchedCommit = gitOut(upstream, ['rev-parse', 'HEAD']);
  }
} else {
  run('git', ['-C', upstream, 'fetch', '--depth', '1', 'origin', ref]);
  fetchedCommit = gitOut(upstream, ['rev-parse', 'FETCH_HEAD']);
}

if (checkOnly) {
  if (fetchedCommit && fetchedCommit !== lockCommit) {
    console.log('sync: UPSTREAM_UPDATED ' + (lockCommit || 'none') + ' -> ' + fetchedCommit);
    process.exit(2);
  }
  console.log('sync: up to date ' + (lockCommit || 'none'));
  process.exit(0);
}

if (gitOut(upstream, ['rev-parse', 'HEAD']) !== fetchedCommit) {
  run('git', ['-C', upstream, 'reset', '--hard', fetchedCommit]);
}
if (!forceBuild && lockCommit === fetchedCommit) {
  console.log('sync: 上游无变化 (' + fetchedCommit + ')，跳过 build');
  process.exit(0);
}
run(process.execPath, ['scripts/build.mjs', '--upstream', upstream, '--lock', LOCK]);
console.log('sync: 已更新 ' + (lockCommit || 'none') + ' -> ' + fetchedCommit);
