#!/usr/bin/env node
// build.mjs — 从上游 msitarzewski/agency-agents 生成 DSH 技能包（agency-roster）。
// 用法：
//   node scripts/build.mjs [--upstream <dir>] [--out <dir>] [--lock <file>]

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import {
  cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const UPSTREAM_REPO = 'https://github.com/msitarzewski/agency-agents';

function argValue(flag, fallback) {
  const i = process.argv.indexOf(flag);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const UPSTREAM = resolve(argValue('--upstream', process.env.AGENCY_UPSTREAM || join(REPO_ROOT, '.upstream', 'agency-agents')));
const OUT = resolve(argValue('--out', join(REPO_ROOT, 'skills', 'agency-roster')));
const LOCK = resolve(argValue('--lock', join(REPO_ROOT, 'upstream.lock.json')));

function fail(msg) {
  console.error('build: ' + msg);
  process.exit(1);
}

function toPosix(p) { return p.split(sep).join('/'); }
function sha256(buf) { return createHash('sha256').update(buf).digest('hex'); }

function slugify(text) {
  return String(text).normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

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
  for (const name of readdirSync(dir).sort()) {
    if (name === '.git' || name === '.github') continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) out.push(...walk(p));
    else if (st.isFile()) out.push(p);
  }
  return out;
}

function gitOrEmpty(args) {
  try {
    return execFileSync('git', ['-C', UPSTREAM, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch { return ''; }
}

function stable(v) {
  if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
  if (v && typeof v === 'object') {
    return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}';
  }
  return JSON.stringify(v);
}

function cell(s) { return String(s).replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim(); }
function clip(s, max) {
  const t = String(s).replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1) + '…' : t;
}

if (!existsSync(join(UPSTREAM, 'divisions.json'))) fail('上游目录无效（缺 divisions.json）：' + UPSTREAM);

const divisionsJson = JSON.parse(readFileSync(join(UPSTREAM, 'divisions.json'), 'utf8'));
const divisionEntries = Object.entries(divisionsJson.divisions || {});
if (divisionEntries.length === 0) fail('divisions.json 没有 division');

const agents = [];
const seenSlugs = new Map();
for (const [division, info] of divisionEntries) {
  const dir = join(UPSTREAM, division);
  if (!existsSync(dir)) fail('division 目录不存在：' + division);
  const files = walk(dir).filter((f) => f.endsWith('.md') && basename(f).toLowerCase() !== 'readme.md');
  for (const file of files) {
    const buf = readFileSync(file);
    const text = buf.toString('utf8');
    const meta = parseFrontmatter(text);
    if (!meta) fail('缺 frontmatter：' + toPosix(relative(UPSTREAM, file)));
    const name = String(meta.name || '').trim();
    const description = String(meta.description || '').replace(/\s+/g, ' ').trim();
    if (!name) fail('缺 name：' + toPosix(relative(UPSTREAM, file)));
    if (!description) fail('缺 description：' + toPosix(relative(UPSTREAM, file)));
    const slug = slugify(name);
    if (!slug) fail('name 无法转 slug：' + name);
    if (seenSlugs.has(slug)) fail('slug 冲突：' + slug + '（' + seenSlugs.get(slug) + ' 与 ' + toPosix(relative(UPSTREAM, file)) + '）');
    seenSlugs.set(slug, toPosix(relative(UPSTREAM, file)));
    agents.push({
      slug, name, description, division, buf,
      source: toPosix(relative(UPSTREAM, file)),
      reference: 'references/agents/' + division + '/' + slug + '.md',
      bytes: buf.length,
      sha256: sha256(buf),
    });
  }
}

if (agents.length === 0) fail('没有扫到任何 agent');

// ---- 重建输出目录 ----
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'references', 'divisions'), { recursive: true });
mkdirSync(join(OUT, 'references', 'agents'), { recursive: true });

const byDiv = new Map(divisionEntries.map(([d]) => [d, []]));
for (const a of agents) byDiv.get(a.division).push(a);

for (const a of agents) {
  const dest = join(OUT, a.reference);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, a.buf);
}

