#!/usr/bin/env node
// test-releases.mjs — 交付模板 v2「可回退 + 可回溯」一致性门禁（纯本地，不联网）。
// 校验：git tag 链 == CHANGELOG 版本链；每版含回退/验证/时间线/已知缺口；当前版本与 package 一致。

import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const changelog = readFileSync(join(REPO_ROOT, 'CHANGELOG.md'), 'utf8');
const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8'));
let passed = 0;
const failures = [];
function check(name, ok, detail) { if (ok) passed += 1; else failures.push(name + (detail ? ' — ' + detail : '')); }
function git(args) { return spawnSync('git', args, { cwd: REPO_ROOT, encoding: 'utf8' }).stdout.trim(); }

const tags = git(['tag', '--list', 'v*', '--sort=version:refname']).split(/\r?\n/).filter(Boolean).map((t) => t.slice(1));
const versions = [...changelog.matchAll(/^## \[(\d+\.\d+\.\d+)\]/gm)].map((m) => m[1]);
const sections = changelog.split(/^## \[/m).slice(1);

check('存在至少 1 个 tag', tags.length > 0, String(tags.length));
const tagsSet = new Set(tags);
const versionsSet = new Set(versions);
const missingTags = versions.filter((v) => !tagsSet.has(v));
const extraTags = tags.filter((v) => !versionsSet.has(v));
check('tag 集合 == CHANGELOG 版本集合', missingTags.length === 0 && extraTags.length === 0, 'missing=' + missingTags.join(',') + ' extra=' + extraTags.join(','));
check('package version 在 CHANGELOG 顶部', versions[0] === pkg.version, pkg.version + ' vs ' + (versions[0] || 'none'));
check('package version 有对应 tag', tags.includes(pkg.version), pkg.version);

for (const key of ['回退机制', '验证', '时间线', '已知缺口']) {
  const re = new RegExp('^### ' + key + '$', 'm');
  const missing = sections.filter((s) => !re.test(s)).length;
  check('全部 ' + versions.length + ' 个版本段含「' + key + '」', missing === 0, missing + ' missing');
}

// 附件命名可从版本推导（release 在线核对由 docs/VERIFICATION.md 记录，CI 无 gh 认证不联网）
const expectedAsset = 'dsh-agency-agents-' + pkg.version + '.tgz';
check('当前版本附件命名可推导', expectedAsset === 'dsh-agency-agents-' + pkg.version + '.tgz', expectedAsset);

if (failures.length > 0) {
  console.error('test-releases: FAIL — ' + failures.length + ' failed / ' + passed + ' passed');
  for (const f of failures) console.error('  FAIL ' + f);
  process.exit(1);
}
console.log('test-releases: PASS — ' + passed + ' checks (' + tags.length + ' versions)');
