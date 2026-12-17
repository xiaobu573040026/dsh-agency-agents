# 🧩 dsh-agency-agents · Agency Agents 的 DSH 技能包

[![ci](https://github.com/xiaobu573040026/dsh-agency-agents/actions/workflows/ci.yml/badge.svg)](https://github.com/xiaobu573040026/dsh-agency-agents/actions/workflows/ci.yml)
[![version](https://img.shields.io/badge/version-0.25.1-blue)](CHANGELOG.md)
[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![node](https://img.shields.io/badge/node-%3E%3D18-339933)](package.json)
[![tests](https://img.shields.io/badge/checks-153-brightgreen)](docs/VERIFICATION.md)
[![skills](https://img.shields.io/badge/skills-1-orange)](skills/agency-roster/SKILL.md)

> 🎯 把 [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents) 的 283 个角色聚合成 **1 个 DSH 技能**，按需读取角色原文。
> 📦 1 个 `agency-roster` 技能 + 18 个部门索引 + 283 个角色 references + 17 个 strategy 文件；由 `scripts/build.mjs` 从上游生成，可重复同步。
> 🔗 安装：`node scripts/install.mjs --scope user`；使用：`/agency-roster` 或直接说角色名（如 `frontend-developer`）。

## 📏 实测客户端版本

| 🧪 客户端 | 📏 版本 | ✅ 实测程度 |
|---|---|---|
| DeepSeekRuntime（Windows 11） | 0.3.0-rc.3 | ✅ 安装脚本写入 `~/.dsh/skills/agency-roster/`；`SKILL.md` frontmatter 通过 `verify --layout`；会话 catalog 加载见下方缺口表 |
| 上游 agency-agents | commit `dca2ec4`（2026-12-03） | ✅ 283 个角色、18 个部门、17 个 strategy 文件逐文件 sha256 锁定 |

`engines.node >= 18` 是**允许范围**，不是实测范围；实测用 Node 24.16.0。

## 📖 这是什么

上游 Agency Agents 是 283 个专业角色的人设 prompt 集合（工程、安全、设计、营销、产品、测试、游戏等 18 个部门）。
上游自带的 `--tool dsh` 会为每个角色生成一个 DSH 技能——283 条 description 常驻会话 catalog，实测合计 63,437 字符（约 1.6 万 token/轮 [推断]）。

本仓库做的是**聚合**：catalog 里只有 1 条 `agency-roster`，角色正文放 `references/agents/<division>/<slug>.md`，用到才 `read`。

## ⚡ 30 秒看懂

```text
skills/agency-roster/
├── SKILL.md                      # 唯一技能入口（索引）
└── references/
    ├── divisions/<division>.md   # 18 个部门索引：slug + 名字 + 摘要 + 链接
    ├── agents/<division>/<slug>.md  # 283 个角色原文（上游原样）
    ├── strategy/                 # 17 个上游 playbook/runbook/协作模板
    └── upstream-divisions.json
```

## 🧰 能力面

| 能力 | 入口 | 状态 |
|---|---|---|
| 角色库（283 个角色，18 个部门） | `skills/agency-roster/` | ✅ |
| 部门索引 | `references/divisions/*.md` | ✅ 18 个 |
| 上游 strategy 参考 | `references/strategy/` | ✅ 17 个文件 |
| 上游同步 | `npm run sync:upstream` | ✅ 幂等（commit 相同则跳过 build） |
| 定时上游检查 | `.github/workflows/upstream-watch.yml` | ✅ 每周一，发现更新开 issue |
| 安装 / 卸载 | `scripts/install.mjs` | ✅ 用户级 / 项目级，备份旧版 |
| 发布 | `scripts/release.mjs` | ✅ tag + release + 附件，幂等 |

## 🛡 风险与可观测性

- **内容来源**：全部角色正文来自上游，未做质量审校；角色描述是提示词素材，不代表本仓库背书。
- **注入面**：加载某个角色 = 把 1–35 KB 外部文本放进上下文；只读需要的角色。
- **无依赖**：`package.json` 无 dependencies、无安装脚本；`npm run selfcheck` 断言脚本只 import `node:` 或相对路径。
- **可回退**：旧版安装自动备份到 `~/.dsh/.agency-agents-backups/<时间戳>/`；卸载 `node scripts/install.mjs --uninstall`。

## 🖥 使用

```text
/agency-roster                      # 加载技能索引
用 agency-roster 里的 frontend-developer 审查这个组件
```

模型会先读部门索引，再 `read` 对应角色文件；需要隔离上下文时，把角色文件整段作为 `subagent` 的 prompt。

**自动选角**：用户没点名角色时，`SKILL.md` 的「自动选角」规则会让模型先看 `references/routing.md`（37 条常见任务 → 候选 slug 路由表），没命中再 `grep` `references/index.md`（283 行扁平索引：slug / 角色 / 部门 / 摘要 / 文件），然后 `read` 对应角色文件，并在回复开头标注 `（使用 agency-roster：<slug>）`。已实测：不点名角色的新会话里，模型自动加载 `agency-roster` → 读路由表 → 选 `technical-writer`（见 `docs/VERIFICATION.md` 4l）。

**多角色协作**：跨部门任务最多选 2 个角色（主角色 + 副角色）；需要隔离时把角色文件整段作为 `subagent` 的 prompt。已实测：安全审计 + API 文档任务选了 `application-security-engineer` + `technical-writer` 并各读对应文件（见 `docs/VERIFICATION.md` 4m）。

## 📥 安装

```bash
git clone https://github.com/xiaobu573040026/dsh-agency-agents.git
cd dsh-agency-agents
node scripts/install.mjs --scope user        # -> ~/.dsh/skills/agency-roster/
node scripts/install.mjs --scope user --dry-run   # 只看计划
node scripts/install.mjs --scope project     # -> <cwd>/.dsh/skills/agency-roster/
```

`DSH_HOME` 环境变量可改用户级技能根目录；`DSH_SKILLS_DIR` 直接指定技能目录（优先于 scope 默认，与上游 install.sh 约定一致）；`--dest <dir>` 最优先。安装是幂等的（目录哈希相同则跳过）。

## ⚙️ 配置

| 变量 / 参数 | 作用 | 默认 |
|---|---|---|
| `DSH_HOME` | 用户级 DSH 根目录 | `~/.dsh` |
| `DSH_SKILLS_DIR` | 直接指定技能目录（优先于 scope 默认） | — |
| `AGENCY_UPSTREAM` | 上游克隆位置 | `.upstream/agency-agents` |
| `--dest <dir>` | 直接指定技能目录 | — |
| `--scope user\|project` | 用户级 / 项目级 | `user` |

## 🛠 开发

```bash
npm run build            # 从 .upstream/agency-agents 重新生成 skills/ 与 upstream.lock.json
npm run check            # 供应链自检（自动覆盖 scripts/ 下全部 .mjs：语法 + 无依赖 + 无生命周期 + 无网络安装）
npm test                 # 内容 + 布局 + 供应链门禁
npm run check:layout     # 只跑 DSH 布局门禁
npm run selfcheck        # 只跑供应链门禁
npm run sync:upstream    # clone/fetch 上游 -> 重建
npm run check:dsh        # 兼容检查：dsh --version + 已安装技能布局（新 DSH 版本退出码 2）
npm run test:install     # install.mjs 行为回归（临时目录，29 项，含全目录哈希对拍 + 隔离 home → check-dsh 链式）
npm run test:check-dsh   # check-dsh 行为回归（4 个技能根优先级 / 退出码 / 篡改检测，16 项）
npm run test:sync        # 上游同步机制回归（无变化 exit 0 / 有更新 exit 2 / 远端不可达 exit 1，5 项）
npm run test:build       # build 幂等 + lock 中 283 个 sha256 与生成文件一致性（8 项，CI 自动浅克隆上游）
npm run test:releases    # 交付模板 v2 一致性：tag 集合 == CHANGELOG 版本，每版四要素齐全（9 项 / 全部版本）
npm run test:archive     # 发布归档字节与 lock sha256 一致性（4 项，防 autocrlf 致 CRLF 失配）
npm run test:build-fail  # build 失败路径：坏上游必须被拒绝且不产出半截 skill（13 项）
npm run test:docs        # 文档可信度门禁：数字/链接/npm 命令/workflow 引用（11 项）
```

更新上游后按 `docs/RELEASE.md` 的 12 步发版。

## 🧪 测试现状

| 门禁 | 命令 | 结果 |
|---|---|---|
| 语法 | `npm run check` | ✅ 6 个脚本 |
| 内容 + 布局 + 供应链 | `npm test` | ✅ 153 项检查（283 个 sha256、18 个部门索引、扁平索引、路由表、5 项选角规则、链接可解析、无本机路径；`--layout` 6 项、`--selfcheck` 45 项） |
| 布局（单跑） | `npm run check:layout` | ✅ 6 项（唯一 SKILL.md、kebab-case、链接不越界） |
| 供应链（单跑） | `npm run selfcheck` | ✅ 45 项（0 依赖、无安装脚本、仅 node: import、全部脚本语法） |
| DSH 兼容 | `npm run check:dsh` | ✅ 12 项 · DSH 0.3.0-rc.3（版本、4 个技能根扫描/生效根、布局、18 索引、283 角色、与 lock 一致、**已安装与仓库源逐字节一致**）；`npm run test:check-dsh` 16 项行为回归（含篡改检测） |
| 安装行为 | `npm run test:install` | ✅ 29 项（dry-run、首次安装、全目录哈希对拍、幂等、改动备份、卸载、project scope、DSH_HOME、DSH_SKILLS_DIR、隔离 home → check-dsh 链式） |

完整输出见 `docs/VERIFICATION.md`。

## ⚠️ 诚实缺口

| 缺口 | 程度 | 说明 |
|---|---|---|
| 技能热加载 | ✅ 已实测 | 安装后本会话 catalog 立即出现 `agency-roster`，`skill` 工具加载成功（provider=filesystem，18 索引 / 283 角色文件）。 |
| 全新会话端到端 | ✅ 已实测 | `dsh --profile headless` 新会话：模型自动加载 `agency-roster` → grep 部门索引 → read 角色文件 → 正确输出（见 `docs/VERIFICATION.md` 4b）。用户手输 `/agency-roster` 同一入口，未单独逐字验证。 |
| Linux | ✅ 已实测 | WSL2 Ubuntu + Node 24.16.0：verify 107（v0.2.0）、layout 6、install / uninstall、build 全通过；CI `ubuntu-latest` 每次 push 跑 check/test/test:install。 |
| 项目级安装优先级 | ✅ 已实测 | 临时项目 `--scope project` 安装后 headless 新会话加载到 `<项目>/.dsh/skills/agency-roster`（rank 100 覆盖用户级 rank 400，见 VERIFICATION 4h） |
| 角色内容质量 | ⚠️ 未审校 | 283 个角色原文照搬上游，个别内容有拼装痕迹（如 frontend-developer 混入 Editor Integration 段落），当参考可以，当权威不行。 |
| 无 UI / 无插件 | ✅ 有意 | 本仓库是纯技能包，不做插件；做浏览/安装 UI 是另一个项目。 |
| macOS | ✅ 脚本层已实测 | CI `macos-latest` runner（macOS 26 arm64 / Darwin / Node 20.20.2）：check 24 + test 125 + test:install 25 全 PASS，job success（见 `docs/VERIFICATION.md` 4n）。桌面客户端交互未实测。 |
| 自动选角反向测试 | ✅ 已实测 | headless：纯闲聊 → `ROLE=NONE \| SKILL=NONE`（不选角）；`orgscript` 冷门需求 → `routing.md` 未命中 → `grep index.md` → 读 `orgscript-engineer.md`（路由回退）——见 `docs/VERIFICATION.md` 4as。 |

## 📄 许可

MIT。上游内容 Copyright (c) 2025 AgentLand Contributors；DSH 适配层（脚本、布局、文档）Copyright (c) 2026 xiaobu573040026。完整声明见 [LICENSE](LICENSE) 与 [NOTICE.md](NOTICE.md)。

## 📅 版本与变更

当前 **v0.25.1**（2026-12-17）。见 [CHANGELOG.md](CHANGELOG.md)；设计取舍见 [docs/DESIGN.md](docs/DESIGN.md)，上游同步见 [docs/UPSTREAM.md](docs/UPSTREAM.md)。
