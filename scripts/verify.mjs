#!/usr/bin/env node
// verify.mjs — 门禁：技能包完整性、DSH 布局、供应链自检。
// 用法：node scripts/verify.mjs [--layout | --selfcheck]

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS_ROOT = join(REPO_ROOT, 'skills');
const SKILL_DIR = join(SKILLS_ROOT, 'agency-roster');
const SKILL_MD = join(SKILL_DIR, 'SKILL.md');
const LOCK_PATH = join(REPO_ROOT, 'upstream.lock.json');

const flags = new Set(process.argv.slice(2));
const onlyLayout = flags.has('--layout');
const onlySelf = flags.has('--selfcheck');
const doContent = !onlyLayout && !onlySelf;
const doLayout = onlyLayout || doContent;
const doSelf = onlySelf || doContent;

let passed = 0;
const failures = [];
function check(name, ok, detail) {
  if (ok) passed += 1;
  else failures.push({ name, detail: detail === undefined ? '' : String(detail) });
}
function readText(file) { return existsSync(file) ? readFileSync(file, 'utf8') : ''; }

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

function walk(dir, skip) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    if (skip && skip.has(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) out.push(...walk(p, skip));
    else if (st.isFile()) out.push(p);
  }
  return out;
}

const pkg = JSON.parse(readText(join(REPO_ROOT, 'package.json')) || '{}');
const skillText = readText(SKILL_MD);
const meta = parseFrontmatter(skillText) || {};
let lock = null;
try { lock = JSON.parse(readText(LOCK_PATH)); } catch { /* 留给后续断言 */ }
const agents = (lock && Array.isArray(lock.agents)) ? lock.agents : [];

