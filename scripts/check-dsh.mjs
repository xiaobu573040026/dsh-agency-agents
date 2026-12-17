#!/usr/bin/env node
// check-dsh.mjs — 每轮兼容检查：DSH 版本、技能目录布局、已安装技能是否可被 DSH 发现。
// 用法：
//   node scripts/check-dsh.mjs [--home <dshHome>] [--cwd <projectDir>] [--agents-home <dir>] [--record]
// 检查生效的技能根：project .dsh/skills(100) > project .agents/skills(200) > user $DSH_HOME/skills(400) > user ~/.agents/skills(500)
// 退出码：0 = 兼容；2 = 发现新 DSH 版本（需要重测）；1 = 检查失败。

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import os from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
function argValue(flag, fallback) { const i = args.indexOf(flag); return i !== -1 && args[i + 1] ? args[i + 1] : fallback; }
const has = (f) => args.includes(f);

const DSH_HOME = resolve(argValue('--home', process.env.DSH_HOME || join(os.homedir(), '.dsh')));
const PROJECT_CWD = resolve(argValue('--cwd', process.cwd()));
const SKILLS_DIR = join(DSH_HOME, 'skills');
const COMPAT_FILE = join(REPO_ROOT, 'docs', 'dsh-compat.json');
const SKILL_NAME = 'agency-roster';
const ROOTS = [
  { rank: 100, scope: 'project', path: join(PROJECT_CWD, '.dsh', 'skills') },
  { rank: 200, scope: 'project', path: join(PROJECT_CWD, '.agents', 'skills') },
  { rank: 400, scope: 'user', path: SKILLS_DIR },
  { rank: 500, scope: 'user', path: join(resolve(argValue('--agents-home', os.homedir())), '.agents', 'skills') },
];
const presentRoots = ROOTS.filter((r) => existsSync(join(r.path, SKILL_NAME, 'SKILL.md')));
const effectiveRoot = presentRoots.length ? presentRoots.slice().sort((a, b) => a.rank - b.rank)[0] : null;
const ACTIVE_SKILLS_DIR = effectiveRoot ? effectiveRoot.path : SKILLS_DIR;
const SKILL_DIR = join(ACTIVE_SKILLS_DIR, SKILL_NAME);
const SKILL_MD = join(SKILL_DIR, 'SKILL.md');

function parseFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!m) return null;
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const mm = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!mm) continue;
    let v = mm[2].trim();
    if (v.startsWith('"') && v.endsWith('"')) {
      try { v = JSON.parse(v); } catch { v = v.slice(1, -1); }
    } else if (v.startsWith("'") && v.endsWith("'")) {
      v = v.slice(1, -1).replace(/''/g, "'");
    }
    meta[mm[1]] = v;
  }
  return meta;
}

function walk(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) out.push(...walk(p));
    else if (st.isFile()) out.push(p);
  }
  return out;
}

const checks = [];
function check(name, ok, detail) { checks.push({ name, ok: !!ok, detail: detail === undefined ? '' : String(detail) }); }
function treeHash(dir) {
  const h = createHash('sha256');
  if (!existsSync(dir)) return '';
  for (const f of walk(dir).sort()) { h.update(relative(dir, f)); h.update('\0'); h.update(readFileSync(f)); h.update('\0'); }
  return h.digest('hex');
}

// 1. DSH 版本
let dshVersion = '';
const v = process.platform === 'win32'
  ? spawnSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'dsh --version'], { encoding: 'utf8' })
  : spawnSync('dsh', ['--version'], { encoding: 'utf8' });
if (v.status === 0) dshVersion = String(v.stdout || '').trim().split(/\r?\n/)[0];
check('dsh --version 可执行', !!dshVersion, v.status === 0 ? dshVersion : (v.stderr || '').slice(0, 200));

// 2. 技能发现根（按 DSH 优先级取生效根）
check('至少一个 DSH 技能根包含 ' + SKILL_NAME, presentRoots.length > 0, presentRoots.length);
check('生效技能根存在: ' + ACTIVE_SKILLS_DIR, existsSync(ACTIVE_SKILLS_DIR));
check('技能目录是 <skills>/<name>/ 一层结构', existsSync(SKILL_DIR));
check('SKILL.md 是技能目录的直接子文件', existsSync(SKILL_MD));

// 3. 已安装技能的 frontmatter 符合 DSH 契约
const text = existsSync(SKILL_MD) ? readFileSync(SKILL_MD, 'utf8') : '';
const meta = parseFrontmatter(text) || {};
check('name == ' + SKILL_NAME, meta.name === SKILL_NAME, meta.name);
check('description 非空且 <= 1024 字符', typeof meta.description === 'string' && meta.description.length > 0 && meta.description.length <= 1024, meta.description ? meta.description.length : 0);