for (const [division, info] of divisionEntries) {
  const list = byDiv.get(division).slice().sort((a, b) => a.slug.localeCompare(b.slug));
  const lines = [];
  lines.push('# ' + cell(info.label) + ' (`' + division + '`) · ' + list.length + ' 个角色', '');
  lines.push('> 上游目录：`' + division + '/` · 角色正文：`../agents/' + division + '/<slug>.md`', '');
  lines.push('| 角色 | slug | 摘要 | 文件 |');
  lines.push('|---|---|---|---|');
  for (const a of list) {
    lines.push('| ' + cell(a.name) + ' | `' + a.slug + '` | ' + cell(clip(a.description, 160)) + ' | [打开](../agents/' + division + '/' + a.slug + '.md) |');
  }
  lines.push('');
  writeFileSync(join(OUT, 'references', 'divisions', division + '.md'), lines.join('\n'));
}

// 扁平索引：一次 grep 定位候选角色，避免逐部门翻索引
{
  const flat = [];
  flat.push('# 角色扁平索引（' + agents.length + '）', '');
  flat.push('> 用法：用 `grep` 搜这个文件的任务关键词（如 `python`、`performance`、`security`、`review`）得到候选 slug，再 `read` 对应角色文件。');
  flat.push('> 路径相对于技能目录；链接为 `references/agents/<division>/<slug>.md`。', '');
  flat.push('| slug | 角色 | 部门 | 摘要 | 文件 |');
  flat.push('|---|---|---|---|---|');
  for (const a of agents.slice().sort((x, y) => x.division.localeCompare(y.division) || x.slug.localeCompare(y.slug))) {
    flat.push('| `' + a.slug + '` | ' + cell(a.name) + ' | `' + a.division + '` | ' + cell(clip(a.description, 100)) + ' | [打开](agents/' + a.division + '/' + a.slug + '.md) |');
  }
  flat.push('');
  writeFileSync(join(OUT, 'references', 'index.md'), flat.join('\n'));
}

// 路由表：常见任务 → 候选 slug（scripts/routing.json 是唯一真相源）
{
  const routingPath = join(REPO_ROOT, 'scripts', 'routing.json');
  const routing = existsSync(routingPath) ? JSON.parse(readFileSync(routingPath, 'utf8')) : { routes: [] };
  const rl = [];
  rl.push('# 常见任务 → 候选角色（路由起点）', '');
  rl.push('> 起点，不是硬规则：没命中的任务直接 grep `references/index.md`；最终以角色摘要为准。');
  rl.push('> 角色正文：`references/agents/<division>/<slug>.md`（slug 所在部门见 `references/index.md`）。', '');
  rl.push('| 任务关键词 | 候选角色 |');
  rl.push('|---|---|');
  for (const x of routing.routes) {
    rl.push('| ' + cell(x.task) + ' | ' + x.slugs.map((s) => '`' + s + '`').join(', ') + ' |');
  }
  rl.push('');
  writeFileSync(join(OUT, 'references', 'routing.md'), rl.join('\n'));
}

const strategySrc = join(UPSTREAM, 'strategy');
let strategyFiles = 0;
if (existsSync(strategySrc)) {
  cpSync(strategySrc, join(OUT, 'references', 'strategy'), { recursive: true });
  strategyFiles = walk(strategySrc).length;
}

writeFileSync(join(OUT, 'references', 'upstream-divisions.json'), JSON.stringify(divisionsJson, null, 2) + '\n');

const commit = gitOrEmpty(['rev-parse', 'HEAD']);
const commitDate = gitOrEmpty(['log', '-1', '--format=%cI']);

const DESC = 'Agency Agents DSH 角色库：' + agents.length + ' 个专业角色、' + divisionEntries.length + ' 个部门（工程、安全、设计、营销、产品、测试、游戏等）。当任务需要某领域专家视角、用户点名角色（如 frontend-developer）、要求以专家角色工作，或需要角色清单/工作流时加载。用户没点名角色时按 SKILL.md 的「自动选角」规则自己选；SKILL.md 只是索引，角色正文在 references/agents/<division>/<slug>.md，按需 read。';

