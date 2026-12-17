#!/usr/bin/env node
// release.mjs — 幂等发布：干净树 → tag → push → 附件 → GitHub release。
// 用法：node scripts/release.mjs [--commit] [--no-push]

import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const has = (f) => args.includes(f);

const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8'));
const version = pkg.version;
const tag = 'v' + version;

function cap(cmd, cmdArgs) { return spawnSync(cmd, cmdArgs, { cwd: REPO_ROOT, encoding: 'utf8' }); }
function must(name, cmd, cmdArgs) {
  const r = spawnSync(cmd, cmdArgs, { cwd: REPO_ROOT, stdio: 'inherit' });
  if (r.status !== 0) { console.error('release: ' + name + ' 失败 (exit ' + r.status + ')'); process.exit(r.status ?? 1); }
}

// 0. 干净性
let st = cap('git', ['status', '--porcelain']);
if (st.status !== 0) { console.error('release: 不在 git 仓库内：' + (st.stderr || '').trim()); process.exit(1); }
if (st.stdout.trim() && !has('--commit')) {
  console.error('release: 工作树不干净，先提交（或传 --commit 让脚本提交）');
  process.exit(1);
}
if (st.stdout.trim() && has('--commit')) {
  must('git add', 'git', ['add', '-A']);
  must('git commit', 'git', ['commit', '-m', 'release: ' + tag]);
}

// 1. tag
const tagExists = cap('git', ['rev-parse', '--verify', '--quiet', 'refs/tags/' + tag]).status === 0;
if (!tagExists) { must('git tag', 'git', ['tag', '-a', tag, '-m', tag]); console.log('release: tag ' + tag + ' created'); }
else console.log('release: tag ' + tag + ' exists — reuse');

// 2. release notes（从 CHANGELOG 截取该版本段）
const changelog = readFileSync(join(REPO_ROOT, 'CHANGELOG.md'), 'utf8');
const start = changelog.indexOf('## [' + version + ']');
let notes = '';
if (start !== -1) {
  const next = changelog.indexOf('\n## [', start + 1);
  notes = (next === -1 ? changelog.slice(start) : changelog.slice(start, next)).trim();
}
if (!notes) notes = 'dsh-agency-agents ' + tag + ' — 见 CHANGELOG.md';
const dist = join(REPO_ROOT, 'dist');
mkdirSync(dist, { recursive: true });
const notesFile = join(dist, 'release-notes-' + version + '.md');
writeFileSync(notesFile, notes + '\n');

// 3. 附件（源码快照，含 skills/ 与 scripts/）
const asset = join(dist, 'dsh-agency-agents-' + version + '.tgz');
must('git archive', 'git', ['archive', '--format=tgz', '--prefix=dsh-agency-agents-' + version + '/', '-o', asset, 'HEAD']);

// 4. push
if (!has('--no-push')) {
  const branch = cap('git', ['rev-parse', '--abbrev-ref', 'HEAD']).stdout.trim();
  must('git push branch', 'git', ['push', 'origin', 'HEAD:refs/heads/' + branch]);
  must('git push tag', 'git', ['push', 'origin', 'refs/tags/' + tag]);
}
if (has('--no-push')) { console.log('release: --no-push，跳过 GitHub release'); process.exit(0); }

// 5. GitHub release（幂等：存在就复用/补传附件）
const view = cap('gh', ['release', 'view', tag, '--json', 'url']);
if (view.status !== 0) {
  must('gh release create', 'gh', ['release', 'create', tag, asset, '--title', 'dsh-agency-agents ' + tag, '--notes-file', notesFile]);
} else {
  must('gh release upload', 'gh', ['release', 'upload', tag, asset, '--clobber']);
}
const view2 = cap('gh', ['release', 'view', tag, '--json', 'url']);
let url = '';
try { url = JSON.parse(view2.stdout).url; } catch { /* ignore */ }
console.log('release: OK ' + tag + (url ? ' ' + url : ''));
