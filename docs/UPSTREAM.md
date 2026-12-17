# 上游与同步

## 上游是什么

- 仓库：https://github.com/msitarzewski/agency-agents
- 本仓库锁定的版本见 `upstream.lock.json` 的 `upstream.commit`（本轮为 `dca2ec4dfad654e7e0b355786aa79566ecdeb7d1`，2026-12-03）。
- 上游是 MIT 许可的人设 prompt 集合：18 个 division、283 个 agent、strategy/ 下的 playbook 与 runbook。

## 为什么不是上游原生的 283 个 DSH 技能

上游 `scripts/convert.sh --tool dsh` 会给每个 agent 生成一个 `SKILL.md`（`agency-<slug>`）。
DSH 的每个技能 description 常驻会话 catalog；本仓库实测上游 283 条 description 合计 63,437 字符（约 1.6 万 token / 轮 [推断]，按英文 4 字符/token）。
本仓库把它们聚合成 **1 个技能**：catalog 里只有 `agency-roster` 一条，成本与数量无关，按需再读 references。

| 维度 | 上游原生 `--tool dsh` | 本仓库 |
|---|---|---|
| catalog 条目 | 283 条 description | **1 条** |
| 角色正文 | 每条一个 SKILL.md | `references/agents/<division>/<slug>.md` 按需 read |
| 部门导航 | 无 | 18 个 `references/divisions/*.md` 索引 |
| 上游 strategy | 不导出 | `references/strategy/`（17 个文件） |
| 更新方式 | 自己重跑两个 shell 脚本 | `npm run sync:upstream` + `upstream.lock.json` |

## 同步上游（手动）

```bash
npm run sync:upstream            # clone/fetch 上游 -> 重建 skills/ + upstream.lock.json
node scripts/sync-upstream.mjs --check-only   # 只检查：有更新退出码 2
node scripts/sync-upstream.mjs --upstream <existing clone>   # 使用已有克隆
```

默认上游克隆位置：`.upstream/agency-agents`（已 gitignore）。也可以用 `AGENCY_UPSTREAM` 环境变量。

同步逻辑：fetch → 比较 `upstream.lock.json` 的 commit → 相同则跳过 build（幂等）；不同则 reset 到上游最新并重跑 `scripts/build.mjs`。

## 定时检查

`.github/workflows/upstream-watch.yml` 每周一检查一次上游 `main`；发现变化就以 issue 提醒（标题「上游 agency-agents 有更新」），不自动改仓库内容。

## 发布新版本

1. `npm run sync:upstream` 并跑 `npm test`。
2. 按 `docs/RELEASE.md` 的 12 步写 CHANGELOG、时间线、回退步骤、README 数字。
3. 升 `package.json` 的 version（SemVer 判据见 `docs/RELEASE.md`）。
4. `node scripts/release.mjs --commit` 完成 commit → tag → push → 附件 → release。