const lines = [];
lines.push('---');
lines.push('name: agency-roster');
lines.push('description: ' + JSON.stringify(DESC));
lines.push('---');
lines.push('');
lines.push('# Agency Roster — DSH 角色库');
lines.push('');
lines.push('> 上游：[msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents)（MIT）· 锁定 commit `' + (commit || 'unknown') + '`。');
lines.push('> 本文件由 `scripts/build.mjs` 生成，不要手工改；更新上游请跑 `npm run sync:upstream`。');
lines.push('');
lines.push('## 这是什么');
lines.push('');
lines.push('把 Agency Agents 的 ' + agents.length + ' 个专业角色（' + divisionEntries.length + ' 个部门）聚合成 **1 个 DSH 技能**。');
lines.push('角色原文、部门索引、上游 strategy（playbooks / runbooks / coordination）都在 `references/` 下。');
lines.push('');
lines.push('## 怎么用');
lines.push('');
lines.push('1. 选中角色按下方「自动选角」统一流程定位（先看 `references/routing.md`，没命中再 grep `references/index.md`）；用户点名角色（如 `frontend-developer`）时可直接 grep `references/index.md` 的 slug。');
lines.push('2. 用 `read` 读 `references/agents/<division>/<slug>.md`（相对本技能目录）。一次只读需要的 1–2 个角色，单个文件 1–35 KB。');
lines.push('3. 把该角色文件的内容作为当前工作的角色指令；需要隔离上下文时，把它整段作为 `subagent` 的 `prompt`。');
lines.push('4. 用户也可以用 `/agency-roster` 直接加载本索引。');
lines.push('');
lines.push('## 自动选角（用户没点名角色时）');
lines.push('');
lines.push('模型自己判断并选角，不需要用户输入 `/agency-roster` 或角色名：');
lines.push('');
lines.push('1. 先看 `references/routing.md` 的路由表（常见任务 → 候选 slug）；没命中再在 `references/index.md`（' + agents.length + ' 行扁平索引）里 `grep` 任务关键词，或按「任务 → 部门」表看部门索引。');
lines.push('2. 从候选中挑 1–2 个摘要与任务最接近的角色；跨领域任务最多选 2 个（如前端 + 安全）。');
lines.push('3. `read` 对应角色文件，把其中的工作方式、检查清单当作当前任务的补充要求。');
lines.push('4. 在回复开头写一行 `（使用 agency-roster：<slug>）`，让用户知道用了哪个角色。');
lines.push('');
lines.push('| 任务 | 先看部门 |');
lines.push('|---|---|');
lines.push('| 写/改前端、后端、API、数据库、运维、云 | `engineering` |');
lines.push('| 安全审计、威胁建模、合规、渗透测试 | `security` |');
lines.push('| UI/UX、品牌、视觉、设计系统 | `design` |');
lines.push('| 文案、SEO、增长、内容、社媒 | `marketing` |');
lines.push('| 测试用例、QA、无障碍、证据收集 | `testing` |');
lines.push('| 产品需求、用户研究、优先级 | `product` |');
lines.push('| 项目计划、会议、Jira、实验跟踪 | `project-management` |');
lines.push('| 财务、记账、FP&A | `finance` |');
lines.push('| 销售、客户、续约 | `sales` |');
lines.push('| 游戏、Unity/Unreal/Godot/Roblox | `game-development` |');
lines.push('| 数据分析、研究、学术 | `academic` / `research` |');
lines.push('| 地理、地图、GIS、空间数据 | `gis` |');
lines.push('| 医疗、临床证据、健康系统 | `healthcare` |');
lines.push('| 付费广告、投放、SEM、程序化 | `paid-media` |');
lines.push('| 空间计算、visionOS、XR、终端渲染 | `spatial-computing` |');
lines.push('| 数据报表、执行摘要、客服支持、合规检查 | `support` |');
lines.push('| 不确定 | 先看 `specialized` |');
lines.push('');
lines.push('不选角：纯闲聊、单步事实问答、用户明确说不需要角色。');
lines.push('');
lines.push('## 多角色协作');
lines.push('');
lines.push('任务跨部门时最多选 2 个角色（如 `backend-architect` + `security-architect`）：');
lines.push('');
lines.push('1. 先读主角色（任务主目标所属部门）。');
lines.push('2. 再读副角色（约束/审查方，如安全、测试、文档）。');
lines.push('3. 回复开头一行标注：`（使用 agency-roster：<主 slug> + <副 slug>）`。');
lines.push('4. 需要隔离上下文或并行时，把角色文件整段作为 `subagent` 的 `prompt`。');
lines.push('5. 交接模板见 `references/strategy/coordination/handoff-templates.md`，完整流水线见 `references/strategy/playbooks/`。');
lines.push('');
lines.push('注意：`references/strategy/` 中出现的 `engineering/xxx.md` 这类路径是上游原始路径；对应文件在 `references/agents/<division>/<slug>.md`（slug 以这里的索引为准）。');
lines.push('');
lines.push('## 部门索引（' + divisionEntries.length + '）');
lines.push('');
lines.push('| 部门 | division | 角色数 | 索引文件 |');
lines.push('|---|---|---|---|');
for (const [division, info] of divisionEntries) {
  lines.push('| ' + cell(info.label) + ' | `' + division + '` | ' + byDiv.get(division).length + ' | [references/divisions/' + division + '.md](references/divisions/' + division + '.md) |');
}
lines.push('');
lines.push('## 其它参考');
lines.push('');
lines.push('- `references/routing.md` — 常见任务 → 候选角色路由表（起点，`scripts/routing.json` 生成）');
lines.push('- `references/index.md` — **扁平索引**（' + agents.length + ' 行：slug / 角色 / 部门 / 摘要 / 文件），适合 `grep` 关键词一次定位');
lines.push('- `references/divisions/<division>.md` — 部门内所有角色（slug、名字、摘要、相对路径）');
lines.push('- `references/agents/<division>/<slug>.md` — 角色原文（上游原样，未改写）');
lines.push('- `references/strategy/` — 上游 strategy/（阶段 playbook、runbook、协作模板等，' + strategyFiles + ' 个文件）');
lines.push('- `references/upstream-divisions.json` — 上游 divisions.json 原样副本');
lines.push('- 仓库根 `upstream.lock.json` — 上游 commit、角色清单、内容 sha256');
lines.push('');
lines.push('## 来源与许可');
lines.push('');
lines.push('内容来自 [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents)（MIT，Copyright (c) 2025 AgentLand Contributors）。');
lines.push('适配层（本文件、生成脚本、DSH 布局）同为 MIT。完整声明见仓库 `LICENSE` 与 `NOTICE.md`。');
lines.push('');
writeFileSync(join(OUT, 'SKILL.md'), lines.join('\n'));

