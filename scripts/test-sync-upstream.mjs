#!/usr/bin/env node
// test-sync-upstream.mjs — sync-upstream --check-only 的行为回归测试（本地假 git 远端，不联网）。

import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = join(REPO_ROOT, 'scripts', 'sync-upstream.mjs');
const tmp = mkdtempSync(join(os.tmpdir(), 'agency-sync-test-'));
const remote = join(tmp, 'remote.git');
const work = join(tmp, 'work');
const lock = join(tmp, 'upstream.lock.json');
const upstreamDir = join(tmp, 'not-cloned');
let passed = 0;
const failures = [];
function check(name, ok, detail) { if (ok) passed += 1; else failures.push(name + (detail ? ' — ' + detail : '')); }
function git(args, cwd) {
  const r = spawnSync('git', args, { cwd: cwd || tmp, encoding: 'utf8' });
  if (r.status !== 0) throw new Error('git ' + args.join(' ') + ' failed: ' + (r.stderr || '').slice(0, 200));
  return r.stdout.trim();
}
function commit(msg) {
  writeFileSync(join(work, 'f.txt'), msg + '\n');
  git(['add', 'f.txt'], work);
  git(['-c', 'user.email=test@example.com', '-c', 'user.name=Test', 'commit', '-m', msg], work);
  return git(['rev-parse', 'HEAD'], work);
}
function run(extra = {}) {
  const r = spawnSync(process.execPath, [SCRIPT, '--check-only', '--remote', remote, '--lock', lock, '--upstream', upstreamDir, '--ref', 'main', ...(extra.args || [])], { encoding: 'utf8', cwd: REPO_ROOT });
  return { status: r.status, out: (r.stdout || '') + (r.stderr || '') };
}

try {
  git(['init', '--bare', remote]);
  git(['init', work]);
  const c1 = commit('c1');
  git(['remote', 'add', 'origin', remote], work);
  git(['push', '-u', 'origin', 'HEAD:refs/heads/main'], work);
  writeFileSync(lock, JSON.stringify({ upstream: { commit: c1 } }) + '\n');
  let r = run();
  check('上游无变化 exit 0', r.status === 0, r.status + ' ' + r.out.slice(0, 160));
  check('输出 up to date', /up to date/.test(r.out), r.out.slice(0, 160));
  const c2 = commit('c2');
  git(['push', 'origin', 'HEAD:refs/heads/main'], work);
  r = run();
  check('上游有更新 exit 2', r.status === 2, r.status + ' ' + r.out.slice(0, 160));
  check('输出 UPSTREAM_UPDATED 含两 commit', new RegExp('UPSTREAM_UPDATED ' + c1 + ' -> ' + c2).test(r.out), r.out.slice(0, 160));
  const bad = spawnSync(process.execPath, [SCRIPT, '--check-only', '--remote', join(tmp, 'nope.git'), '--lock', lock, '--upstream', upstreamDir], { encoding: 'utf8', cwd: REPO_ROOT });
  check('远端不可达 exit 1', bad.status === 1, bad.status + ' ' + ((bad.stderr || bad.stdout || '')).slice(0, 160));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error('test-sync-upstream: FAIL — ' + failures.length + ' failed / ' + passed + ' passed');
  for (const f of failures) console.error('  FAIL ' + f);
  process.exit(1);
}
console.log('test-sync-upstream: PASS — ' + passed + ' checks');
