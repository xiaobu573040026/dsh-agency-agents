#!/usr/bin/env node
// test-archive.mjs — 发布归档层哈希一致性门禁。
// git archive 在 core.autocrlf=true 的 Windows 上会把 LF 转 CRLF，导致 tgz 内字节与 lock sha256 失配。
// 本测试用真实的 git archive 打临时包，解调 lock 中全部 283 个角色文件逐一验哈希。

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = mkdtempSync(join(os.tmpdir(), 'agency-archive-test-'));
const asset = join(tmp, 'archive.tgz');
let passed = 0;
const failures = [];
function check(name, ok, detail) { if (ok) passed += 1; else failures.push(name + (detail ? ' — ' + detail : '')); }
function git(args) { return spawnSync('git', args, { cwd: REPO_ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
function extractOne(tgz, member) { return spawnSync('tar', ['-xOzf', tgz, member], { maxBuffer: 16 * 1024 * 1024 }); }

try {
  const lock = JSON.parse(readFileSync(join(REPO_ROOT, 'upstream.lock.json'), 'utf8'));
  const prefix = 'dsh-agency-agents-archive-test/';
  const a = git(['archive', '--format=tgz', '--prefix=' + prefix, '-o', asset, 'HEAD']);
  check('git archive 成功', a.status === 0 && existsSync(asset), (a.stderr || '').slice(0, 200));
  if (a.status === 0 && existsSync(asset)) {
    const ga = git(['check-attr', 'eol', '--', 'skills/agency-roster/references/agents/engineering/code-reviewer.md']);
    check('.gitattributes 声明 eol=lf', /eol: lf/.test(ga.stdout), ga.stdout.trim());
    let bad = 0; let missing = 0; const samples = [];
    for (const agent of lock.agents) {
      const member = prefix + 'skills/agency-roster/' + agent.reference;
      const x = extractOne(asset, member);
      if (x.status !== 0) { missing += 1; continue; }
      const sha = createHash('sha256').update(x.stdout).digest('hex');
      if (sha !== agent.sha256 || x.stdout.length !== agent.bytes) {
        bad += 1;
        if (samples.length < 3) samples.push(agent.slug + ' bytes=' + x.stdout.length + '/' + agent.bytes);
      }
    }
    check('归档含全部 283 角色文件', missing === 0, missing + ' missing');
    check('归档中 283 个 sha256 与 lock 完全一致', bad === 0, samples.join('; ') || (bad + ' mismatched'));
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error('test-archive: FAIL — ' + failures.length + ' failed / ' + passed + ' passed');
  for (const f of failures) console.error('  FAIL ' + f);
  process.exit(1);
}
console.log('test-archive: PASS — ' + passed + ' checks');
