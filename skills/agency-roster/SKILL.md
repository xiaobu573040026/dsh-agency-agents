---
name: agency-roster
description: "Agency Agents DSH 角色库：283 个专业角色、18 个部门（工程、安全、设计、营销、产品、测试、游戏等）。当任务需要某领域专家视角、用户点名角色（如 frontend-developer）、要求以专家角色工作，或需要角色清单/工作流时加载。用户没点名角色时按 SKILL.md 的「自动选角」规则自己选；SKILL.md 只是索引，角色正文在 references/agents/<division>/<slug>.md，按需 read。"
---

# Agency Roster — DSH 角色库

> 上游：[msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents)（MIT）· 锁定 commit `dca2ec4dfad654e7e0b355786aa79566ecdeb7d1`。
> 本文件由 `scripts/build.mjs` 生成，不要手工改；更新上游请跑 `npm run sync:upstream`。

## 这是什么

把 Agency Agents 的 283 个专业角色（18 个部门）聚合成 **1 个 DSH 技能**。
角色原文、部门索引、上游 strategy（playbooks / runbooks / coordination）都在 `references/` 下。

## 怎么用

1. 选中角色按下方「自动选角」统一流程定位（先看 `references/routing.md`，没命中再 grep `references/index.md`）；用户点名角色（如 `frontend-developer`）时可直接 grep `references/index.md` 的 slug。
2. 用 `read` 读 `references/agents/<division>/<slug>.md`（相对本技能目录）。一次只读需要的 1–2 个角色，单个文件 1–35 KB。
3. 把该角色文件的内容作为当前工作的角色指令；需要隔离上下文时，把它整段作为 `subagent` 的 `prompt`。
4. 用户也可以用 `/agency-roster` 直接加载本索引。

## 自动选角（用户没点名角色时）

模型自己判断并选角，不需要用户输入 `/agency-roster` 或角色名：

1. 先看 `references/routing.md` 的路由表（常见任务 → 候选 slug）；没命中再在 `references/index.md`（283 行扁平索引）里 `grep` 任务关键词，或按「任务 → 部门」表看部门索引。
2. 从候选中挑 1–2 个摘要与任务最接近的角色；跨领域任务最多选 2 个（如前端 + 安全）。
3. `read` 对应角色文件，把其中的工作方式、检查清单当作当前任务的补充要求。
4. 在回复开头写一行 `（使用 agency-roster：<slug>）`，让用户知道用了哪个角色。

| 任务 | 先看部门 |
|---|---|
| 写/改前端、后端、API、数据库、运维、云 | `engineering` |
| 安全审计、威胁建模、合规、渗透测试 | `security` |
| UI/UX、品牌、视觉、设计系统 | `design` |
| 文案、SEO、增长、内容、社媒 | `marketing` |
| 测试用例、QA、无障碍、证据收集 | `testing` |
| 产品需求、用户研究、优先级 | `product` |
| 项目计划、会议、Jira、实验跟踪 | `project-management` |
| 财务、记账、FP&A | `finance` |
| 销售、客户、续约 | `sales` |
| 游戏、Unity/Unreal/Godot/Roblox | `game-development` |
| 数据分析、研究、学术 | `academic` / `research` |
| 地理、地图、GIS、空间数据 | `gis` |
| 医疗、临床证据、健康系统 | `healthcare` |
| 付费广告、投放、SEM、程序化 | `paid-media` |
| 空间计算、visionOS、XR、终端渲染 | `spatial-computing` |
| 数据报表、执行摘要、客服支持、合规检查 | `support` |
| 不确定 | 先看 `specialized` |

不选角：纯闲聊、单步事实问答、用户明确说不需要角色。

## 多角色协作

任务跨部门时最多选 2 个角色（如 `backend-architect` + `security-architect`）：

1. 先读主角色（任务主目标所属部门）。
2. 再读副角色（约束/审查方，如安全、测试、文档）。
3. 回复开头一行标注：`（使用 agency-roster：<主 slug> + <副 slug>）`。
4. 需要隔离上下文或并行时，把角色文件整段作为 `subagent` 的 `prompt`。
5. 交接模板见 `references/strategy/coordination/handoff-templates.md`，完整流水线见 `references/strategy/playbooks/`。

注意：`references/strategy/` 中出现的 `engineering/xxx.md` 这类路径是上游原始路径；对应文件在 `references/agents/<division>/<slug>.md`（slug 以这里的索引为准）。

## 部门索引（18）

| 部门 | division | 角色数 | 索引文件 |
|---|---|---|---|
| Academic | `academic` | 6 | [references/divisions/academic.md](references/divisions/academic.md) |
| Design | `design` | 10 | [references/divisions/design.md](references/divisions/design.md) |
| Engineering | `engineering` | 66 | [references/divisions/engineering.md](references/divisions/engineering.md) |
| Finance | `finance` | 5 | [references/divisions/finance.md](references/divisions/finance.md) |
| Game Development | `game-development` | 21 | [references/divisions/game-development.md](references/divisions/game-development.md) |
| GIS | `gis` | 13 | [references/divisions/gis.md](references/divisions/gis.md) |
| Healthcare | `healthcare` | 3 | [references/divisions/healthcare.md](references/divisions/healthcare.md) |
| Marketing | `marketing` | 37 | [references/divisions/marketing.md](references/divisions/marketing.md) |
| Paid Media | `paid-media` | 7 | [references/divisions/paid-media.md](references/divisions/paid-media.md) |
| Product | `product` | 6 | [references/divisions/product.md](references/divisions/product.md) |
| Project Management | `project-management` | 7 | [references/divisions/project-management.md](references/divisions/project-management.md) |
| Research | `research` | 1 | [references/divisions/research.md](references/divisions/research.md) |
| Sales | `sales` | 9 | [references/divisions/sales.md](references/divisions/sales.md) |
| Security | `security` | 12 | [references/divisions/security.md](references/divisions/security.md) |
| Spatial Computing | `spatial-computing` | 6 | [references/divisions/spatial-computing.md](references/divisions/spatial-computing.md) |
| Specialized | `specialized` | 59 | [references/divisions/specialized.md](references/divisions/specialized.md) |
| Support | `support` | 6 | [references/divisions/support.md](references/divisions/support.md) |
| Testing | `testing` | 9 | [references/divisions/testing.md](references/divisions/testing.md) |

## 其它参考

- `references/routing.md` — 常见任务 → 候选角色路由表（起点，`scripts/routing.json` 生成）
- `references/index.md` — **扁平索引**（283 行：slug / 角色 / 部门 / 摘要 / 文件），适合 `grep` 关键词一次定位
- `references/divisions/<division>.md` — 部门内所有角色（slug、名字、摘要、相对路径）
- `references/agents/<division>/<slug>.md` — 角色原文（上游原样，未改写）
- `references/strategy/` — 上游 strategy/（阶段 playbook、runbook、协作模板等，17 个文件）
- `references/upstream-divisions.json` — 上游 divisions.json 原样副本
- 仓库根 `upstream.lock.json` — 上游 commit、角色清单、内容 sha256

## 来源与许可

内容来自 [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents)（MIT，Copyright (c) 2025 AgentLand Contributors）。
适配层（本文件、生成脚本、DSH 布局）同为 MIT。完整声明见仓库 `LICENSE` 与 `NOTICE.md`。
