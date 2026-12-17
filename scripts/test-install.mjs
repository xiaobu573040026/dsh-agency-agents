#!/usr/bin/env node
// test-install.mjs — install.mjs 的行为回归测试（临时目录，不碰真实 DSH 技能目录）。
// 用法：node scripts/test-install.mjs

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { delimiter, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const INSTALL = join(REPO_ROOT, 'scripts', 'install.mjs');
const SRC = join(REPO_ROOT, 'skills', 'agency-roster');
const tmp = mkdtempSync(join(os.tmpdir(), 'agency-install-test-'));
let passed = 0;
const failures = [];
function check(name, ok, detail) {
  if (ok) passed += 1;
  else failures.push(name + (detail ? ' — ' + detail : ''));
}
function run(args, opts = {}) {
  const r = spawnSync(process.execPath, [INSTALL, ...args], {
    encoding: 'utf8', cwd: opts.cwd || REPO_ROOT, env: { ...process.env, ...(opts.env || {}) },
  });
  return { status: r.status, out: (r.stdout || '') + (r.stderr || '') };
}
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
function countFiles(dir) {
  let n = 0;
  if (!existsSync(dir)) return 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) n += countFiles(p);
    else n += 1;
  }
  return n;
}

try {
  // 1. dry-run 不写盘
  const dryDest = join(tmp, 'dry', 'skills');
  let r = run(['--scope', 'user', '--dest', dryDest, '--dry-run']);
  check('dry-run exit 0', r.status === 0, r.status);
  check('dry-run 不创建目标目录', !existsSync(join(dryDest, 'agency-roster')));
  const srcFileCount = countFiles(SRC);
  check('dry-run 报告 files=' + srcFileCount, new RegExp('files=' + srcFileCount + '\\b').test(r.out), r.out.slice(0, 200));

  // 2. 首次安装
  const destRoot = join(tmp, 'user', 'skills');
  r = run(['--scope', 'user', '--dest', destRoot]);
  const dest = join(destRoot, 'agency-roster');
  check('首次安装 exit 0', r.status === 0, r.status);
  check('安装后 SKILL.md 存在', existsSync(join(dest, 'SKILL.md')));
  check('安装后 references 有 283 角色', countFiles(join(dest, 'references', 'agents')) === 283, countFiles(join(dest, 'references', 'agents')));
  check('安装后全目录逐字节与源一致', treeHash(SRC) === treeHash(dest), treeHash(SRC).slice(0, 12) + ' vs ' + treeHash(dest).slice(0, 12));
  check('安装输出包含 OK', /install: OK/.test(r.out), r.out.slice(0, 200));

  // 3. 幂等：再装一次不改动、不备份
  r = run(['--scope', 'user', '--dest', destRoot]);
  check('重复安装 exit 0', r.status === 0, r.status);
  check('重复安装报告已是最新', /已是最新/.test(r.out), r.out.slice(0, 200));
  const backupRoot = join(tmp, 'user', '.agency-agents-backups');
  check('重复安装不产生备份', !existsSync(backupRoot));

  // 4. 内容不同 -> 备份旧版再覆盖
  const skillFile = join(dest, 'SKILL.md');
  const before = readFileSync(skillFile, 'utf8');
  writeFileSync(skillFile, before + '\n<!-- local edit -->\n');
  r = run(['--scope', 'user', '--dest', destRoot]);
  check('改动后重装 exit 0', r.status === 0, r.status);
  check('改动后重装产生备份', existsSync(backupRoot));
  const backups = existsSync(backupRoot) ? readdirSync(backupRoot) : [];
  check('备份目录非空', backups.length > 0, backups.length);
  const restored = readFileSync(skillFile, 'utf8');
  check('重装后内容回到仓库版本', restored === before, restored.length + ' vs ' + before.length);

  // 5. 卸载
  r = run(['--scope', 'user', '--dest', destRoot, '--uninstall']);
  check('卸载 exit 0', r.status === 0, r.status);
  check('卸载后目录消失', !existsSync(dest));
  r = run(['--scope', 'user', '--dest', destRoot, '--uninstall']);
  check('重复卸载 exit 0', r.status === 0, r.status);
  check('重复卸载报告未安装', /未安装/.test(r.out), r.out.slice(0, 200));

  // 6. project scope：<cwd>/.dsh/skills/agency-roster
  const proj = join(tmp, 'proj');
  mkdirSync(proj, { recursive: true });
  r = run(['--scope', 'project'], { cwd: proj });
  check('project 安装 exit 0', r.status === 0, r.status);
  check('project 安装到 <cwd>/.dsh/skills', existsSync(join(proj, '.dsh', 'skills', 'agency-roster', 'SKILL.md')));

  // 7. DSH_HOME 决定 user scope 默认目录
  const home = join(tmp, 'dsh-home');
  r = run(['--scope', 'user'], { env: { DSH_HOME: home } });
  check('DSH_HOME 安装 exit 0', r.status === 0, r.status);
  check('DSH_HOME/skills/agency-roster 存在', existsSync(join(home, 'skills', 'agency-roster', 'SKILL.md')));

  // 8. DSH_SKILLS_DIR 覆盖 DSH_HOME（与上游 install.sh 约定一致）
  const override = join(tmp, 'override-skills');
  r = run(['--scope', 'user'], { env: { DSH_HOME: join(tmp, 'unused-home'), DSH_SKILLS_DIR: override } });
  check('DSH_SKILLS_DIR 安装 exit 0', r.status === 0, r.status);
  check('DSH_SKILLS_DIR 优先于 DSH_HOME', existsSync(join(override, 'agency-roster', 'SKILL.md')) && !existsSync(join(tmp, 'unused-home', 'skills', 'agency-roster')));
  check('DSH_SKILLS_DIR 下 references 完整', countFiles(join(override, 'agency-roster', 'references', 'agents')) === 283);

  // 9. 链式：隔离 DSH_HOME 安装 -> check-dsh 以该 home 检查 -> 必须 PASS（安装与加载/兼容检查联动）
  const chainHome = join(tmp, 'chain-home');
  const chainProj = join(tmp, 'chain-proj');
  r = run(['--scope', 'user'], { env: { DSH_HOME: chainHome } });
  check('链式：隔离 DSH_HOME 安装 exit 0', r.status === 0, r.status + ' ' + r.out.slice(0, 120));
  mkdirSync(chainProj, { recursive: true });
  const fakeBin = join(tmp, 'fake-bin');
  mkdirSync(fakeBin, { recursive: true });
  if (process.platform === 'win32') {
    writeFileSync(join(fakeBin, 'dsh.cmd'), '@echo off\necho 0.3.0-rc.3\n');
  } else {
    const p = join(fakeBin, 'dsh');
    writeFileSync(p, '#!/bin/sh\necho 0.3.0-rc.3\n');
    chmodSync(p, 0o755);
  }
  const cr = spawnSync(process.execPath, [join(REPO_ROOT, 'scripts', 'check-dsh.mjs'), '--home', chainHome, '--cwd', chainProj, '--agents-home', join(tmp, 'chain-agents')], { encoding: 'utf8', cwd: REPO_ROOT, env: { ...process.env, PATH: fakeBin + delimiter + (process.env.PATH || '') } });
  const cOut = (cr.stdout || '') + (cr.stderr || '');
  check('链式：check-dsh 对隔离 home 退出 0', cr.status === 0, cr.status + ' ' + cOut.slice(0, 160));
  check('链式：check-dsh 报告 12 项全过', /check-dsh: PASS — 12 checks/.test(cOut), cOut.slice(0, 160));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error('test-install: FAIL — ' + failures.length + ' failed / ' + passed + ' passed');
  for (const f of failures) console.error('  FAIL ' + f);
  process.exit(1);
}
console.log('test-install: PASS — ' + passed + ' checks');
