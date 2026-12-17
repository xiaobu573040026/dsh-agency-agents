#!/usr/bin/env node
// install.mjs — 安装/卸载 agency-roster 技能到 DSH 技能目录。
// 用法：
//   node scripts/install.mjs --scope user|project [--dest <skillsDir>] [--dry-run]
//   node scripts/install.mjs --uninstall [--scope user|project]
// 技能目录优先级：--dest > DSH_SKILLS_DIR（环境变量）> scope 默认（project: <cwd>/.dsh/skills；user: ${DSH_HOME:-~/.dsh}/skills）

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import os from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(REPO_ROOT, 'skills', 'agency-roster');
const SKILL_NAME = 'agency-roster';
const args = process.argv.slice(2);
function argValue(flag, fallback) { const i = args.indexOf(flag); return i !== -1 && args[i + 1] ? args[i + 1] : fallback; }
const has = (f) => args.includes(f);

const scope = argValue('--scope', 'user');
const dryRun = has('--dry-run');
const uninstall = has('--uninstall');

let skillsDir = argValue('--dest', '');
if (skillsDir) skillsDir = resolve(skillsDir);
else if (process.env.DSH_SKILLS_DIR) skillsDir = resolve(process.env.DSH_SKILLS_DIR);
else if (scope === 'project') skillsDir = join(process.cwd(), '.dsh', 'skills');
else skillsDir = join(process.env.DSH_HOME || join(os.homedir(), '.dsh'), 'skills');
const dest = join(skillsDir, SKILL_NAME);

function walk(dir, base) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p, base));
    else out.push([relative(base, p), p]);
  }
  return out;
}
function dirHash(dir) {
  const files = walk(dir, dir).sort((a, b) => a[0].localeCompare(b[0]));
  const h = createHash('sha256');
  for (const [rel, p] of files) { h.update(rel); h.update('\0'); h.update(readFileSync(p)); h.update('\0'); }
  return h.digest('hex');
}

if (uninstall) {
  if (!existsSync(dest)) { console.log('uninstall: 未安装（' + dest + '）'); process.exit(0); }
  if (dryRun) { console.log('uninstall: DRY-RUN would remove ' + dest); process.exit(0); }
  rmSync(dest, { recursive: true, force: true });
  console.log('uninstall: removed ' + dest);
  process.exit(0);
}

if (!existsSync(SRC)) { console.error('install: 源技能目录不存在：' + SRC); process.exit(1); }
const already = existsSync(dest) && dirHash(dest) === dirHash(SRC);
if (already) { console.log('install: 已是最新 — ' + dest); process.exit(0); }
if (dryRun) {
  console.log('install: DRY-RUN would copy ' + SRC + ' -> ' + dest);
  console.log('install: DRY-RUN files=' + walk(SRC, SRC).length);
  process.exit(0);
}
mkdirSync(skillsDir, { recursive: true });
if (existsSync(dest)) {
  const backupRoot = join(skillsDir, '..', '.agency-agents-backups');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backup = join(backupRoot, stamp, SKILL_NAME);
  mkdirSync(dirname(backup), { recursive: true });
  renameSync(dest, backup);
  console.log('install: 旧版本已备份 -> ' + backup);
}
cpSync(SRC, dest, { recursive: true });
const text = readFileSync(join(dest, 'SKILL.md'), 'utf8');
if (!/name:\s*agency-roster/.test(text)) { console.error('install: 读回校验失败：' + dest); process.exit(1); }
const version = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')).version;
console.log('install: OK ' + SKILL_NAME + ' v' + version + ' -> ' + dest + ' (files=' + walk(dest, dest).length + ')');
