#!/usr/bin/env node
// test-build-failures.mjs — build.mjs 失败路径回归：坏上游必须被拒绝，不产出半截 skill。

import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import os from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = join(REPO_ROOT, 'scripts', 'build.mjs');
const tmp = mkdtempSync(join(os.tmpdir(), 'agency-build-fail-'));
let passed = 0;
const failures = [];
function check(name, ok, detail) { if (ok) passed += 1; else failures.push(name + (detail ? ' — ' + detail : '')); }
let idx = 0;
function scenario(setup) {
  const up = join(tmp, 'up' + (idx++));
  const out = join(tmp, 'out' + idx);
  const lock = join(tmp, 'lock' + idx + '.json');
  mkdirSync(up, { recursive: true });
  setup(up);
  const r = spawnSync(process.execPath, [BUILD, '--upstream', up, '--out', out, '--lock', lock], { encoding: 'utf8', cwd: REPO_ROOT });
  return { status: r.status, msg: (r.stdout || '') + (r.stderr || ''), out, lock };
}
function divJson(divisions) { return JSON.stringify({ divisions }, null, 2); }
function agent(up, division, name, desc, frontmatter = true) {
  const d = join(up, division); mkdirSync(d, { recursive: true });
  const body = (frontmatter ? '---\nname: ' + name + '\ndescription: ' + desc + '\n---\n\n# ' + name + '\n' : '# no frontmatter\n');
  writeFileSync(join(d, name + '.md'), body);
}

try {
  let r = scenario((up) => {});
  check('缺 divisions.json -> 非0', r.status !== 0, String(r.status));
  check('缺 divisions.json -> 提示明确', /缺 divisions.json/.test(r.msg), r.msg.slice(0, 160));
  check('缺 divisions.json -> 不产出 SKILL.md', !existsSync(join(r.out, 'SKILL.md')));

  r = scenario((up) => writeFileSync(join(up, 'divisions.json'), divJson({})));
  check('空 divisions -> 非0', r.status !== 0, String(r.status));
  check('空 divisions -> 提示明确', /没有 division/.test(r.msg), r.msg.slice(0, 160));

  r = scenario((up) => writeFileSync(join(up, 'divisions.json'), divJson({ engineering: { label: 'Engineering' } })));
  check('division 目录缺失 -> 非0', r.status !== 0, String(r.status));
  check('division 目录缺失 -> 提示明确', /division 目录不存在/.test(r.msg), r.msg.slice(0, 160));

  r = scenario((up) => { writeFileSync(join(up, 'divisions.json'), divJson({ engineering: { label: 'Engineering' } })); agent(up, 'engineering', 'x', 'y', false); });
  check('缺 frontmatter -> 非0', r.status !== 0, String(r.status));
  check('缺 frontmatter -> 提示明确', /缺 frontmatter/.test(r.msg), r.msg.slice(0, 160));

  r = scenario((up) => { writeFileSync(join(up, 'divisions.json'), divJson({ engineering: { label: 'Engineering' } })); agent(up, 'engineering', 'Same Name', 'first'); agent(up, 'engineering', 'Same  Name', 'second'); });
  check('slug 冲突 -> 非0', r.status !== 0, String(r.status));
  check('slug 冲突 -> 提示明确', /slug 冲突/.test(r.msg), r.msg.slice(0, 160));

  r = scenario((up) => { writeFileSync(join(up, 'divisions.json'), divJson({ engineering: { label: 'Engineering' } })); mkdirSync(join(up, 'engineering')); writeFileSync(join(up, 'engineering', 'README.md'), '# readme'); });
  check('无 agent -> 非0', r.status !== 0, String(r.status));
  check('无 agent -> 提示明确', /没有扫到任何 agent/.test(r.msg), r.msg.slice(0, 160));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error('test-build-failures: FAIL — ' + failures.length + ' failed / ' + passed + ' passed');
  for (const f of failures) console.error('  FAIL ' + f);
  process.exit(1);
}
console.log('test-build-failures: PASS — ' + passed + ' checks');