// 4. references 完整
const divisionFiles = existsSync(join(SKILL_DIR, 'references', 'divisions'))
  ? readdirSync(join(SKILL_DIR, 'references', 'divisions')).filter((f) => f.endsWith('.md')).length : 0;
const agentFiles = walk(join(SKILL_DIR, 'references', 'agents')).filter((f) => f.endsWith('.md')).length;
check('18 个部门索引', divisionFiles === 18, divisionFiles);
check('283 个角色文件', agentFiles === 283, agentFiles);

// 5. 与仓库 lock 一致（安装的不是过期版本）
let lockAgents = 0;
try { lockAgents = JSON.parse(readFileSync(join(REPO_ROOT, 'upstream.lock.json'), 'utf8')).counts.agents; } catch { /* 忽略 */ }
check('已安装角色数与 lock 一致', agentFiles === lockAgents && lockAgents > 0, agentFiles + ' vs ' + lockAgents);
const repoSkillDir = join(REPO_ROOT, 'skills', SKILL_NAME);
if (existsSync(repoSkillDir)) check('已安装技能与仓库源逐字节一致', treeHash(SKILL_DIR) === treeHash(repoSkillDir), treeHash(SKILL_DIR).slice(0, 12) + ' vs ' + treeHash(repoSkillDir).slice(0, 12));

// 6. 目录里没有嵌套 SKILL.md（DSH 只认一层）
const nested = walk(SKILL_DIR).filter((f) => f.endsWith('SKILL.md') && resolve(dirname(f)) !== resolve(SKILL_DIR));
check('技能目录无嵌套 SKILL.md', nested.length === 0, nested.length);

const allFiles = existsSync(SKILL_DIR) ? walk(SKILL_DIR) : [];
const referenceFiles = allFiles.filter((f) => f.startsWith(join(SKILL_DIR, 'references'))).length;
const referenceBytes = allFiles.reduce((n, f) => n + statSync(f).size, 0);
const failed = checks.filter((c) => !c.ok);
const report = {
  checkedAt: new Date().toISOString(),
  dshVersion: dshVersion || null,
  dshHome: DSH_HOME,
  effectiveRoot: effectiveRoot ? { rank: effectiveRoot.rank, scope: effectiveRoot.scope, path: effectiveRoot.path } : null,
  shadowedRoots: presentRoots.filter((r) => r !== effectiveRoot).map((r) => ({ rank: r.rank, scope: r.scope, path: r.path })),
  installed: existsSync(SKILL_MD),
  divisions: divisionFiles,
  agents: agentFiles,
  descriptionChars: meta.description ? meta.description.length : 0,
  referenceFiles,
  referenceBytes,
  checks: checks.length,
  failed: failed.length,
};

if (has('--record') && failed.length === 0) {
  let doc = { schema: 1, tested: [] };
  if (existsSync(COMPAT_FILE)) {
    try { doc = JSON.parse(readFileSync(COMPAT_FILE, 'utf8')); } catch { /* 重建 */ }
  }
  if (!Array.isArray(doc.tested)) doc.tested = [];
  const date = report.checkedAt.slice(0, 10);
  const same = doc.tested.find((e) => e.dshVersion === dshVersion && e.date === date);
  if (same) {
    same.agents = agentFiles; same.divisions = divisionFiles; same.checks = checks.length;
  } else {
    doc.tested.push({ dshVersion: dshVersion || 'unknown', date, agents: agentFiles, divisions: divisionFiles, checks: checks.length, result: 'pass' });
  }
  doc.updatedAt = report.checkedAt;
  writeFileSync(COMPAT_FILE, JSON.stringify(doc, null, 2) + '\n');
  report.recorded = COMPAT_FILE;
}

if (failed.length > 0) {
  console.error('check-dsh: FAIL — ' + failed.length + ' failed / ' + (checks.length - failed.length) + ' passed');
  for (const f of failed) console.error('  FAIL ' + f.name + (f.detail ? ' — ' + f.detail : ''));
  process.exit(1);
}

// 7. 新 DSH 版本提示：不在已记录列表里就退出 2，提醒重测
let known = [];
if (existsSync(COMPAT_FILE)) {
  try { known = (JSON.parse(readFileSync(COMPAT_FILE, 'utf8')).tested || []).map((e) => e.dshVersion); } catch { /* 忽略 */ }
}
if (dshVersion && !known.includes(dshVersion)) {
  console.log('check-dsh: NEW_DSH_VERSION ' + dshVersion + '（未在 docs/dsh-compat.json 记录；请按 docs/RELEASE.md 重测并记录）');
  console.log(JSON.stringify(report));
  process.exit(2);
}

console.log('check-dsh: PASS — ' + checks.length + ' checks' + (dshVersion ? ' · DSH ' + dshVersion : ''));
console.log(JSON.stringify(report));
