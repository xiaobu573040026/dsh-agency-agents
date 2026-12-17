# NOTICE

本仓库是 **msitarzewski/agency-agents** 的 DSH（DeepSeekRuntime）专用适配版。

## 上游

- 仓库：https://github.com/msitarzewski/agency-agents
- 许可证：MIT License
- 版权：Copyright (c) 2025 AgentLand Contributors
- 本版锁定的上游提交见 `upstream.lock.json`（字段 `upstream.commit`）

## 本仓库的修改

1. 把上游 283 个 agent Markdown 原文复制到 `skills/agency-roster/references/agents/<division>/<slug>.md`，**未改写其内容**。
2. 新增 `skills/agency-roster/SKILL.md` 一个 DSH 技能入口，与 `references/divisions/*.md` 18 个部门索引（聚合，避免 283 条技能 description 常驻上下文）。
3. 复制上游 `strategy/` 到 `skills/agency-roster/references/strategy/`，作为可选的工作流参考。
4. 新增 `scripts/`（生成 `build`、兼容检查 `check-dsh`、安装 `install`、上游同步 `sync-upstream`、发布 `release`，以及 10 套回归测试 `test-*.mjs`）、`docs/`、README、ABOUT、CHANGELOG。

## 声明

- 本仓库与上游作者没有隶属或背书关系。
- 上游内容的完整版权与许可声明保留在上游仓库与本仓库 `LICENSE` 中。
- 上游内容按原文收录、**未做质量审校**；角色描述只是提示词素材，不代表本仓库对其内容的背书。