if (doContent) {
  check('package.json 有 SemVer version', /^\d+\.\d+\.\d+$/.test(String(pkg.version || '')), pkg.version);
  check('SKILL.md 存在', existsSync(SKILL_MD));
  check('SKILL.md name 是 agency-roster', meta.name === 'agency-roster', meta.name);
  check('SKILL.md description 非空', typeof meta.description === 'string' && meta.description.length > 0);
  const skillDirs = existsSync(SKILLS_ROOT) ? readdirSync(SKILLS_ROOT, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [];
  check('skills/ 顶层只有 agency-roster', skillDirs.length === 1 && skillDirs[0] === 'agency-roster', JSON.stringify(skillDirs));
  const allSkillMd = walk(REPO_ROOT, new Set(['.git', 'node_modules', 'dist', '.upstream'])).filter((f) => basename(f) === 'SKILL.md');
  check('全仓库恰好 1 个 SKILL.md（无嵌套技能）', allSkillMd.length === 1, allSkillMd.length + ' found');
  check('upstream.lock.json 存在且可解析', !!lock);
  check('lock.schema == 1', lock && lock.schema === 1, lock && lock.schema);
  check('lock.upstream.commit 是 40 位 SHA', /^[0-9a-f]{40}$/.test(String((lock && lock.upstream && lock.upstream.commit) || '')));
  check('lock.counts.agents == agents.length', lock && lock.counts && lock.counts.agents === agents.length, (lock && lock.counts && lock.counts.agents) + ' vs ' + agents.length);
  check('lock.counts.divisions == agents 的 division 数', lock && lock.counts && lock.counts.divisions === new Set(agents.map((a) => a.division)).size);
  const agentFiles = walk(join(SKILL_DIR, 'references', 'agents')).filter((f) => f.endsWith('.md'));
  check('references/agents 文件数 == agents.length', agentFiles.length === agents.length, agentFiles.length + ' vs ' + agents.length);
  check('slug 唯一', new Set(agents.map((a) => a.slug)).size === agents.length);
  let missing = 0; let hashBad = 0; let fmBad = 0;
  for (const a of agents) {
    const p = join(SKILL_DIR, a.reference || '');
    if (!a.reference || !existsSync(p)) { missing += 1; continue; }
    const buf = readFileSync(p);
    if (createHash('sha256').update(buf).digest('hex') !== a.sha256) hashBad += 1;
    if (!parseFrontmatter(buf.toString('utf8'))) fmBad += 1;
  }
  check('全部 agent reference 文件存在', missing === 0, missing + ' missing');
  check('全部 agent reference sha256 与 lock 一致', hashBad === 0, hashBad + ' mismatched');
  check('全部 agent reference 有 frontmatter', fmBad === 0, fmBad + ' bad');
  const divisionIds = [...new Set(agents.map((a) => a.division))];
  const divisionFiles = walk(join(SKILL_DIR, 'references', 'divisions')).filter((f) => f.endsWith('.md'));
  check('division 索引文件数 == division 数', divisionFiles.length === divisionIds.length, divisionFiles.length + ' vs ' + divisionIds.length);
  let indexMissing = 0;
  for (const d of divisionIds) {
    const p = join(SKILL_DIR, 'references', 'divisions', d + '.md');
    const text = readText(p);
    if (!text) { indexMissing += 1; continue; }
    const own = agents.filter((a) => a.division === d);
    const present = own.every((a) => text.includes('`' + a.slug + '`'));
    check('division 索引 ' + d + ' 包含全部 slug', present, own.length + ' agents');
    const links = [...text.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]).filter((l) => l.startsWith('../agents/'));
    const badLinks = links.filter((l) => !existsSync(resolve(SKILL_DIR, 'references', 'divisions', l)));
    check('division 索引 ' + d + ' 链接全部可解析', badLinks.length === 0, badLinks.slice(0, 3).join(', '));
    check('division 索引 ' + d + ' 链接数 == 该部门角色数', links.length === own.length, links.length + ' vs ' + own.length);
  }
  check('全部 division 索引存在', indexMissing === 0, indexMissing + ' missing');
  const flatIndexPath = join(SKILL_DIR, 'references', 'index.md');
  const flatText = readText(flatIndexPath);
  check('扁平索引 references/index.md 存在', existsSync(flatIndexPath));
  const flatRows = flatText.split(/\r?\n/).filter((l) => /^\| `[a-z0-9-]+` \|/.test(l));
  check('扁平索引行数 == agents.length', flatRows.length === agents.length, flatRows.length + ' vs ' + agents.length);
  const flatMissing = agents.filter((a) => !flatText.includes('`' + a.slug + '`')).length;
  check('扁平索引包含全部 slug', flatMissing === 0, flatMissing + ' missing');
  const flatLinks = [...flatText.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]).filter((l) => !/^https?:/i.test(l));
  const badFlatLinks = flatLinks.filter((l) => !existsSync(resolve(SKILL_DIR, 'references', l)));
  check('扁平索引链接全部可解析', badFlatLinks.length === 0, badFlatLinks.slice(0, 3).join(', '));
  check('扁平索引链接数 == agents.length', flatLinks.length === agents.length, flatLinks.length + ' vs ' + agents.length);
  const routingMdPath = join(SKILL_DIR, 'references', 'routing.md');
  const routingText = readText(routingMdPath);
  check('路由表 references/routing.md 存在', existsSync(routingMdPath));
  let routingJson = null;
  try { routingJson = JSON.parse(readText(join(REPO_ROOT, 'scripts', 'routing.json'))); } catch { /* 下面断言报 */ }
  check('scripts/routing.json 可解析且 routes 为数组', !!routingJson && Array.isArray(routingJson.routes));
  const routingRows = routingText.split(/\r?\n/).filter((l) => /^\| .* \| `/.test(l));
  check('路由表行数 == routing.json routes 数', !!routingJson && routingRows.length === routingJson.routes.length, routingRows.length + ' vs ' + (routingJson && routingJson.routes && routingJson.routes.length));
  const slugSet = new Set(agents.map((a) => a.slug));
  const routeSlugs = routingJson && Array.isArray(routingJson.routes) ? routingJson.routes.flatMap((x) => x.slugs) : [];
  const badRouteSlugs = routeSlugs.filter((s) => !slugSet.has(s));
  check('routing.json 全部 slug 存在于 lock', badRouteSlugs.length === 0, badRouteSlugs.slice(0, 3).join(', '));
  const missingInMd = routeSlugs.filter((s) => !routingText.includes('`' + s + '`'));
  check('routing.md 包含 routing.json 全部 slug', missingInMd.length === 0, missingInMd.slice(0, 3).join(', '));
  // 自动选角规则：build.mjs 重建不得丢失这些段落（LLM 反向测试受模型配额限制，这里做硬门禁）
  const ruleChecks = [
    ['自动选角段', /## 自动选角/],
    ['路由未命中回退到 index.md', /没命中再在 `references\/index\.md`/],
    ['不选角情形', /不选角：纯闲聊、单步事实问答/],
    ['多角色协作段', /## 多角色协作/],
    ['多角色上限 2 个', /最多选 2 个角色/],
  ];
  for (const [rname, re] of ruleChecks) check('SKILL.md 含选角规则: ' + rname, re.test(skillText));
  check('SKILL.md 无「怎么用」旧流程（先在部门索引确定部门）', !/先在「部门索引」里确定部门/.test(skillText));
  const routeTable = skillText.slice(skillText.indexOf('| 任务 | 先看部门 |'), skillText.indexOf('不选角：'));
  const unrouted = divisionIds.filter((d) => !routeTable.includes('`' + d + '`'));
  check('任务→部门表覆盖全部 ' + divisionIds.length + ' 个部门', unrouted.length === 0, unrouted.join(', '));
  const skillLinks = [...skillText.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]).filter((l) => !/^https?:/i.test(l) && !l.includes('<'));
  const badSkillLinks = skillLinks.filter((l) => !existsSync(resolve(SKILL_DIR, l)));
  check('SKILL.md 全部本地链接可解析', badSkillLinks.length === 0, badSkillLinks.slice(0, 3).join(', '));
  const strategyDir = join(SKILL_DIR, 'references', 'strategy');
  const strategyCount = existsSync(strategyDir) ? walk(strategyDir).length : 0;
  check('strategy 文件数 == lock.counts.strategyFiles', !!lock && strategyCount === lock.counts.strategyFiles, strategyCount + ' vs ' + (lock && lock.counts && lock.counts.strategyFiles));
  const leakTargets = [SKILL_MD, LOCK_PATH, join(REPO_ROOT, 'package.json'), flatIndexPath, routingMdPath, ...divisionFiles];
  const leaks = leakTargets.filter((f) => /[A-Za-z]:[\\/]+Users[\\/]|SGY666/i.test(readText(f)));
  check('生成文档不含本机绝对路径', leaks.length === 0, leaks.join(', '));
  for (const f of ['README.md', 'ABOUT.md', 'CHANGELOG.md', 'LICENSE', 'NOTICE.md']) {
    check('文档存在: ' + f, existsSync(join(REPO_ROOT, f)));
  }
  const readmeText = readText(join(REPO_ROOT, 'README.md'));
  const changelogText = readText(join(REPO_ROOT, 'CHANGELOG.md'));
  check('README 版本 badge 与 package.json 一致', readmeText.includes('version-' + pkg.version + '-'), pkg.version);
  check('README 当前版本与 package.json 一致', readmeText.includes('当前 **v' + pkg.version + '**'), pkg.version);
  const topVersion = /^## \[([0-9]+\.[0-9]+\.[0-9]+)\]/m.exec(changelogText);
  check('CHANGELOG 顶部版本 == package.json', !!topVersion && topVersion[1] === pkg.version, topVersion ? topVersion[1] : 'none');
  let compat = null;
  try { compat = JSON.parse(readText(join(REPO_ROOT, 'docs', 'dsh-compat.json'))); } catch { /* 断言下面报 */ }
  check('docs/dsh-compat.json 可解析且 schema == 1', !!compat && compat.schema === 1);
  check('dsh-compat.json 至少 1 条实测记录', !!compat && Array.isArray(compat.tested) && compat.tested.length > 0);
}

if (doLayout) {
  const skillDirs = existsSync(SKILLS_ROOT) ? readdirSync(SKILLS_ROOT, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [];
  check('layout: skills/ 下有且仅有 agency-roster', skillDirs.length === 1 && skillDirs[0] === 'agency-roster', JSON.stringify(skillDirs));
  for (const d of skillDirs) {
    const dir = join(SKILLS_ROOT, d);
    const sm = join(dir, 'SKILL.md');
    check('layout: ' + d + '/SKILL.md 是直接子文件', existsSync(sm));
    const text = readText(sm);
    const m = parseFrontmatter(text) || {};
    check('layout: ' + d + ' name == 目录名且 kebab-case', m.name === d && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d), m.name);
    check('layout: ' + d + ' description 非空且 <=1024 字符', typeof m.description === 'string' && m.description.length > 0 && m.description.length <= 1024, m.description ? m.description.length : 0);
    const localLinks = [...text.matchAll(/\]\(([^)]+)\)/g)].map((x) => x[1]).filter((l) => !/^https?:/i.test(l) && !l.includes('<'));
    const escaping = localLinks.filter((l) => l.startsWith('/') || l.startsWith('../') || /^[A-Za-z]:/.test(l));
    check('layout: ' + d + ' 链接不越出技能目录', escaping.length === 0, escaping.slice(0, 3).join(', '));
  }
  const nested = walk(join(REPO_ROOT, 'skills')).filter((f) => basename(f) === 'SKILL.md' && resolve(dirname(f)) !== resolve(SKILL_DIR));
  check('layout: skills 树无嵌套 SKILL.md', nested.length === 0, nested.length + ' nested');
}

if (doSelf) {
  check('selfcheck: package.json 无 dependencies', !pkg.dependencies && !pkg.devDependencies && !pkg.optionalDependencies);
  const badHooks = ['preinstall', 'install', 'postinstall', 'prepare'].filter((k) => pkg.scripts && pkg.scripts[k]);
  check('selfcheck: 无安装生命周期脚本', badHooks.length === 0, badHooks.join(', '));
  const scriptsDir = join(REPO_ROOT, 'scripts');
  const scriptFiles = existsSync(scriptsDir) ? readdirSync(scriptsDir).filter((f) => f.endsWith('.mjs')).sort().map((f) => join(scriptsDir, f)) : [];
  check('selfcheck: scripts 目录存在 .mjs 脚本', scriptFiles.length > 0, scriptFiles.length + ' files');
  for (const f of scriptFiles) {
    const t = readText(f);
    const imports = [...t.matchAll(/(?:from\s+|import\s*)['"]([^'"]+)['"]/g)].map((m) => m[1]);
    const badImports = imports.filter((i) => !i.startsWith('node:') && !i.startsWith('./') && !i.startsWith('../'));
    check('selfcheck: ' + basename(f) + ' 只 import node: 或相对路径', badImports.length === 0, badImports.join(', '));
    check('selfcheck: ' + basename(f) + ' 无网络安装命令', !/(npm\s+(?:i|install|add)\b|pnpm\s+add\b|\bcurl\s|\bwget\s)/.test(t));
    const syn = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
    check('selfcheck: ' + basename(f) + ' 语法检查通过', syn.status === 0, (syn.stderr || '').slice(0, 300));
  }
}

if (failures.length > 0) {
  console.error('verify: FAIL — ' + failures.length + ' failed / ' + passed + ' passed');
  for (const f of failures) console.error('  FAIL ' + f.name + (f.detail ? ' — ' + f.detail : ''));
  process.exit(1);
}
console.log('verify: PASS — ' + passed + ' checks');