const lockBody = {
  schema: 1,
  generatedBy: 'dsh-agency-agents/scripts/build.mjs',
  upstream: {
    repository: UPSTREAM_REPO,
    commit: commit || null,
    commitDate: commitDate || null,
    license: 'MIT',
  },
  counts: {
    divisions: divisionEntries.length,
    agents: agents.length,
    strategyFiles,
  },
  agents: agents.map((a) => ({
    slug: a.slug,
    name: a.name,
    division: a.division,
    source: a.source,
    reference: a.reference,
    bytes: a.bytes,
    sha256: a.sha256,
  })),
};

let generatedAt = new Date().toISOString();
if (existsSync(LOCK)) {
  try {
    const old = JSON.parse(readFileSync(LOCK, 'utf8'));
    const same = old && stable(old.upstream) === stable(lockBody.upstream) && stable(old.counts) === stable(lockBody.counts) && stable(old.agents) === stable(lockBody.agents);
    if (same && old.generatedAt) generatedAt = old.generatedAt;
  } catch { /* 旧 lock 坏了就重写 */ }
}
const lock = { ...lockBody, generatedAt };
writeFileSync(LOCK, JSON.stringify(lock, null, 2) + '\n');

console.log('build: OK  divisions=' + divisionEntries.length + ' agents=' + agents.length + ' strategyFiles=' + strategyFiles + ' upstream=' + (commit || 'unknown') + ' -> ' + OUT);
