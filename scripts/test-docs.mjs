#!/usr/bin/env node
// test-docs.mjs — README 测试现状表的数字声称与实测输出一致性门禁。
// 起因：多次手改 README 检查数出错（24 误写 125、供应链 21 过期、安装 25 过期），固化为自动核对。

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const readme = readFileSync(join(REPO_ROOT, 'README.md'), 'utf8');
let passed = 0;
const failures = [];
function check(name, ok, detail) { if (ok) passed += 1; else failures.push(name + (detail ? ' — ' + detail : '')); }
function run(args) {
  const r = spawnSync(process.execPath, args, { cwd: REPO_ROOT, encoding: 'utf8' });
  return (r.stdout || '') + (r.stderr || '');
}
function actualNumber(out, prefix) {
  const m = new RegExp(prefix + '[^0-9]*([0-9]+)').exec(out);
  return m ? Number(m[1]) : null;
}
function readmeHas(n, context) {
  // 检查 README 是否在测试现状表附近出现该数字（避免全文件误匹配）
  // 同一命令可能在开发命令段与测试现状表各出现一次；任一命中即算通过
  const lines = readme.split(/\r?\n/).filter((l) => l.includes(context));
  const re = new RegExp('(^|[^0-9])' + n + '([^0-9]|$)');
  return lines.some((l) => re.test(l));
}

const testOut = run(['scripts/verify.mjs']);
const selfOut = run(['scripts/verify.mjs', '--selfcheck']);
const layoutOut = run(['scripts/verify.mjs', '--layout']);
const installOut = run(['scripts/test-install.mjs']);
const releasesOut = run(['scripts/test-releases.mjs']);

const nTest = actualNumber(testOut, 'verify: PASS');
const nSelf = actualNumber(selfOut, 'verify: PASS');
const nLayout = actualNumber(layoutOut, 'verify: PASS');
const nInstall = actualNumber(installOut, 'test-install: PASS');
// releases 版本数随每次发版递增，README 不硬编码该数字（由 test-releases 自己保证）。

check('实测 npm test 检查数可解析', nTest !== null, String(nTest));
check('README badge checks 与实测一致', readme.includes('checks-' + nTest + '-'), 'expected checks-' + nTest);
check('README 测试现状表 test 数一致', readmeHas(nTest, '`npm test`'), 'expected ' + nTest);
check('README selfcheck 数一致', nSelf !== null && readmeHas(nSelf, '`npm run selfcheck`'), 'expected ' + nSelf);
check('README layout 数一致', nLayout !== null && readmeHas(nLayout, '`npm run check:layout`'), 'expected ' + nLayout);
check('README install 数一致', nInstall !== null && readmeHas(nInstall, '`npm run test:install`'), 'expected ' + nInstall);
check('test-releases 自身通过', /test-releases: PASS/.test(releasesOut), releasesOut.slice(0, 120));

// 文档可信度：README 本地链接存在 + npm run 引用的命令在 package.json scripts 中
const localLinks = [...readme.matchAll(/\]\((?!https?:\/\/)([^)#]+)(?:#[^)]*)?\)/g)].map((m) => m[1]).filter((l) => l && !l.includes('<'));
const brokenLinks = localLinks.filter((l) => !existsSync(resolve(REPO_ROOT, l)));
check('README 本地链接全部可解析', brokenLinks.length === 0, brokenLinks.slice(0, 3).join(', '));
const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8'));
const referenced = [...new Set([...readme.matchAll(/npm run ([a-z][a-z0-9:-]*)/g)].map((m) => m[1]))];
const missingScripts = referenced.filter((s) => !(s in pkg.scripts));
check('README 引用的 npm run 命令都存在', missingScripts.length === 0, missingScripts.join(', '));

// workflow 门禁的门禁：文件存在 + 其中 npm run / node scripts 引用都真实存在
const workflows = ['.github/workflows/ci.yml', '.github/workflows/upstream-watch.yml'];
check('两个 workflow 文件都存在', workflows.every((f) => existsSync(resolve(REPO_ROOT, f))), workflows.filter((f) => !existsSync(resolve(REPO_ROOT, f))).join(', '));
let wfBad = [];
for (const f of workflows) {
  if (!existsSync(resolve(REPO_ROOT, f))) continue;
  const t = readFileSync(resolve(REPO_ROOT, f), 'utf8');
  for (const m of t.matchAll(/npm run ([a-z][a-z0-9:-]*)/g)) if (!(m[1] in pkg.scripts)) wfBad.push(f + ':npm ' + m[1]);
  for (const m of t.matchAll(/node\s+(scripts\/[a-z0-9-]+\.mjs)/g)) if (!existsSync(resolve(REPO_ROOT, m[1]))) wfBad.push(f + ':node ' + m[1]);
}
check('workflow 引用的命令/脚本都存在', wfBad.length === 0, wfBad.slice(0, 3).join(', '));

if (failures.length > 0) {
  console.error('test-docs: FAIL — ' + failures.length + ' failed / ' + passed + ' passed');
  for (const f of failures) console.error('  FAIL ' + f);
  process.exit(1);
}
console.log('test-docs: PASS — ' + passed + ' checks');
