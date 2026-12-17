# 时间线回溯

> 一行一个决定，不是一行一个文件改动。回溯顺序：本表 → git log → 代码。

## v0.1.0（2026-12-17）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 08:52 | 先研究、只回答「能不能搬 / 插件还是技能」，不落实 | 结论：能搬、用技能；上游自带 `--tool dsh`；283 条 description 合计 63,437 字符 → 全装每轮约 1.6 万 token [推断] |
| 2026-12-17 09:09 | 用户下令落实：DSH 专用版、按模板开源发布、注明对标、可更新、设长期目标 | 建独立仓库目录 `dsh-agency-agents/`，不动上游原仓库 |
| 2026-12-17 09:15 | 选定形态：1 个 `agency-roster` 技能 + 18 部门索引 + 283 角色 references | 不用上游原生的 283 个 SKILL.md：避免 283 条 description 常驻 catalog；见 `docs/UPSTREAM.md` 对照表 |
| 2026-12-17 09:17 | build.mjs 从上游 dca2ec4 生成：283 agents / 18 divisions / 17 strategy 文件 | `node scripts/build.mjs --upstream work/tmp/agency-agents` 输出：`build: OK divisions=18 agents=283 strategyFiles=17` |
| 2026-12-17 09:20 | 门禁脚本分三组：内容 / layout / selfcheck | `verify --layout` PASS 6；`verify --selfcheck` PASS 12，再加 2 脚本后 PASS 18 |
| 2026-12-17 09:22 | sync-upstream 的 check-only 未克隆分支改用 `git ls-remote` | GitHub Actions 无 `.upstream` 时也能比较，不必先 clone 4 MB |

## 决策记录

- **D1：为什么不做插件。** 内容是纯 prompt 文档，无工具/UI/服务；DSH 插件虽能注册技能（本机 dsh-infinite-gen-5 的 workflow.js 先例），但只是把 SKILL.md 包一层，多了 npm/构建/版本维护面。
- **D2：为什么聚合 1 个技能而不是 18 个部门技能。** catalog 只增 1 条 description（~200 字符）；18 条部门技能会让 catalog 多 18 条且部门边界对模型是噪声。用户点名角色时先读索引即可。
- **D3：为什么 references 不叫 SKILL.md。** DSH 只发现 `<name>/SKILL.md`；嵌套 SKILL.md 会被忽略或增加不可控技能。verify 的 layout 门禁断言全仓库只有 1 个 SKILL.md。
