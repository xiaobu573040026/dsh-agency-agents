# 设计：为什么是 1 个技能

## 上游原生 DSH 输出

`scripts/convert.sh --tool dsh`（上游 186-210 行）为每个 agent 写一个 `~/.dsh/skills/agency-<slug>/SKILL.md`，frontmatter 只有 `name` + `description`，正文是人设。共 283 个技能。

## 问题

DSH 的每个技能 description 常驻会话 catalog（本机 pstack 适配文档实测记录；本会话 system prompt 的技能列表同样是 name+description 形态）。

| 指标 | 数值 | 出处 |
|---|---|---|
| 283 条 description 字符总量 | 63,437 | 上游抓取后统计（本仓 build 前测量命令见 `docs/VERIFICATION.md`） |
| 平均 / 最长 | 222 / 610 | 同上 |
| 按英文 4 字符/token 估算 | 约 16k token / 轮 | [推断] |
| 角色正文总量 | 4.17 MB | 283 个 md 合计 |

## 本仓库的折中

- 1 条 catalog（`agency-roster`，description 约 200 字符）；正文只在 `skill` 载入时进上下文。
- 18 个 `references/divisions/*.md` 是「搜索索引」；角色正文在 `references/agents/<division>/<slug>.md`，由模型按需 `read`。
- 每个角色是独立文件、原样保留上游 Markdown：方便追溯，也方便换一个技能框架重用。

## 与别的方案对比

| 方案 | catalog 增量 | 角色加载 | 维护成本 | 结论 |
|---|---|---|---|---|
| 上游 `--tool dsh`（283 技能） | 283 条描述 | `/agency-<slug>` | 低（但 catalog 重） | ❌ 不采用 |
| 18 个部门技能 | 18 条 | 部门技能里含成员 | 中 | 备选 |
| **1 个索引技能 + references** | **1 条** | 读索引 → read 角色 | 中 | ✅ 采用 |
| DSH 插件注册 283 个技能 | 283 条 | 插件管理 | 高（JS 包、版本、安装） | ❌ 不合适 |
| 1 个大 SKILL.md 塞 4.17 MB | 1 条 | 加载即进 4 MB | 低 | ❌ 爆上下文 |

## 取舍

- 代价：模型需要 2 步（读索引 → 读角色），比 `/agency-frontend-developer` 直接调用多一次读。
- 收获：无论上游多少角色，catalog 只有 1 条。
