# 283 个 AI 角色，装进 1 个 DSH 技能

## 3 行说完

- 痛点：上游 Agency Agents 有 283 个角色；原生 DSH 导出是 283 个技能，description 每轮常驻上下文。
- 怎么做：聚合成 1 个 `agency-roster` 技能 + 18 个部门索引 + 283 个角色 references，按需读取。
- 一个数字：catalog 增量 **1 条**，而不是 283 条。

## 为什么会有这个

上游在 2026-12 已经支持 `--tool dsh`，但它把每个 agent 变成一个 SKILL.md。283 条描述合计 63,437 字符——每轮固定进上下文，模型还得从 283 条里挑。这对 DSH 不划算。

## 我怎么做的（可溯源）

- 上游锁在 `upstream.lock.json` 的 `dca2ec4`（2026-12-03）；`scripts/build.mjs` 把 283 个原文复制到 references，生成索引与 1 个 SKILL.md。
- 门禁：10 套（`npm run check`、`npm test`、`test:install`、`test:check-dsh`、`test:sync`、`test:build`、`test:build-fail`、`test:releases`、`test:archive`、`test:docs`），CI 双平台（ubuntu + macOS）每次 push 全跑。
- 更新：`npm run sync:upstream`；`.github/workflows/upstream-watch.yml` 每周检查上游并发 issue。

## 和别人的差别

| 方案 | catalog 条目 | 结论 |
|---|---|---|
| 上游原生 283 技能 | 283 | 不采用（catalog 太重） |
| 本仓库 1 索引技能 | **1** | 采用 |
| DSH 插件 | — | 需要 JS 包且能力不变；只有在做浏览/安装 UI 时才值得 |

## 现在到哪一步（实测环境）

| 状态 | 内容 |
|---|---|
| ✅ | 283 角色 / 18 部门 / 17 strategy 文件由上游 dca2ec4 生成 |
| ✅ | 门禁脚本与 CI、发布脚本、上游同步脚本 |
| ✅ | DSH 0.3.0-rc.3 装载实测（Windows 本机 + WSL Linux + macOS CI）；全新会话端到端 + 自动选角读 references 见 README 实测表与 docs/VERIFICATION.md |
| ❌ | 未提供 GUI / 插件（本仓库是技能包） |

## 下一步

- 持续验证 DSH 新版本的技能布局兼容性；
- 配额重置后补跑两条选角规则的 headless 反向测试（闲聊不选角 / 路由未命中回退）；
- 按需增加可选的 18 个部门技能视图；
- 上游更新后按 `docs/RELEASE.md` 发版。
