#!/usr/bin/env node
// test-check-dsh.mjs — check-dsh.mjs 的行为回归测试（临时目录，不碰真实 DSH 技能目录）。
// 用法：node scripts/test-check-dsh.mjs

import { spawnSync } from 'node:child_process';
import { chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { delimiter, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = join(REPO_ROOT, 'scripts', 'check-dsh.mjs');
const SRC = join(REPO_ROOT, 'skills', 'agency-roster');
const tmp = mkdtempSync(join(os.tmpdir(), 'agency-check-dsh-test-'));
const homeDir = join(tmp, 'dshhome');
const projDir = join(tmp, 'project');
const agentsHome = join(tmp, 'agentshome');
const fakeBin = join(tmp, 'bin');
let passed = 0;
const failures = [];
function check(name, ok, detail) { if (ok) passed += 1; else failures.push(name + (detail ? ' — ' + detail : '')); }
function installSkill(skillsRoot) { const dest = join(skillsRoot, 'agency-roster'); cpSync(SRC, dest, { recursive: true }); return dest; }
function fakeDsh(version) {
  mkdirSync(fakeBin, { recursive: true });
  if (process.platform === 'win32') {
    writeFileSync(join(fakeBin, 'dsh.cmd'), '@echo off\necho ' + version + '\n');
  } else {
    const p = join(fakeBin, 'dsh'); writeFileSync(p, '#!/bin/sh\necho ' + version + '\n'); chmodSync(p, 0o755);
  }
}
function run(opts = {}) {
  const env = { ...process.env };
  // 始终用 fake dsh：CI runner 不安装 DSH，check-dsh 只需 dsh --version 有输出
  fakeDsh(opts.version !== undefined ? opts.version : '0.3.0-rc.3');
  env.PATH = fakeBin + delimiter + (env.PATH || '');
  const args = ['--home', homeDir, '--cwd', projDir, '--agents-home', agentsHome];
  const r = spawnSync(process.execPath, [CHECK, ...args], { encoding: 'utf8', cwd: REPO_ROOT, env });
  let report = null; try { report = JSON.parse(r.stdout.trim().split(/\r?\n/).pop()); } catch { /* ignore */ }
  return { status: r.status, out: (r.stdout || '') + (r.stderr || ''), report };
}

try {
  // 1. 无任何技能根 → exit 1
  let r = run();
  check('无技能根时 exit 1', r.status === 1, r.status + ' ' + r.out.slice(0, 120));
  check('无技能根时 FAIL 提示', /check-dsh: FAIL/.test(r.out), r.out.slice(0, 160));

  // 2. rank 400：user $DSH_HOME/skills
  installSkill(join(homeDir, 'skills'));
  r = run();
  check('rank400 exit 0', r.status === 0, r.status + ' ' + r.out.slice(0, 120));
  check('rank400 effectiveRoot=400', r.report && r.report.effectiveRoot && r.report.effectiveRoot.rank === 400, JSON.stringify(r.report && r.report.effectiveRoot));
  check('rank400 检查全通过', r.report && r.report.checks >= 11 && r.report.failed === 0, JSON.stringify(r.report && { c: r.report.checks, f: r.report.failed }));

  // 3. rank 500：user ~/.agents/skills（--agents-home 隔离）；rank 500 优先级最低，被 rank400 shadow
  installSkill(join(agentsHome, '.agents', 'skills'));
  r = run();
  check('rank500 被识别为 shadowed', r.report && r.report.shadowedRoots && r.report.shadowedRoots.some((x) => x.rank === 500), JSON.stringify(r.report && r.report.shadowedRoots));
  check('rank500 时 effectiveRoot 仍为 400', r.report && r.report.effectiveRoot && r.report.effectiveRoot.rank === 400, JSON.stringify(r.report && r.report.effectiveRoot));

  // 4. rank 200：project .agents/skills
  installSkill(join(projDir, '.agents', 'skills'));
  r = run();
  check('rank200 覆盖 400/500', r.report && r.report.effectiveRoot && r.report.effectiveRoot.rank === 200, JSON.stringify(r.report && r.report.effectiveRoot));
  check('rank200 shadowed 含 400 与 500', r.report && r.report.shadowedRoots && r.report.shadowedRoots.length === 2, JSON.stringify(r.report && r.report.shadowedRoots));

  // 5. rank 100：project .dsh/skills（最高优先级）
  installSkill(join(projDir, '.dsh', 'skills'));
  r = run();
  check('rank100 覆盖 200/400/500', r.report && r.report.effectiveRoot && r.report.effectiveRoot.rank === 100, JSON.stringify(r.report && r.report.effectiveRoot));
  check('rank100 shadowed 三项', r.report && r.report.shadowedRoots && r.report.shadowedRoots.map((x) => x.rank).join(',') === '200,400,500', JSON.stringify(r.report && r.report.shadowedRoots));

  // 6. 篡改已安装文件 -> 内容一致性检查必须失败（证明该检查可证伪）
  const tamper = join(projDir, '.dsh', 'skills', 'agency-roster', 'SKILL.md');
  const origBuf = readFileSync(tamper);
  const orig = origBuf.length;
  writeFileSync(tamper, '# tampered\n');
  r = run();
  check('内容被篡改时 exit 1', r.status === 1, r.status + ' ' + r.out.slice(0, 120));
  check('内容被篡改时报告逐字节失配', /逐字节一致/.test(r.out), r.out.slice(0, 200));
  check('篡改后文件确实变小', statSync(tamper).size < orig, 'tampered');
  writeFileSync(tamper, origBuf); // 恢复，避免污染后续场景

  // 7. 新 DSH 版本 → exit 2
  r = run({ version: '9.9.9-test' });
  check('新 DSH 版本 exit 2', r.status === 2, r.status + ' ' + r.out.slice(0, 160));
  check('新版本提示含 NEW_DSH_VERSION', /NEW_DSH_VERSION/.test(r.out), r.out.slice(0, 160));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error('test-check-dsh: FAIL — ' + failures.length + ' failed / ' + passed + ' passed');
  for (const f of failures) console.error('  FAIL ' + f);
  process.exit(1);
}
console.log('test-check-dsh: PASS — ' + passed + ' checks');
