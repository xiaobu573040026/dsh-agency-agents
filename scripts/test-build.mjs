#!/usr/bin/env node
// test-build.mjs — build.mjs 幂等性与供应链完整性测试。
// 用法：node scripts/test-build.mjs [--upstream <dir>]
// 未给 --upstream 时：优先用本地 work/tmp/agency-agents；没有则浅克隆 lock 里的上游仓库（CI 可用）。

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import os from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = join(REPO_ROOT, 'scripts', 'build.mjs');
const args = process.argv.slice(2);
function argValue(flag, fallback) { const i = args.indexOf(flag); return i !== -1 && args[i + 1] ? args[i + 1] : fallback; }
const upstream = resolve(argValue('--upstream', join(REPO_ROOT, '..', 'work', 'tmp', 'agency-agents')));
const tmp = mkdtempSync(join(os.tmpdir(), 'agency-build-test-'));
const out = join(tmp, 'skills');
const lock = join(tmp, 'lock.json');
let passed = 0;
const failures = [];
function check(name, ok, detail) { if (ok) passed += 1; else failures.push(name + (detail ? ' — ' + detail : '')); }
function treeHash(dir) {
  const h = createHash('sha256');
  const walk = (d) => {
    for (const name of readdirSync(d).sort()) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else { h.update(relative(dir, p)); h.update('\0'); h.update(readFileSync(p)); h.update('\0'); }
    }
  };
  if (existsSync(dir)) walk(dir);
  return h.digest('hex');
}
function build(src) {
  const r = spawnSync(process.execPath, [BUILD, '--upstream', src, '--out', out, '--lock', lock], { encoding: 'utf8', cwd: REPO_ROOT });
  return { status: r.status, out: (r.stdout || '') + (r.stderr || '') };
}

try {
  let realUpstream = upstream;
  if (!existsSync(join(realUpstream, 'divisions.json'))) {
    const lockObj0 = JSON.parse(readFileSync(join(REPO_ROOT, 'upstream.lock.json'), 'utf8'));
    realUpstream = join(tmp, 'upstream');
    const commit = lockObj0.upstream && lockObj0.upstream.commit;
    const url = (lockObj0.upstream && lockObj0.upstream.repository) || 'https://github.com/msitarzewski/agency-agents';
    const c = spawnSync('git', ['clone', '--quiet', url, realUpstream], { encoding: 'utf8' });
    if (c.status === 0 && commit) spawnSync('git', ['-C', realUpstream, 'checkout', '--quiet', commit], { encoding: 'utf8' });
    if (c.status !== 0 || !existsSync(join(realUpstream, 'divisions.json'))) {
      console.error('test-build: 上游不可用（本地克隆无效且浅克隆失败）：' + (c.stderr || '').slice(0, 200));
      process.exit(1);
    }
  }
  let r = build(realUpstream);
  check('首次 build exit 0', r.status === 0, r.status + ' ' + r.out.slice(0, 200));
  const h1 = treeHash(out);
  const l1 = readFileSync(lock, 'utf8');
  check('首次生成 18 个部门目录', readdirSync(join(out, 'references', 'agents')).length === 18, 'division dirs');
  let agentCount = 0;
  for (const d of readdirSync(join(out, 'references', 'agents'))) agentCount += readdirSync(join(out, 'references', 'agents', d)).filter((f) => f.endsWith('.md')).length;
  check('首次生成 283 个角色文件', agentCount === 283, String(agentCount));
  let lockObj = null; try { lockObj = JSON.parse(l1); } catch { /* ignore */ }
  check('lock schema 1 且 agents=283', !!lockObj && lockObj.schema === 1 && lockObj.agents.length === 283, lockObj ? String(lockObj.agents.length) : 'null');
  let badHash = 0;
  for (const a of (lockObj && lockObj.agents) || []) {
    const p = join(out, a.reference);
    if (!existsSync(p) || createHash('sha256').update(readFileSync(p)).digest('hex') !== a.sha256) badHash += 1;
  }
  check('lock 中 283 个 sha256 与生成文件一致', badHash === 0, badHash + ' mismatched');
  r = build(realUpstream);
  check('第二次 build exit 0', r.status === 0, r.status + ' ' + r.out.slice(0, 200));
  check('二次 build 输出树哈希不变（幂等）', treeHash(out) === h1, h1.slice(0, 12) + ' vs ' + treeHash(out).slice(0, 12));
  check('二次 build lock 不变（generatedAt 保留）', readFileSync(lock, 'utf8') === l1, 'lock changed');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error('test-build: FAIL — ' + failures.length + ' failed / ' + passed + ' passed');
  for (const f of failures) console.error('  FAIL ' + f);
  process.exit(1);
}
console.log('test-build: PASS — ' + passed + ' checks');
