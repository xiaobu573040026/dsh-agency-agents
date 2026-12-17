# 发布流程（GitHub 交付模板 v2 的 12 步）

| # | 动作 | 本仓库的落点 |
|---|---|---|
| 1 | 改代码 / 文档 | `scripts/`、`docs/`、`skills/`（由 build 生成，不手改） |
| 2 | 跑全量验证 | 10 套门禁全绿（见下方「本地全量验证」）；输出摘进 CHANGELOG 与 `docs/VERIFICATION.md` |
| 3 | 写 CHANGELOG 该版 | `CHANGELOG.md`，每条四要素；7 个分类缺省写（无） |
| 4 | 时间线回溯 | `docs/TIMELINE.md` |
| 5 | 写回退步骤 | `CHANGELOG.md` 的「回退机制」节 |
| 6 | 更新 README 受影响章节 | `README.md` 的数字与实测表 |
| 7 | 更新 ABOUT | `ABOUT.md` |
| 8 | 更新 package.json | `version` + `description` |
| 9 | 更新仓库 description | `gh repo edit --description ...` |
| 10 | commit + tag + release + 附件 | `node scripts/release.mjs --commit`（幂等：tag 存在复用、release 存在补传附件） |
| 11 | 截图 | **本仓库没有 UI，不产生截图**（在 CHANGELOG 的缺口里写明） |
| 12 | 回填交付记录 | `CHANGELOG.md` 的「交付记录」表 |

## 本地全量验证（发版前必跑，与 CI 一致）

```bash
npm run check           # 供应链自检（自动覆盖 scripts/ 下全部 .mjs）
npm test                # 内容 + 布局 + 供应链门禁
npm run test:install    # 安装行为回归
npm run test:check-dsh  # check-dsh 行为回归（4 根优先级 / 篡改检测）
npm run test:sync       # 上游同步机制回归
npm run test:build      # build 幂等 + lock sha256
npm run test:build-fail # build 失败路径
npm run test:releases   # 交付链一致性
npm run test:archive    # 发布归档字节/hash 一致性
npm run test:docs       # README 数字/链接/命令 + workflow 引用
node scripts/check-dsh.mjs  # 兼容检查（新 DSH 版本退出码 2）
```

操作提示：10 套串行可能超过单次命令执行器的 120 秒上限（实测）。分两批跑即可，不是门禁失败：

```text
批次一：check / test / test:install / test:check-dsh / test:sync
批次二：test:build / test:build-fail / test:releases / test:archive / test:docs
```

## SemVer 判据（本仓库）

| 位 | 触发条件 |
|---|---|
| MAJOR | 技能名改变（`agency-roster` → 别的）、references 目录布局不兼容、要求更高 DSH 版本、默认行为反转 |
| MINOR | 新增部门/角色/参考文件/脚本/机制，且旧安装与旧 lock 仍可用 |
| PATCH | 修脚本 bug、改文案、重新生成且内容不变 |

## 回退三条路

1) 卸载本技能：`node scripts/install.mjs --uninstall`（用户级是 `~/.dsh/skills/agency-roster`；旧版在 `~/.dsh/.agency-agents-backups/<时间戳>/agency-roster`，拷回即可）。
2) 从 release 附件装：下载 `dsh-agency-agents-<version>.tgz`，解压后把 `skills/agency-roster/` 拷到 `~/.dsh/skills/`。
3) 从源码：`git checkout v<version> && node scripts/install.mjs --scope user`。

回退后验证：`/agency-roster` 可加载；`node scripts/install.mjs --dry-run` 报告将安装的版本。本仓库没有 state.json，不存在状态兼容性问题。
