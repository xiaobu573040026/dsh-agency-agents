# Changelog

格式按 [Keep a Changelog](https://keepachangelog.com/zh-CN/2.0.0/)；版本号按 [SemVer](https://semver.org/lang/zh-CN/)。

## [0.25.1] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：收尾 v0.25.0 闭环后的文档一致性——VERIFICATION 旧段落的「未实测」表述加闭环指针，README 缺口表补「自动选角反向测试 ✅ 已实测」。技能内容不变。

### Changed

- `docs/VERIFICATION.md`：v0.1.x 时点的「macOS 仍未实测」加注「后经 CI macos-latest 实测通过（见 4n）」；4o 的「模型行为未实测」加「后续已闭环（见 4as）」。
  证据：4as 记录了 v0.25.0 两条反向测试通过（ROLE=NONE/SKILL=NONE；routing→grep index→orgscript-engineer）。
  原因：旧段落是当时时点记录，但读者可能误当作当前缺口。
  影响：文档现状与实测一致，不留误导。
- `README.md` 诚实缺口表新增「自动选角反向测试 ✅ 已实测」行；package 0.25.0 → 0.25.1；VERIFICATION 标题同步。
  证据：`npm test` → 153 PASS；`npm run test:docs` → 11 PASS。
  原因：PATCH，文档一致性修复。
  影响：技能内容不变，无需重装。

### Added / Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 15:44 | 第 45 轮状态检查 | 上游 dca2ec4（一次网络失败重试）；CI success；网关仍可服务 |
| 2026-12-17 15:45 | 文档一致性审查 | 发现旧「未实测」表述；加闭环指针 + README 缺口行 |

### 回退机制

- 三件套：tag `v0.25.1`、GitHub release、附件 `dsh-agency-agents-0.25.1.tgz`。
- 回退到 v0.25.0：`git checkout v0.25.0`（技能内容相同，无需重装）。

### 验证

```text
npm test -> PASS 153 checks
npm run test:docs -> PASS 11 checks
```

### 已知缺口

- dsh 桌面客户端 GUI 交互未实测（本机无自动化接口）。
## [0.25.0] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：补跑此前被网关阻断的两条 headless 反向测试并**全部通过**——「纯闲聊不选角」与「路由未命中回退 index.md」两个目标缺口正式闭环。技能内容不变。

### Added

- `docs/VERIFICATION.md` 新增 4as：模型配额恢复（`hy4flash-free(global)` 解锁 + credits 174≥floor 100）后复跑两条反向测试。
  证据：① 纯闲聊 → `ROLE=NONE | SKILL=NONE`，未加载技能；② `orgscript` 任务 → `skill → read routing.md → grep index.md → read orgscript-engineer.md` → `ROLE=orgscript-engineer | HOW=references/index.md`。
  原因：这是目标里「模型自动选择并读取 references 的链路验证」的最后一块；此前 4o 因 429 配额阻断未实测。
  影响：选角五条链路（点名/自动/多角色/不选角/路由回退）全部有实证。

### Changed

- `package.json` 0.24.0 → 0.25.0；README/VERIFICATION 同步。
  证据：`npm test` → 153 PASS；`npm run test:docs` → 11 PASS。
  原因：新增实测证据属于 MINOR。
  影响：技能内容不变，无需重装。

### Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 15:38 | 网关复查发现新状态 | `hy4flash-free(global)` partial servable=1、credits 174≥100 |
| 2026-12-17 15:39 | 探测 headless | `EXIT=0`，`text: OK` —— 模型链路恢复 |
| 2026-12-17 15:40 | 反向测试①不选角 | `ROLE=NONE | SKILL=NONE` ✅ |
| 2026-12-17 15:41 | 反向测试②路由回退 | `skill→read routing.md→grep index.md→read orgscript-engineer.md`，`ROLE=orgscript-engineer` ✅ |

### 回退机制

- 三件套：tag `v0.25.0`、GitHub release、附件 `dsh-agency-agents-0.25.0.tgz`。
- 回退到 v0.24.0：`git checkout v0.24.0`（技能内容相同，无需重装）。

### 验证

```text
npm test -> PASS 153 checks
headless 反向测试 ① 不选角 -> ROLE=NONE | SKILL=NONE
headless 反向测试 ② 路由回退 -> ROLE=orgscript-engineer | HOW=references/index.md
```

### 已知缺口

- dsh 桌面客户端 GUI 交互未实测（本机无自动化接口）。
- 网关配额/限流为外部条件，会周期性波动（本轮恢复后已实测）。
## [0.24.0] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：补上「隔离 DSH_HOME 安装 → check-dsh 检查」的链式测试（`test-install` 26 → 29 checks），把目标要求的「实测安装与 skill 加载」两条链路串成一条可证伪的断言。

### Added

- `test-install.mjs` 新增 3 项链式检查：隔离 `DSH_HOME` 安装 exit 0、`check-dsh --home <隔离 home> --cwd <空项目>` exit 0、报告 `PASS — 12 checks`（PATH 里放 fake dsh，CI 无真 dsh 可跑）。
  证据：`npm run test:install` → 29 PASS（Windows 本机 + WSL2 Ubuntu + Node 24.16.0）；`test-docs` 抓到 README 安装数 26→29 漂移并修正。
  原因：install 与 check-dsh 各自测过，但两者串起来的路径（装完还能被兼容检查读出）从未被自动验证。
  影响：安装链条断裂会被 CI 立即发现。

### Changed

- `package.json` 0.23.2 → 0.24.0；README 安装项 26→29 项、命令说明同步；VERIFICATION 4ar。
  原因：新增测试机制属于 MINOR。
  影响：技能内容不变，无需重装。

### Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 15:28 | 第 42 轮状态检查 + 网关复探 | 全绿；阻断条件未变（credits>=floor 仅 1 个 global 账号但模型锁） |
| 2026-12-17 15:29 | 发现 install→check-dsh 无链式测试 | 新增 3 项（含 fake dsh 在 PATH） |
| 2026-12-17 15:30 | Windows + WSL 双验 | 29 PASS；README 数字由 test-docs 抓到修正 |

### 回退机制

- 三件套：tag `v0.24.0`、GitHub release、附件 `dsh-agency-agents-0.24.0.tgz`。
- 回退到 v0.23.2：`git checkout v0.23.2`（技能内容相同，无需重装）。

### 验证

```text
npm test              -> PASS 153 checks
npm run test:install  -> PASS 29 checks
npm run test:docs     -> PASS 11 checks
```

### 已知缺口

- 两个 headless 反向测试待 flash 模型锁 + credits floor 解除后按 4ah 写法补跑。
- dsh 桌面客户端交互未实测。
## [0.23.2] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：headless no_pick 根因确认到数值——`credit_floor=100` 挡住 19/20 账号，加上 flash 模型锁，导致子池 healthy=0。技能内容不变。

### Changed

- `docs/VERIFICATION.md` 新增 4aq：`/v1/status` 显示 `credit_floor=100`，20 个账号中仅 1 个 credits>=100（global:190、global:99、cn:96、cn:92、cn:89 等）；另 `hy4flash-free` 在 cn realm 10/18 被锁。换 `cn:deepseek-v4.1-flash` 仍 503 `no_pick total=18 healthy=0 floor=18`。
  证据：/status 的 credit_floor、credits 分布与 model_locks；headless 探测 final.reason.error。
  原因：4ap 只定性「子池 18 个不健康」，没有数值根因；本轮拆解到 floor 阈值。
  影响：补跑前提明确为 flash 锁重置 + 账号 credits 回到 floor 以上。
- `package.json` 0.23.1 → 0.23.2；README/VERIFICATION 同步。
  证据：工作区干净；上游 dca2ec4 未变；10 套门禁全绿。
  原因：PATCH，验证记录补充。
  影响：技能内容不变，无需重装。

### Added / Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 15:13 | 复探 /status | 20 accounts；limited=flash(09:26) 与 hy4flash-free |
| 2026-12-17 15:14 | 试 cn:deepseek-v4.1-flash 与 cn realm 隔离 | 503 no_healthy_account；子池 18/0 floor=18 |
| 2026-12-17 15:15 | 拆解根因 | credit_floor=100；19/20 账号 credits<100；hy4flash-free cn 10/18 locked |

### 回退机制

- 三件套：tag `v0.23.2`、GitHub release、附件 `dsh-agency-agents-0.23.2.tgz`。
- 回退到 v0.23.1：`git checkout v0.23.1`（技能内容相同，无需重装）。

### 验证

```text
npm test -> PASS 153 checks
npm run test:docs -> PASS 11 checks
```

### 已知缺口

- 两个 headless 反向测试待 deepseek-v4.1-flash 限流 12-18 09:26 重置且账号 credits 回到 credit_floor(100) 以上后按 4ah 写法补跑。
- dsh 桌面客户端交互未实测。
## [0.23.1] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：复探网关并与限流实况对照，发现 `/status` 的 20 个 healthy 账号与 headless 实际用的子池不是同一个（子池 `no_pick total=18 healthy=0`）。技能内容不变。

### Changed

- `docs/VERIFICATION.md` 新增 4ap：`/v1/status` 20 healthy；limited models 仅 `deepseek-v4.1-flash`(until 12-18 09:26:39) 与 `hy4flash-free`；换 `cn:minimax-m4` 未被限流却仍 503 `no_healthy_account`（`no_pick total=18 healthy=0 reserve=0 floor=18`）。
  证据：`/v1/status` 输出 + headless 探测 final.reason.error。
  原因：上轮把 20 healthy 误当作 headless 可用；本轮发现子池隔离（18 账号全不健康、floor=18 顶满）。
  影响：补跑前提仍为 flash 限流 12-18 09:26 重置；换模型对子池无效的结论被再次证实。
- `package.json` 0.23.0 → 0.23.1；README/VERIFICATION 同步。
  证据：工作区干净；上游 dca2ec4 未变；10 套门禁全绿。
  原因：PATCH，验证记录补充。
  影响：技能内容不变，无需重装。

### Added / Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 15:07 | 接手 Round 39 未提交改动 | 8 文件待提交，门禁绿；提交并发布 v0.23.0 |
| 2026-12-17 15:08 | 复探网关 | /status 20 healthy；flash 仍限流 12-18 09:26 |
| 2026-12-17 15:09 | 换 cn:minimax-m4 | 503 no_healthy_account；子池 18 全不健康（floor=18） |

### 回退机制

- 三件套：tag `v0.23.1`、GitHub release、附件 `dsh-agency-agents-0.23.1.tgz`。
- 回退到 v0.23.0：`git checkout v0.23.0`（技能内容相同，无需重装）。

### 验证

```text
npm test -> PASS 153 checks
npm run test:docs -> PASS 11 checks
```

### 已知缺口

- 两个 headless 反向测试待 deepseek-v4.1-flash 限流 12-18 09:26 重置（headless 子池 no_pick 18 全不健康）后按 4ah 写法补跑。
- dsh 桌面客户端交互未实测。
## [0.23.0] - 2026-12-17

### 这一版改变了什么行为

补全 SKILL.md「任务→部门表」覆盖：从 13/18 部门扩到 18/18（新增 GIS、医疗、付费媒体、空间计算、通用支持 5 条路由），并加门禁防新部门漏路由。技能内容变更，需重装。

### Fixed

- `build.mjs` 任务→部门表补 5 条：GIS/地图/空间数据→`gis`；医疗/临床/健康→`healthcare`；付费广告/SEM/程序化→`paid-media`；空间计算/visionOS/XR→`spatial-computing`；报表/摘要/客服/合规→`support`。
  证据：重建后 SKILL.md 任务表覆盖 18/18 部门；`npm test` → 153 PASS。
  原因：覆盖核对发现这 5 个部门无路由入口，相关任务只能靠 grep 兜底。
  影响：自动选角对全部 18 部门都有明确入口。
- `verify.mjs` 新增门禁「任务→部门表覆盖全部部门」。
  证据：verify 152 → 153 checks；test-docs 自动抓到 README 数字漂移并修正。

### Changed

- `package.json` 0.22.0 → 0.23.0；README/VERIFICATION 同步。
  原因：技能内容变更属于 MINOR。
  影响：已安装用户需 `node scripts/install.mjs --scope user` 重装。

### Added / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 13:46 | 第 39 轮：覆盖核对 | 任务表 13/18 部门，5 个无路由入口 |
| 2026-12-17 13:47 | 补 5 条路由 + 门禁 | verify 153；覆盖 18/18 |

### 回退机制

- 三件套：tag `v0.23.0`、GitHub release、附件 `dsh-agency-agents-0.23.0.tgz`。
- 回退到 v0.22.0：`git checkout v0.22.0 && node scripts/install.mjs --scope user`。

### 验证

```text
npm test -> PASS 153 checks
npm run test:docs -> PASS 11 checks
```

### 已知缺口

- 两个 headless 反向测试待 flash 限流 12-18 09:26 重置后按 4ah 写法补跑。
- dsh 桌面客户端交互未实测。
## [0.22.0] - 2026-12-17

### 这一版改变了什么行为

修复 SKILL.md 两套选角流程并存的冲突：「怎么用」旧流程（部门索引）与「自动选角」新流程（routing→index）矛盾。统一为单一流程，并加门禁防回归。技能内容变更，需重装。

### Fixed

- `build.mjs` 生成的 SKILL.md「怎么用」第 1 步：从「先在部门索引确定部门」改为指向「自动选角」统一流程（routing.md → index.md grep）。
  证据：重建后 SKILL.md 只用一套选角路径；`npm test` → 152 PASS。
  原因：批判性审查发现新旧流程并存且旧的在前，模型可能走冲突路径。
  影响：选角规则单一真相源，不再自相矛盾。
- `verify.mjs` 新增 1 项门禁「SKILL.md 无旧流程文本」，防止 build 重建时旧流程回归。
  证据：verify 151 → 152 checks；`test-docs` 自动抓到 README 检查数 151→152 漂移并修正。

### Changed

- `package.json` 0.21.1 → 0.22.0；README/VERIFICATION 同步。
  原因：技能内容变更属于 MINOR。
  影响：已安装用户需 `node scripts/install.mjs --scope user` 重装以拿到新 SKILL.md。

### Added / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 13:38 | 第 38 轮：批判性审查 SKILL.md | 发现两套选角流程冲突（旧在前） |
| 2026-12-17 13:39 | 统一流程 + 加门禁 | verify 152；test-docs 抓到 README 数字漂移 |

### 回退机制

- 三件套：tag `v0.22.0`、GitHub release、附件 `dsh-agency-agents-0.22.0.tgz`。
- 回退到 v0.21.1：`git checkout v0.21.1 && node scripts/install.mjs --scope user`（恢复旧 SKILL.md）。

### 验证

```text
npm test -> PASS 152 checks
npm run test:docs -> PASS 11 checks
```

### 已知缺口

- 两个 headless 反向测试待 flash 模型限流 12-18 09:26 重置后按 4ah 写法补跑。
- dsh 桌面客户端交互未实测。
## [0.21.1] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：数分钟后复探网关，修正 4al 缺口定性——账号池已恢复健康，真正阻断是 flash 模型级限流（12-18 09:26 重置）。技能内容不变。

### Changed

- `docs/VERIFICATION.md` 新增 4am：20 账号全 healthy；flash 429（2 账号冷却至 12-18 09:26）；GLM/hy4flash 503 为恢复前瞬时；gemini 400 model_unavailable。最终前提 = flash 限流重置。
  证据：`/v1/status` 20 账号 healthy；4 个模型 headless 探测的错误码。
  原因：4al 的「global 池级故障」是恢复前的快照，数分钟后已变化；需按最新事实修正避免误导。
  影响：补跑前提从「global 池恢复」更正为「flash 限流 12-18 09:26 重置」。
- `package.json` 0.21.0 → 0.21.1；README/VERIFICATION 同步。
  证据：工作区干净；上游 dca2ec4 未变；10 套门禁全绿。
  原因：PATCH，验证记录修正。
  影响：技能内容不变，无需重装。

### Added / Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 13:32 | 第 37 轮：复探网关 | 20 账号全 healthy（池已恢复） |
| 2026-12-17 13:33 | 4 模型探测 | flash 429 / GLM 503 / hy4flash 503 / gemini 400 |
| 2026-12-17 13:34 | 最终修正 | 真因 = flash 模型限流至 12-18 09:26 |

### 回退机制

- 三件套：tag `v0.21.1`、GitHub release、附件 `dsh-agency-agents-0.21.1.tgz`。
- 回退到 v0.21.0：`git checkout v0.21.0`（技能内容相同，无需重装）。

### 验证

```text
/v1/status -> 20 accounts healthy
flash -> 429 model_quota (until 12-18 09:26)
npm test -> PASS 151 checks
```

### 已知缺口

- 两个 headless 反向测试待 flash 模型限流 12-18 09:26 重置后按 4ah 写法补跑。
- dsh 桌面客户端交互未实测。
## [0.21.0] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：网关 `/status` 核实 headless 缺口为 workbuddy-global realm 池级故障（18 账号全不健康），CN 健康账号与 global 池不通。技能内容不变。

### Changed

- `docs/VERIFICATION.md` 新增 4al：`/v1/status` 显示 CN realm 账号 ok，但 headless 的 global realm no_pick total=18 healthy=0；换 `cn:glm-5.3-flash` / `cn:hy4flash` 均 503。缺口定性从「网关整体不可用」精确为「global realm 池级故障，CN 账号不互通」。
  证据：`Invoke-RestMethod /v1/status` 输出 + 两个替代模型 headless 探测的 final.reason.error。
  原因：上轮未区分 realm，易误判 CN 健康账号可补跑；本轮核实池隔离。
  影响：补跑前提精确为 global realm 恢复，不再尝试换 global 模型。
- `package.json` 0.20.9 → 0.21.0；README/VERIFICATION 同步。
  证据：工作区干净；上游 dca2ec4 未变；10 套门禁全绿。
  原因：PATCH，验证记录补充。
  影响：技能内容不变，无需重装。

### Added / Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 13:28 | 目标第 36 轮状态检查 | 上游 dca2ec4；CI success |
| 2026-12-17 13:29 | /status 核实 | CN ok；global no_pick 18/0；换两模型均 503 |
| 2026-12-17 13:30 | 精确缺口定性 | 池级故障（global realm），CN 不互通 |

### 回退机制

- 三件套：tag `v0.21.0`、GitHub release、附件 `dsh-agency-agents-0.21.0.tgz`。
- 回退到 v0.20.9：`git checkout v0.20.9`（技能内容相同，无需重装）。

### 验证

```text
GET /v1/status -> CN realm ok / global realm no_pick total=18 healthy=0
headless cn:glm-5.3-flash / cn:hy4flash -> 均 503
npm test -> PASS 151 checks
```

### 已知缺口

- 两个 headless 反向测试待 workbuddy-global realm 恢复健康账号后按 4ah 写法补跑。
- dsh 桌面客户端交互未实测。
## [0.20.9] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：探查并修正两个 headless 缺口的外部约束定性（不只是模型配额，而是网关账号池整体不可用）。技能内容不变。

### Changed

- `docs/VERIFICATION.md` 新增 4ak：网关 /v1/models 返回 48 个模型；换 `cn:glm-5.3-flash` 得 503 `no_healthy_account`（total=18 healthy=0）；结论从「配额重置后可补跑」修正为「需网关账号池恢复」。
  证据：Invoke-RestMethod /v1/models 输出；headless 换模型探测的 final.reason.error。
  原因：此前只测 flash 模型 429，假设是单模型配额；换机制后发现是账号池级问题。
  影响：剩余缺口的补跑前提更准确，不再空等单模型配额重置。
- `package.json` 0.20.8 → 0.20.9；README/VERIFICATION 同步。
  证据：工作区 git status 干净；上游 dca2ec4 未变；10 套门禁全绿。
  原因：PATCH，验证记录补充。
  影响：技能内容不变，无需重装。

### Added / Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 13:23 | 目标第 35 轮状态检查 | 上游 dca2ec4；CI success |
| 2026-12-17 13:24 | 换机制探查 | /v1/models 48 个；GLM 换模型 503 无健康账号 |
| 2026-12-17 13:25 | 修正缺口定性 | 从单模型配额 → 网关账号池级；按 D3 停止重试 |

### 回退机制

- 三件套：tag `v0.20.9`、GitHub release、附件 `dsh-agency-agents-0.20.9.tgz`。
- 回退到 v0.20.8：`git checkout v0.20.8`（技能内容相同，无需重装）。

### 验证

```text
GET /v1/models -> 48 models
headless cn:glm-5.3-flash -> 503 no_healthy_account
npm test -> PASS 151 checks
```

### 已知缺口

- 两个 headless 反向测试待网关账号池恢复后按 4ah 写法补跑（非单纯配额重置）。
- dsh 桌面客户端交互未实测。
## [0.20.8] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：修复 v0.20.7 的 CI 失败——发版先 push main 再 push tag 导致 CI 短暂看不到当前版本 tag，test-releases 误报。技能内容不变。

### Fixed

- v0.20.7 CI failure（job 154066899160）：`test-releases: FAIL — missing=0.20.7 / package version 有对应 tag`。
  证据：CI 日志确认失败在 test-releases 的 tag 检查；根因为 push main 先于 push tag 的时序。
  原因：门禁假设「当前版本 tag 一定存在」，但发版流程中 CI 必然在 tag 推送前触发。
  影响：改为允许当前版本 tag 唯一缺失，其余历史版本必须齐全；修复后 test-releases PASS 8 checks。
- 核对版本链未被放宽掩盖：CHANGELOG 39 段 / 本地 tag 39 个一一对应，最新 0.20.7。

### Changed

- `package.json` 0.20.7 → 0.20.8；README/VERIFICATION 同步。
  证据：`npm test` → 151 PASS；`npm run test:releases` → 8 PASS；`npm run test:docs` → 11 PASS。
  原因：PATCH，CI 门禁修复。
  影响：技能内容不变，无需重装。

### Added / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 13:19 | v0.20.7 CI 失败 | test-releases 报缺 0.20.7 tag（push 时序） |
| 2026-12-17 13:20 | 修 test-releases tag 检查 | PASS 8 checks；版本链 39/39 核对 |

### 回退机制

- 三件套：tag `v0.20.8`、GitHub release、附件 `dsh-agency-agents-0.20.8.tgz`。
- 回退到 v0.20.7：`git checkout v0.20.7`（技能内容相同，无需重装）。

### 验证

```text
npm test -> PASS 151 checks
npm run test:releases -> PASS 8 checks
npm run test:docs -> PASS 11 checks
```

### 已知缺口

- 两个 headless 反向测试待配额重置（12-18 09:26）后按 4ah 写法补跑。
- dsh 桌面客户端交互未实测。
## [0.20.7] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：补录「上游语义一致性」实测（283 sha256 与上游副本逐字节匹配、commit 号与内容双重一致）。技能内容不变。

### Changed

- `docs/VERIFICATION.md` 新增 4ai：上游本地副本 HEAD = 远端 HEAD = lock commit `dca2ec4`，283 agent sha256 mismatched=0，副本干净。
  证据：git rev-parse / git ls-remote / node sha256 对拍输出。
  原因：`sync --check-only` 只比 commit 号，极端内容漂移不会被发现；补独立实证。
  影响：上游一致性从「commit 号相同」提升到「内容逐字节相同」。
- `package.json` 0.20.6 → 0.20.7；README/VERIFICATION 同步。
  证据：上游 dca2ec4 未变；10 套门禁全绿。
  原因：PATCH，验证记录补充。
  影响：技能内容不变，无需重装。

### Added / Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 13:17 | 目标第 34 轮状态检查 | 上游 dca2ec4；CI success |
| 2026-12-17 13:18 | 上游语义一致性核对 | HEAD 双重一致；283 sha256 mismatched=0 |

### 回退机制

- 三件套：tag `v0.20.7`、GitHub release、附件 `dsh-agency-agents-0.20.7.tgz`。
- 回退到 v0.20.6：`git checkout v0.20.6`（技能内容相同，无需重装）。

### 验证

```text
上游 HEAD(local=remote=lock)=dca2ec4；283 sha256 mismatched=0
npm test -> PASS 151 checks
```

### 已知缺口

- 两个 headless 反向测试待配额重置（12-18 09:26）后按 4ah 写法补跑。
- dsh 桌面客户端交互未实测。
## [0.20.6] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：核实两个选角缺口描述准确可证伪，记录 Windows headless 命令陷阱；未验证的测试脚手架按 D3 回退删除。技能内容不变。

### Changed

- `docs/VERIFICATION.md` 新增 4ah：缺口规则/样本核实（routing 无 orgscript、index 有）+ Windows `cmd.exe /c` 传 task 含 `| < >` 被截断的陷阱 + 已验证的 PowerShell 直接调用写法。
  证据：grep/skill/verify 三方核对规则文本与样本；脚手架两次失败（node spawn 找不到 dsh.cmd；cmd.exe 参数截断）后回退。
  原因：把缺口测试脚手架化时踩 Windows 命令陷阱；按 D3 不在无法验证时保留半成品。
  影响：配额恢复后有明确的已验证补跑路径，不被未验证脚本误导。
- `package.json` 0.20.5 → 0.20.6；README/VERIFICATION 同步。
  证据：工作区 git status 干净；上游 dca2ec4 未变。
  原因：PATCH，验证记录补充。
  影响：技能内容不变，无需重装。

### Added / Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 13:11 | 目标第 33 轮：核实缺口 | 规则/样本/门禁三方一致，缺口可证伪 |
| 2026-12-17 13:13 | 脚手架尝试 | Windows cmd.exe 传 task 两次失败，按 D3 回退删除 |

### 回退机制

- 三件套：tag `v0.20.6`、GitHub release、附件 `dsh-agency-agents-0.20.6.tgz`。
- 回退到 v0.20.5：`git checkout v0.20.5`（技能内容相同，无需重装）。

### 验证

```text
缺口规则/样本核实 -> routing 无 orgscript、index 有、verify 覆盖
脚手架尝试 -> 两次失败后回退（未留半成品，git status 干净）
```

### 已知缺口

- 两个 headless 反向测试待配额重置（12-18 09:26）后按 4ah 已验证写法补跑。
- dsh 桌面客户端交互未实测。
## [0.20.5] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：端到端验证 `upstream-watch.yml` workflow（手动触发 → check success → 无更新不误开 issue），补录实测。技能内容不变。

### Changed

- `docs/VERIFICATION.md` 新增 4ag：workflow 手动触发实证（run 49980803263 success；issue 数 0→0）。
  证据：`gh workflow run upstream-watch.yml` + `gh api .../runs/49980803263` + `gh issue list`。
  原因：上游更新检测是目标核心机制，GitHub 侧 workflow 此前从未端到端触发过。
  影响：上游监控机制获真实运行证据。
- `package.json` 0.20.4 → 0.20.5；README/VERIFICATION 同步。
  证据：上游 dca2ec4 未变；`npm test` → 151 PASS。
  原因：PATCH，验证记录补充。
  影响：技能内容不变，无需重装。

### Added / Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 13:05 | 目标第 32 轮状态检查 | 上游 dca2ec4；CI success |
| 2026-12-17 13:06 | 手动触发 upstream-watch | run 49980803263 success；issue 0→0 |

### 回退机制

- 三件套：tag `v0.20.5`、GitHub release、附件 `dsh-agency-agents-0.20.5.tgz`。
- 回退到 v0.20.4：`git checkout v0.20.4`（技能内容相同，无需重装）。

### 验证

```text
upstream-watch run 49980803263 -> success（check job）
open issue 数 0 -> 0（无更新不误报）
npm test -> PASS 151 checks
```

### 已知缺口

- 「闲聊不选角」「路由未命中回退」headless 反向测试待配额重置（12-18 09:26）后补跑。
- dsh 桌面客户端交互未实测。
## [0.20.4] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：NOTICE.md 的 scripts 列表对齐当前 10 套测试脚本；复检模型配额仍被 429 阻断。技能内容不变。

### Changed

- `NOTICE.md` 第 4 点：`scripts/` 从 5 类泛述更新为具体脚本名 + 10 套 `test-*.mjs` 回归测试。
  证据：文件已改；`npm run test:docs` → 11 PASS。
  原因：NOTICE 作为许可声明文件，其变更描述应与仓库实际一致。
  影响：许可声明与实际脚本一致。
- `package.json` 0.20.3 → 0.20.4；README/VERIFICATION 同步。
  证据：LICENSE/NOTICE/MIT/package.json license 全一致（已核实）；配额复检 429（重置 12-18 09:26）。
  原因：PATCH，文档修订。
  影响：技能内容不变，无需重装。

### Added / Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 13:01 | 目标第 31 轮：许可声明核对 | LICENSE/NOTICE/MIT 一致；NOTICE scripts 列表落后 |
| 2026-12-17 13:02 | 配额复检 | 429 仍阻断（重置 12-18 09:26），不重试 |
| 2026-12-17 13:03 | NOTICE 同步 + 发布 | test-docs 11 PASS |

### 回退机制

- 三件套：tag `v0.20.4`、GitHub release、附件 `dsh-agency-agents-0.20.4.tgz`。
- 回退到 v0.20.3：`git checkout v0.20.3`（技能内容相同，无需重装）。

### 验证

```text
npm run test:docs -> PASS 11 checks
npm test          -> PASS 151 checks
```

### 已知缺口

- 两个 headless 反向测试待配额重置（12-18 09:26）后补跑；文本存在性已由门禁覆盖。
- dsh 桌面客户端交互未实测。
## [0.20.3] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：`ABOUT.md`（RELEASE.md 第 7 步）从过时的 2 套门禁/🟡 装载状态更新为 10 套门禁/三平台 ✅。技能内容不变。

### Changed

- `ABOUT.md`：门禁列表 2 → 10 套（含双平台 CI）；装载状态 🟡 → ✅（Windows/WSL/macOS + 全新会话 + 自动选角）；下一步补选角反向测试待配额项。
  证据：文件已改；`npm run test:docs` → 11 PASS；`npm test` → 151 PASS。
  原因：RELEASE.md 第 7 步此前未随版本更新，项目介绍落后于实际状态。
  影响：ABOUT 门面与当前项目一致。
- `package.json` 0.20.2 → 0.20.3；README/VERIFICATION 同步。
  证据：上游 dca2ec4 未变。
  原因：PATCH，文档修订。
  影响：技能内容不变，无需重装。

### Added / Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 12:55 | 目标第 30 轮：核对 ABOUT.md | 门禁 2 套、装载 🟡，落后于实际 |
| 2026-12-17 12:56 | 更新 ABOUT.md | 10 套门禁 + 三平台 ✅；门禁 PASS |

### 回退机制

- 三件套：tag `v0.20.3`、GitHub release、附件 `dsh-agency-agents-0.20.3.tgz`。
- 回退到 v0.20.2：`git checkout v0.20.2`（技能内容相同，无需重装）。

### 验证

```text
npm test          -> PASS 151 checks
npm run test:docs -> PASS 11 checks
```

### 已知缺口

- 「闲聊不选角」「路由未命中回退」模型行为待配额重置后补跑；文本存在性已由门禁覆盖。
- dsh 桌面客户端交互未实测。
## [0.20.2] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：同步 GitHub 仓库门面信息（RELEASE.md 第 9 步）——description 从 v0.1.0 更新到当前状态，新增 5 个 topics。技能内容不变。

### Changed

- GitHub 仓库 description：`v0.1.0` 旧文案 → 当前状态（283 角色 / 18 部门 / 路由表自动选角 / 上游 dca2ec4 / DSH 0.3.0-rc.3 三平台实测 / 10 套门禁 + 双平台 CI）。
  证据：`gh repo view xiaobu573040026/dsh-agency-agents --json description,repositoryTopics` 显示新描述。
  原因：RELEASE.md 第 9 步此前未落地，用户可见门面信息落后 19 个版本。
  影响：仓库首页描述与当前项目一致。
- 新增 topics：`dsh`、`dsh-skill`、`agency-agents`、`ai-agents`、`skills`（原为空）。
  证据：同上命令输出 5 个 topics。
- `package.json` 0.20.1 → 0.20.2；README/VERIFICATION 同步。
  证据：上游 dca2ec4 未变；`npm test` → 151 PASS。
  原因：PATCH，仓库元数据同步。
  影响：技能内容不变，无需重装。

### Added / Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 12:50 | 目标第 29 轮：核对仓库门面 | description 停在 v0.1.0，topics 为空 |
| 2026-12-17 12:51 | 更新 description + 5 topics | gh repo view 确认生效 |

### 回退机制

- 三件套：tag `v0.20.2`、GitHub release、附件 `dsh-agency-agents-0.20.2.tgz`。
- 回退到 v0.20.1：`git checkout v0.20.1`（技能内容相同，无需重装）。

### 验证

```text
gh repo view ... --json description,repositoryTopics -> 新描述 + 5 topics
npm test -> PASS 151 checks
```

### 已知缺口

- 「闲聊不选角」「路由未命中回退」模型行为待配额重置后补跑；文本存在性已由门禁覆盖。
- dsh 桌面客户端交互未实测。
## [0.20.1] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：`docs/RELEASE.md` 发布流程第 2 步从「check + test」补全为与 CI 一致的 10 套门禁清单，并记录分批执行提示。技能内容不变。

### Changed

- `docs/RELEASE.md`：第 2 步改为「10 套门禁全绿」，新增「本地全量验证」节（10 套命令 + check-dsh + 两批执行提示）。
  证据：本轮状态检查中 10 套串行两次触发执行器 120 秒上限（E1/E5 操作陷阱），分两批后全绿：`check 45 / test 151 / install 26 / check-dsh 16 / sync 5 / build 8 / build-fail 13 / releases 9 / archive 4 / docs 11`。
  原因：发布文档落后于 CI 实践；不补会让下次发版者漏跑门禁。
  影响：发版前验证清单与 CI 一致。
- `package.json` 0.20.0 → 0.20.1；README/VERIFICATION 版本同步。
  证据：`npm run test:docs` → 11 PASS；上游 dca2ec4 未变。
  原因：PATCH，文档修订。
  影响：技能内容不变，无需重装。

### Added / Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 12:36 | 目标第 28 轮状态检查 | 上游 dca2ec4；10 套串行两次超时 |
| 2026-12-17 12:38 | 分两批跑门禁 | 全部 PASS；RELEASE.md 第 2 步补全 |

### 回退机制

- 三件套：tag `v0.20.1`、GitHub release、附件 `dsh-agency-agents-0.20.1.tgz`。
- 回退到 v0.20.0：`git checkout v0.20.0`（技能内容相同，无需重装）。

### 验证

```text
npm test          -> PASS 151 checks
npm run test:docs -> PASS 11 checks
npm run check:dsh -> PASS 12 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- 「闲聊不选角」「路由未命中回退」模型行为待配额重置后补跑；文本存在性已由门禁覆盖。
- dsh 桌面客户端交互未实测。
## [0.20.0] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：`test-docs.mjs` 从 9 项扩到 11 项，新增 workflow 文件存在性与其中 npm/node 引用有效性检查。技能内容不变。

### Added

- `test-docs.mjs` 新增 2 项：两个 workflow 文件存在、workflow 内 `npm run X` / `node scripts/Y.mjs` 引用都真实存在。
  证据：`npm run test:docs` → 11 PASS（原 9 + 2）；实测两 workflow YAML 可解析（python yaml.safe_load OK）。
  原因：workflow 是所有门禁的载具，其自身错误会让所有门禁静默失效。
  影响：workflow 引用失效会被 CI 立即发现。

### Changed

- `package.json` 0.19.0 → 0.20.0；README test:docs 说明（11 项）、VERIFICATION 4ab 同步。
  证据：全部 10 套测试 PASS（check 45 / test 151 / install 26 / check-dsh 16 / sync 5 / build 8 / build-fail 13 / releases 9 / archive 4 / docs 11）。
  原因：新增门禁属于 MINOR。
  影响：已安装技能内容不变，无需重装。

### Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 12:26 | 目标第 27 轮：审计 workflow | 两 workflow YAML OK，但引用未纳入门禁 |
| 2026-12-17 12:27 | test-docs 加 workflow 检查 | 11 PASS |

### 回退机制

- 三件套：tag `v0.20.0`、GitHub release、附件 `dsh-agency-agents-0.20.0.tgz`。
- 回退到 v0.19.0：`git checkout v0.19.0`（技能内容相同，无需重装）。

### 验证

```text
npm test          -> PASS 151 checks
npm run test:docs -> PASS 11 checks
npm run check:dsh -> PASS 12 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- 「闲聊不选角」「路由未命中回退」模型行为待配额重置后补跑；文本存在性已由门禁覆盖。
- dsh 桌面客户端交互未实测。
## [0.19.0] - 2026-12-17

### 这一版改变了什么行为

修复 `sync-upstream.mjs` 的 `--lock` 覆盖参数在主流程中失效的缺陷：build 调用此前未传 `--lock`，会写回仓库真实 lock；现在正确传递。技能内容不变。

### Fixed

- `sync-upstream.mjs` 主流程 `build.mjs` 调用补 `--lock LOCK`，与 check-only 路径一致。
  证据：临时 lock + `--force-build` + 真实上游克隆跑主流程 → `build: OK ... agents=283`，真实 lock SHA-256 前后不变（REAL_LOCK_UNCHANGED=True），工作区仅含预期修改。
  原因：`--lock` 覆盖此前只对 check-only 生效，主流程忽略它——用自定义 lock 时会污染仓库真实 lock。
  影响：`--lock` 现在真正隔离，主流程测试/自定义 lock 使用安全。

### Changed

- `package.json` 0.18.0 → 0.19.0；README/VERIFICATION 同步。
  证据：`npm test` → 151 PASS；`npm run test:sync` → 5 PASS；`npm run test:docs` → 9 PASS；工作区无意外变化。
  原因：修复主流程机制属于 MINOR。
  影响：已安装技能内容不变，无需重装。

### Added / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 12:18 | 目标第 26 轮：审计 sync 主流程 | 发现 build 调用未传 --lock（半残参数） |
| 2026-12-17 12:19 | 修复 + 实测 | 主流程 --lock 隔离，真实 lock 哈希不变 |

### 回退机制

- 三件套：tag `v0.19.0`、GitHub release、附件 `dsh-agency-agents-0.19.0.tgz`。
- 回退到 v0.18.0：`git checkout v0.18.0`（技能内容相同，无需重装）。

### 验证

```text
npm test          -> PASS 151 checks
npm run test:sync -> PASS 5 checks
sync 主流程 --force-build + 临时 lock -> 真实 lock 未变（实测）
```

### 已知缺口

- sync 主流程的 --lock 隔离由本机实测覆盖（CI 无上游克隆故未纳入常规门禁）。
- 「闲聊不选角」「路由未命中回退」模型行为待配额重置后补跑。
## [0.18.0] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：`test-docs.mjs` 从 7 项扩到 9 项，新增 README 本地链接可解析性与 npm run 命令存在性检查。技能内容不变。

### Added

- `test-docs.mjs` 新增 2 项：README 本地 Markdown 链接文件存在、README 引用的 `npm run <cmd>` 都在 `package.json scripts` 中。
  证据：`npm run test:docs` → 9 PASS（原 7 + 2）；首跑即通过，无失效链接/幽灵命令。
  原因：文档可信度此前只查数字，链接/命令失效会让用户按文档操作时失败。
  影响：README 链接或 npm 命令写错会被 CI 立即发现。

### Changed

- `package.json` 0.17.1 → 0.18.0；README test:docs 说明（9 项）、VERIFICATION 4z 同步。
  证据：全部 10 套测试 PASS（check 45 / test 151 / install 26 / check-dsh 16 / sync 5 / build 8 / build-fail 13 / releases 9 / archive 4 / docs 9）。
  原因：新增文档门禁项属于 MINOR。
  影响：已安装技能内容不变，无需重装。

### Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 12:11 | 目标第 25 轮状态检查 | 全门禁绿；发现文档链接/命令未验证 |
| 2026-12-17 12:12 | test-docs 加链接/命令检查 | 9 PASS；README 无失效链接/幽灵命令 |

### 回退机制

- 三件套：tag `v0.18.0`、GitHub release、附件 `dsh-agency-agents-0.18.0.tgz`。
- 回退到 v0.17.1：`git checkout v0.17.1`（技能内容相同，无需重装）。

### 验证

```text
npm test          -> PASS 151 checks
npm run test:docs -> PASS 9 checks
npm run check:dsh -> PASS 12 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- 「闲聊不选角」「路由未命中回退」模型行为待配额重置后补跑；文本存在性已由门禁覆盖。
- dsh 桌面客户端交互未实测。
## [0.17.1] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：修 v0.17.0 暴露的 test-docs 设计缺陷——releases 版本数每发版 +1，README 硬编码必然落后，导致发布后门禁报 expected 28 vs README 27。改为不硬编码版本数。

### Fixed

- `test-docs.mjs`：移除「README releases 版本数 == 实测」断言（版本数随发版递增，不可硬编码），改为「test-releases 自身 PASS」；README 对应文字改为「全部版本」。
  证据：v0.17.0 发布后 `test-docs: FAIL — expected 28`（新 tag 使版本数 27→28）；修复后 `test-docs: PASS — 7 checks`。
  原因：把会随发版变化的数字纳入静态门禁，是设计错误（同类于之前硬编码 files=320）。
  影响：发版不再触发 test-docs 假失败；版本链完整性仍由 test-releases 保证。

### Changed

- `package.json` 0.17.0 → 0.17.1；README/VERIFICATION 同步。
  证据：`npm test` → 151 PASS；`npm run test:docs` → 7 PASS。
  原因：PATCH，门禁设计修复。
  影响：技能内容不变，无需重装。

### Added / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 12:01 | v0.17.0 发布后 test-docs 假失败 | expected 28 vs README 27（新 tag 使版本数递增） |
| 2026-12-17 12:02 | 移除版本数硬编码断言 | test-docs PASS 7；根因同硬编码 320 |

### 回退机制

- 三件套：tag `v0.17.1`、GitHub release、附件 `dsh-agency-agents-0.17.1.tgz`。
- 回退到 v0.17.0：`git checkout v0.17.0`（技能内容相同，无需重装）。

### 验证

```text
npm test          -> PASS 151 checks
npm run test:docs -> PASS 7 checks
npm run test:releases -> PASS 9 checks
```

### 已知缺口

- 「闲聊不选角」「路由未命中回退」模型行为待配额重置后补跑；文本存在性已由门禁覆盖。
- dsh 桌面客户端交互未实测。
## [0.17.0] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：新增 `test-docs.mjs`（7 项）自动核对 README 声称的检查数与实测门禁输出，消除反复出现的「手改 README 数字出错」类问题；修正 README 过期数字。

### Added

- `scripts/test-docs.mjs`（7 项）+ CI 步骤 `README claimed numbers vs actual gates`：实测 verify/selfcheck/layout/install/releases 的检查数，与 README badge 和测试现状表逐项比对。
  证据：`npm run test:docs` → 7 PASS；实测 test 151 / selfcheck 45 / layout 6 / install 26 / releases 27。
  原因：同类错误反复出现（v0.9.1 数字误写、v0.16.0 批量 edit 中断留下过期数字），按 A3 从文字规则固化为门禁。
  影响：README 数字与实测不符时 CI 立即红，不再靠人工核对。

### Fixed

- README 过期数字：内容 121→151、供应链 21→45、安装 25→26、releases 24→27 版本、badge checks 148→151（新增脚本后 selfcheck 自动 +3）。
  证据：`test-docs: PASS — 7 checks`（门禁逐项比对通过）。
  原因：每新增一个 .mjs 脚本，selfcheck 与 test 数字自动 +3，人工同步易漏。
  影响：文档数字与实测一致。

### Changed

- `package.json` 0.16.0 → 0.17.0，新增 `test:docs`；README/VERIFICATION/CI 同步。
  证据：全部 10 套测试 PASS（check 45 / test 151 / install 26 / check-dsh 16 / sync 5 / build 8 / build-fail 13 / releases 9 / archive 4 / docs 7）。
  原因：新增文档一致性机制属于 MINOR。
  影响：已安装技能内容不变，无需重装。

### Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 11:58 | 目标第 23 轮状态检查 | 全门禁绿；发现 README 数字多次手改出错 |
| 2026-12-17 11:59 | 写 test-docs.mjs | 首跑抓到 4 处过期数字；修 readmeHas 两处参数错 → 7 PASS |
| 2026-12-17 12:00 | 接入 CI + 同步文档 | 10 套门禁全绿 |

### 回退机制

- 三件套：tag `v0.17.0`、GitHub release、附件 `dsh-agency-agents-0.17.0.tgz`。
- 回退到 v0.16.0：`git checkout v0.16.0`（技能内容相同，无需重装）。

### 验证

```text
npm run check       -> PASS 45 checks
npm test            -> PASS 151 checks
npm run test:docs   -> PASS 7 checks
npm run check:dsh   -> PASS 12 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- 「闲聊不选角」「路由未命中回退」模型行为待配额重置后补跑；文本存在性已由门禁覆盖。
- dsh 桌面客户端交互未实测。
## [0.16.0] - 2026-12-17

### 这一版改变了什么行为

给 check-dsh 加第 12 项「已安装技能与仓库源逐字节一致」，并配 3 项篡改检测回归测试。技能内容不变。

### Added

- `check-dsh.mjs` 第 12 项：树哈希对比已安装技能目录与仓库 `skills/agency-roster`（仓库源存在时），检测陈旧/被篡改的安装。
  证据：`node scripts/check-dsh.mjs` → `PASS — 12 checks`；实测 src/dst 树哈希同为 `786f8a7a…4c4`。
  原因：check-dsh 此前只查数量/布局，装了旧版或被改过的文件照过。
  影响：已安装技能与当前仓库不一致时，每轮兼容检查会报错。
- `test-check-dsh.mjs` 加 3 项篡改检测（改 SKILL.md → exit 1 + 报逐字节失配 + 测后恢复），共 16 项。
  证据：`npm run test:check-dsh` → 16 PASS；Windows 本机与 WSL2 Ubuntu + Node 24.16.0 均 PASS。
  原因：证明新检查可证伪，并避免篡改文件污染后续 exit 2 场景（首跑踩坑：未恢复导致 2 failed，已修）。

### Changed

- `package.json` 0.15.0 → 0.16.0；README check:dsh 12 项、test:check-dsh 16 项、VERIFICATION 4w 同步。
  证据：全部 9 套测试 PASS（check 42 / test 148 / install 26 / check-dsh 16 / sync 5 / build 8 / build-fail 13 / releases 9 / archive 4）。
  原因：新增兼容检查项属于 MINOR。
  影响：已安装技能内容不变，无需重装。

### Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 11:40 | 目标第 22 轮：安装/加载回归 | 已安装与仓库树哈希一致；skill 加载成功 |
| 2026-12-17 11:41 | check-dsh 加第 12 项 | 12 checks PASS |
| 2026-12-17 11:42 | 篡改测试 | 首跑忘恢复污染 exit2 场景 → 修复 → 16 PASS（Windows + WSL） |

### 回退机制

- 三件套：tag `v0.16.0`、GitHub release、附件 `dsh-agency-agents-0.16.0.tgz`。
- 回退到 v0.15.0：`git checkout v0.15.0`（技能内容相同，无需重装）。

### 验证

```text
npm run check         -> PASS 42 checks
npm test              -> PASS 148 checks
npm run test:check-dsh -> PASS 16 checks
npm run check:dsh     -> PASS 12 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- 「闲聊不选角」「路由未命中回退」模型行为待配额重置后补跑；文本存在性已由门禁覆盖。
- dsh 桌面客户端交互未实测。
## [0.15.0] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：为 `build.mjs` 的失败路径加 13 项回归测试（6 类坏上游必须被明确拒绝且不产出半截 skill），接入 CI。技能内容不变。

### Added

- `scripts/test-build-failures.mjs`（13 项）+ CI 步骤 `build failure-path tests`：缺 divisions.json（含不产出产物断言）、空 divisions、division 目录缺失、缺 frontmatter、slug 冲突、无 agent。
  证据：`npm run test:build-fail` → 13 PASS。
  原因：build 的 9 个 fail 分支此前只靠代码审查，无自动化；坏上游若被静默接受会产出错误 lock。
  影响：上游数据结构损坏会被 build 明确拒绝，CI 可证伪。

### Changed

- `package.json` 0.14.2 → 0.15.0，新增 `test:build-fail`；README/VERIFICATION/CI 同步。
  证据：`npm run check` → 42 checks；`npm test` → 148 checks；全部 9 套测试 PASS。
  原因：新增测试机制属于 MINOR。
  影响：已安装技能内容不变，无需重装。

### Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 11:36 | 目标第 21 轮状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；全门禁绿 |
| 2026-12-17 11:37 | 写 test-build-failures.mjs | 13 PASS（6 类坏上游全被拒绝） |
| 2026-12-17 11:38 | 接入 CI | check 42 / test 148 |

### 回退机制

- 三件套：tag `v0.15.0`、GitHub release、附件 `dsh-agency-agents-0.15.0.tgz`。
- 回退到 v0.14.2：`git checkout v0.14.2`（技能内容相同，无需重装）。

### 验证

```text
npm run check        -> PASS 42 checks
npm test             -> PASS 148 checks
npm run test:build-fail -> PASS 13 checks
npm run check:dsh    -> PASS 11 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- 「闲聊不选角」「路由未命中回退」模型行为待配额重置后补跑；文本存在性已由门禁覆盖。
- dsh 桌面客户端交互未实测。
## [0.14.2] - 2026-12-17

### 这一版改变了什么行为

修复「回退到历史附件」的实际缺陷：Windows `core.autocrlf=true` 使 `git archive` 产出的 tgz 内文件变 CRLF，与 lock 的 LF 哈希失配（283 mismatched）。新增 `.gitattributes` 强制 LF 归档 + 4 项归档层门禁。技能内容（LF 版本）不变。

### Fixed

- 历史附件内字节与 lock sha256 失配（实测 v0.13.0 附件：283 mismatched；code-reviewer.md 3152 CRLF vs lock 3076 LF）。
  证据：下载 v0.13.0 tgz → 用附件内 install.mjs 安装成功（283 角色文件）→ 其 verify.mjs 报 283 mismatched；tgz 内字节诊断确认 CRLF 76 个。
  原因：Windows 全局 `core.autocrlf=true`，`git archive` 应用它把 LF 转 CRLF，而 lock 哈希基于 LF。仓库此前无 `.gitattributes`。
  影响：所有历史 Windows 产出的附件存在此问题（回退后 verify 会红）；本版起的附件字节与 lock 一致。
- 新增 `.gitattributes`：`* text=auto eol=lf` + 各文本类型显式 `eol=lf`，二进制类型标 binary。
  证据：提交后 `git archive HEAD` 内 code-reviewer.md = 3076 字节 / CRLF 0 / sha256 与 lock match=true。

### Added

- `scripts/test-archive.mjs`（4 项）+ CI 步骤 `archive byte/hash consistency tests`：真实 `git archive` 临时包，解调 283 角色文件逐一验 sha256/字节数，验 `.gitattributes` 的 eol=lf。
  证据：`npm run test:archive` → 4 PASS。
  原因：verify 只检查工作区，不检查发布产物；归档层此前无门禁。
  影响：附件字节失真会在 CI 阶段被阻断。

### Changed

- `package.json` 0.14.1 → 0.14.2，新增 `test:archive`；README/VERIFICATION/CI 同步。
  证据：`npm run check` → 39 checks；`npm test` → 145 checks；全部 8 套测试 PASS。
  原因：PATCH，发布产物修复。
  影响：已安装技能（工作区 LF 版本）不受影响，无需重装。

### Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 11:31 | 目标第 20 轮回退实测 | v0.13.0 附件安装成功但 verify 283 mismatched |
| 2026-12-17 11:32 | 根因定位 | tgz 内 CRLF 76 / 3152 字节；core.autocrlf=true + git archive |
| 2026-12-17 11:33 | 加 .gitattributes | archive 3076 字节 / LF / sha 与 lock match=true |
| 2026-12-17 11:34 | 固化 test-archive.mjs | 4 PASS；接入 CI |

### 回退机制

- 三件套：tag `v0.14.2`、GitHub release、附件 `dsh-agency-agents-0.14.2.tgz`（本版起归档字节与 lock 一致）。
- 回退到 v0.14.1：`git checkout v0.14.1`（技能内容相同，无需重装；旧附件 verify 会因 CRLF 报 283 mismatched，属已知历史问题）。

### 验证

```text
npm run check       -> PASS 39 checks
npm test            -> PASS 145 checks
npm run test:archive-> PASS 4 checks（归档层）
git archive HEAD    -> LF 字节，283 sha256 与 lock 全 match
```

### 已知缺口

- 历史版本附件（v0.14.1 及以前）的 CRLF 问题仅从本版起修复；若需旧版可验证附件，用 `git checkout <tag>` 后本地 `git archive`（已带 .gitattributes 的 HEAD 需重新生成）。
- 「闲聊不选角」「路由未命中回退」模型行为待配额重置后补跑。
## [0.14.1] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：修 v0.14.0 的 CI 失败——`actions/checkout@v5` 默认不拉 tag，导致 `test-releases` 在 CI 报「0 个 tag」。给 checkout 加 `fetch-depth: 0`。

### Fixed

- v0.14.0 CI 双平台失败（run 49967806178）：`test-releases: FAIL — 3 failed / 6 passed`，`存在至少 1 个 tag — 0`。
  证据：CI 日志确认 `tag --list` 为空；本地 `git clone --depth 1` 却有 22 tag，本地模拟失真（E3）。
  原因：`actions/checkout@v5` 默认 fetch-depth=1 不带 tag。
  影响：修复后 CI 拉取全历史含 tag，`test-releases` 可读到全部版本。

### Changed

- `.github/workflows/ci.yml`：checkout 加 `fetch-depth: 0`；`package.json` 0.14.0 → 0.14.1；README/VERIFICATION 版本同步。
  证据：本地全门禁 PASS（check 36 / test 142 / test:releases 9）；CI 双平台复跑待确认。
  原因：PATCH，CI 配置修复。
  影响：技能内容不变，无需重装。

### Added / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 11:27 | v0.14.0 CI 双平台失败 | run 49967806178：test-releases 报 0 个 tag |
| 2026-12-17 11:28 | checkout 加 fetch-depth: 0 | 本地模拟失真已记录；待 CI 复跑确认 |

### 回退机制

- 三件套：tag `v0.14.1`、GitHub release、附件 `dsh-agency-agents-0.14.1.tgz`。
- 回退到 v0.14.0：`git checkout v0.14.0`（技能内容相同，无需重装；CI 需 fetch-depth 0）。

### 验证

```text
本地 npm test            -> PASS 142 checks
本地 npm run test:releases -> PASS 9 checks (23 versions)
CI 双平台复跑 -> 待确认
```

### 已知缺口

- CI 双平台复跑已确认：run 49968025399 的 ubuntu-latest + macos-latest 均 success（fetch-depth: 0 生效）。
- 「闲聊不选角」「路由未命中回退」模型行为待配额重置后补跑。
## [0.14.0] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：把交付模板 v2 的「可回退 + 可回溯」承诺固化为 9 项门禁（tag 集合与 CHANGELOG 版本集合一致、每版四要素齐全），并首次系统审计 22 个历史版本的 release/附件。技能内容不变。

### Added

- `scripts/test-releases.mjs`（9 项）并接入 CI 双平台 `release chain consistency tests` 步骤。
  证据：`npm run test:releases` → `PASS — 9 checks (22 versions)`；shallow clone 下 22 tag 可见（实测），CI 安全。
  原因：交付模板 v2 要求三件套，但从未有门禁保证版本链与回退信息完整。
  影响：版本链断裂或某版缺回退段会被 CI 立即发现。
- `docs/VERIFICATION.md` 4t：系统审计记录（22 tag / 22 release / 22 附件；附件抽查 381 文件含 283 角色）。
  证据：`gh api repos/.../releases?per_page=100` + `tar -tzf dsh-agency-agents-0.13.0.tgz`。

### Changed

- `package.json` version 0.13.0 → 0.14.0，新增 `test:releases`；README/VERIFICATION/CI 同步。
  证据：`npm run check` → 36 checks；`npm test` → 142 checks；其余 5 套测试全 PASS。
  原因：新增交付一致性机制属于 MINOR。
  影响：已安装技能内容不变，无需重装。

### Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 11:24 | 目标第 19 轮状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；全门禁绿 |
| 2026-12-17 11:25 | 审计 22 版本三件套 | 22 tag / 22 release / 22 附件；CHANGELOG 四要素 22/22 |
| 2026-12-17 11:26 | 固化为 test-releases.mjs | 首跑排序假设错（tag 升序列 vs CHANGELOG 降序）→ 改集合比较 → 9 PASS |

### 回退机制

- 三件套：tag `v0.14.0`、GitHub release、附件 `dsh-agency-agents-0.14.0.tgz`。
- 回退到 v0.13.0：`git checkout v0.13.0`（技能内容相同，无需重装）。

### 验证

```text
npm run check        -> PASS 36 checks
npm test             -> PASS 142 checks
npm run test:install -> PASS 26 checks
npm run test:check-dsh -> PASS 13 checks
npm run test:sync    -> PASS 5 checks
npm run test:build   -> PASS 8 checks
npm run test:releases-> PASS 9 checks (22 versions)
```

### 已知缺口

- release 附件的在线存在性由本轮人工审计确认，门禁只覆盖本地可推导部分（CI 无 gh 认证不联网）。
- 「闲聊不选角」「路由未命中回退」模型行为待配额重置后补跑；文本存在性已由门禁覆盖。
## [0.13.0] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：为供应链源头 `build.mjs` 加 8 项回归测试（幂等性 + lock 中 283 sha256 与生成文件逐一对上），接入 CI。技能内容不变。

### Added

- `scripts/test-build.mjs`（8 项）：首次 build 生成 18 部门 / 283 角色；lock schema 1；283 个 sha256 与生成文件一致；二次 build 树哈希与 lock 字节不变。
  证据：`node scripts/test-build.mjs --upstream <本地克隆>` → 8 PASS；`--upstream <不存在>` 自动浅克隆 + checkout commit → 8 PASS。
  原因：build 是供应链源头，lock 哈希全靠它；此前幂等性只靠人工观察，CI 抓不到回归。
  影响：build 非幂等或 lock 哈希失真会被 CI 立即发现。
- CI 双平台新增 `build idempotence + supply-chain hash tests` 步骤（无本地克隆时自动 clone 上游）。

### Changed

- `package.json` version 0.12.1 → 0.13.0，新增 `test:build`；README/VERIFICATION/CI 同步。
  证据：`npm run check` → 33 checks；`npm test` → 139 checks；`test:install` 26 / `test:check-dsh` 13 / `test:sync` 5 / `test:build` 8 全 PASS。
  原因：新增测试机制属于 MINOR。
  影响：已安装技能内容不变，无需重装。

### Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 11:19 | 目标第 18 轮状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；build 重跑无 diff（幂等） |
| 2026-12-17 11:20 | 写 test-build.mjs | 首跑 OUT 路径写错（ENOENT）→ 修正为 skill 目录本身 → 8 PASS |
| 2026-12-17 11:21 | 加自动克隆路径 + 接入 CI | 本地/自动克隆均 8 PASS；check 33 / test 139 |

### 回退机制

- 三件套：tag `v0.13.0`、GitHub release、附件 `dsh-agency-agents-0.13.0.tgz`。
- 回退到 v0.12.1：`git checkout v0.12.1`（技能内容相同，无需重装）。

### 验证

```text
npm run check      -> PASS 33 checks
npm test           -> PASS 139 checks
npm run test:install   -> PASS 26 checks
npm run test:check-dsh -> PASS 13 checks
npm run test:sync      -> PASS 5 checks
npm run test:build     -> PASS 8 checks
npm run check:dsh      -> PASS 11 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- 「闲聊不选角」「路由未命中回退」模型行为待配额重置（12-18 09:26）后补跑；文本存在性已由门禁覆盖。
- dsh 桌面客户端交互未实测。
## [0.12.1] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：`test-install.mjs` 新增全目录逐字节哈希对拍，安装完整性从「只验 SKILL.md + 283 角色数」提升为「每个文件逐字节一致」。技能内容不变。

### Added

- `test-install.mjs` 新增 `treeHash()`（SHA-256：相对路径 + 文件内容），断言安装目录与源目录树哈希一致。
  证据：`npm run test:install` → 26 PASS（原 25 + 1）；Windows 本机与 WSL2 Ubuntu + Node 24.16.0 均 PASS。
  原因：此前不验证 strategy / index / routing 等 40+ 个文件的复制正确性。
  影响：任何安装复制损坏会被测试立即发现。

### Changed

- `package.json` version 0.12.0 → 0.12.1；README 命令说明（26 项）、VERIFICATION 4r 同步。
  证据：`npm test` → 136 PASS；`npm run check` → 30 checks。
  原因：PATCH，测试增强。
  影响：技能内容不变，无需重装。

### Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 11:15 | 目标第 17 轮状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；全门禁绿；CI success |
| 2026-12-17 11:16 | 加全目录哈希对拍 | 首跑缺 `relative` import（E1）→ 补上 → 26 PASS |
| 2026-12-17 11:17 | WSL 验证 | WSL2 Ubuntu + Node 24.16.0 26 PASS |

### 回退机制

- 三件套：tag `v0.12.1`、GitHub release、附件 `dsh-agency-agents-0.12.1.tgz`。
- 回退到 v0.12.0：`git checkout v0.12.0`（技能内容相同，无需重装）。

### 验证

```text
npm run check       -> PASS 30 checks
npm test            -> PASS 136 checks
npm run test:install -> PASS 26 checks（含哈希对拍）
npm run test:check-dsh -> PASS 13 checks
npm run test:sync   -> PASS 5 checks
```

### 已知缺口

- 「闲聊不选角」「路由未命中回退」模型行为待配额重置（12-18 09:26）后补跑；文本存在性已由门禁覆盖。
- dsh 桌面客户端交互未实测。
## [0.12.0] - 2026-12-17

### 这一版改变了什么行为

给上游同步机制加 5 项行为回归测试（`sync-upstream --check-only` 的 exit 0/2/1 三条路径），并让 sync 脚本支持 `--remote` / `--lock` 覆盖以便注入本地假远端。技能内容不变。

### Added

- `scripts/test-sync-upstream.mjs`：5 项测试（本地 bare git 远端，不联网）：上游无变化 exit 0、有更新 exit 2 且输出两 commit、远端不可达 exit 1；CI 双平台新增 `upstream-sync behavior tests` 步骤。
  证据：`npm run test:sync` → 5 PASS；本机 Windows 与 WSL2 Ubuntu + Node 24.16.0 均 PASS。
  原因：上游更新检测是目标核心机制，但从未自动化测试（只能等真实上游 commit）；修后能证伪。
  影响：sync 逻辑回归会被 CI 立即发现。
- `sync-upstream.mjs` 新增 `--remote <url>` / `--lock <file>` 覆盖参数。
  证据：测试注入本地 remote/lock 后三条退出码路径均可触发；默认运行时行为不变（up to date dca2ec4）。

### Changed

- `package.json` version 0.11.1 → 0.12.0，新增 `test:sync` 脚本；README/VERIFICATION/CI 同步。
  证据：`npm run check` → 30 checks；`npm test` → 136 checks；`test:install` → 25；`test:check-dsh` → 13；`test:sync` → 5；全 PASS。
  原因：新增测试机制属于 MINOR。
  影响：已安装技能内容不变，无需重装。

### Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 11:11 | 目标第 16 轮状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；全门禁绿；CI success |
| 2026-12-17 11:12 | 发现 sync 上游更新路径从未自动化测试 | 加 --remote/--lock 覆盖参数 + 本地假远端测试 |
| 2026-12-17 11:13 | 5 项全 PASS + 接入 CI | Windows + WSL Linux 均 PASS；check 30 / test 136 |

### 回退机制

- 三件套：tag `v0.12.0`、GitHub release、附件 `dsh-agency-agents-0.12.0.tgz`。
- 回退到 v0.11.1：`git checkout v0.11.1`（技能内容相同，无需重装）。

### 验证

```text
npm run check      -> PASS 30 checks
npm test           -> PASS 136 checks
npm run test:install   -> PASS 25 checks
npm run test:check-dsh -> PASS 13 checks
npm run test:sync      -> PASS 5 checks
npm run check:dsh      -> PASS 11 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- 「闲聊不选角」「路由未命中回退」模型行为待配额重置（12-18 09:26）后补跑；文本存在性已由门禁覆盖。
- dsh 桌面客户端交互未实测。
## [0.11.1] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：修复 `test-check-dsh.mjs` 在 CI（无 dsh 命令）上的 9 项失败——让 fake dsh 始终注入 PATH，而不是仅在新版本测试时注入。

### Fixed

- `test-check-dsh.mjs` 在 CI runner 上 `dsh --version 可执行` 失败（runner 不安装 DSH），连带 9 项断言失败。
  证据：CI run 49964686818 / job 154008097527：`test-check-dsh: FAIL — 9 failed / 4 passed`，`FAIL dsh --version 可执行`。
  原因：fake dsh 只在 `opts.version` 显式给出时注入 PATH；默认 run() 用真实 dsh，本机有、CI 没有。
  影响：改为默认注入 fake dsh（版本 0.3.0-rc.3），新版本测试仍可覆盖。

### Changed

- `package.json` version 0.11.0 → 0.11.1；README/VERIFICATION 版本同步。
  证据：本机 Windows `test-check-dsh: PASS — 13 checks`；WSL2 Ubuntu + Node 24.16.0 `test-check-dsh: PASS — 13 checks`（POSIX fake dsh 文件分支）；`npm test` → 133 PASS。
  原因：PATCH，测试环境修复。
  影响：技能内容不变，无需重装。

### Added / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 11:06 | v0.11.0 CI 失败 | run 49964686818：9 failed，根因 CI 无 dsh |
| 2026-12-17 11:07 | fake dsh 默认注入 PATH + WSL 验证 | 本机 13 PASS；WSL node24 13 PASS |

### 回退机制

- 三件套：tag `v0.11.1`、GitHub release、附件 `dsh-agency-agents-0.11.1.tgz`。
- 回退到 v0.11.0：`git checkout v0.11.0`（技能内容相同，无需重装）。

### 验证

```text
Windows 本机  -> test-check-dsh: PASS 13 checks
WSL2 Ubuntu   -> test-check-dsh: PASS 13 checks（Node 24.16.0）
npm test      -> PASS 133 checks
```

### 已知缺口

- macOS CI 修复后复跑待确认。
- 「闲聊不选角」「路由未命中回退」模型行为待配额重置后补跑。
## [0.11.0] - 2026-12-17

### 这一版改变了什么行为

为每轮兼容检查的核心工具 `check-dsh.mjs` 增加 13 项行为回归测试（四技能根优先级、shadow 报告、无技能根 exit 1、新 DSH 版本 exit 2），并修复 rank 500 路径不可隔离的问题；测试接入 CI 双平台。技能内容不变。

### Added

- `scripts/test-check-dsh.mjs`：13 项测试（临时目录隔离）：无技能根 exit 1、rank400/500/200/100 生效根与 shadowed 报告、新 DSH 版本 exit 2 与 NEW_DSH_VERSION 提示。
  证据：`npm run test:check-dsh` → `test-check-dsh: PASS — 13 checks`；CI 增加 `check-dsh behavior tests` 步骤。
  原因：check-dsh 是每轮兼容检查核心工具，却从未有自动化测试；rank 200/500 路径从未实测。
  影响：兼容检查工具本身的正确性现在可证伪。
- `check-dsh.mjs` 新增 `--agents-home <dir>` 参数：rank 500 路径从写死 `os.homedir()` 改为可覆盖。
  证据：测试中 rank500 被正确识别为 shadowed；默认运行时报告不变（11 checks PASS）。

### Changed

- `package.json` version 0.10.2 → 0.11.0，新增 `test:check-dsh` 脚本；CI 双平台新增对应步骤；README/VERIFICATION 同步。
  证据：`npm run check` → 27 checks（selfcheck 自动覆盖 8 个脚本）；`npm test` → 133 checks；`test:install` → 25；`test:check-dsh` → 13。
  原因：新增测试机制属于 MINOR。
  影响：已安装技能内容不变，无需重装。

### Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 11:03 | 目标第 15 轮状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；全门禁绿 |
| 2026-12-17 11:04 | 写 test-check-dsh.mjs | 首跑 3 失败（断言方向写反：rank 数值小优先级高）→ 修正断言 |
| 2026-12-17 11:05 | 13 项全 PASS + 接入 CI | check 27 / test 133 / test:install 25 / test:check-dsh 13 |

### 回退机制

- 三件套：tag `v0.11.0`、GitHub release、附件 `dsh-agency-agents-0.11.0.tgz`。
- 回退到 v0.10.2：`git checkout v0.10.2`（技能内容相同，无需重装）。

### 验证

```text
npm run check         -> PASS 27 checks
npm test              -> PASS 133 checks
npm run test:install  -> PASS 25 checks
npm run test:check-dsh-> PASS 13 checks
npm run check:dsh     -> PASS 11 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- 「闲聊不选角」「路由未命中回退」模型行为待配额重置后补跑（文本存在性已由门禁覆盖）。
- dsh 桌面客户端交互未实测。
## [0.10.2] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：把 5 条自动选角规则转为 `verify.mjs` 硬门禁（build 重建不得丢失），防止 SKILL.md 规则被生成脚本覆盖。门禁 125 → 130。

### Added

- `verify.mjs` 新增 5 项 `SKILL.md` 选角规则检查：自动选角段、路由未命中回退 `references/index.md`、不选角情形、多角色协作段、多角色上限 2 个。
  证据：`npm test` → `verify: PASS — 130 checks`。
  原因：原计划 headless 反向测试（闲聊不选角、路由未命中回退）被模型网关 429 配额阻断（重置 2026-12-18 09:26:31），无法实测；按 A3 把「规则不能被 build 覆盖」固化为门禁。
  影响：以后 build 重建若丢失任何一条选角规则，`npm test` 立即失败。

### Changed

- `package.json` version 0.10.1 → 0.10.2；README checks badge 130、内容项 103；`docs/VERIFICATION.md` 新增 4o。
  证据：`npm test` → 130 PASS。
  原因：PATCH，门禁增强。
  影响：技能内容不变，无需重装。

### Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 10:59 | 目标第 14 轮状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；全门禁绿；CI 双平台 success |
| 2026-12-17 11:00 | 两个反向 headless 测试 | 均被网关 429 配额阻断（重置次日 09:26），记录为未实测 |
| 2026-12-17 11:01 | 改加 5 项选角规则硬门禁 | verify 130 PASS；规则存在性可证伪 |

### 回退机制

- 三件套：tag `v0.10.2`、GitHub release、附件 `dsh-agency-agents-0.10.2.tgz`。
- 回退到 v0.10.1：`git checkout v0.10.1`（技能内容相同，无需重装）。

### 验证

```text
npm run check         -> PASS 24 checks
npm test              -> PASS 130 checks
npm run test:install  -> PASS 25 checks
npm run check:dsh     -> PASS 11 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- 「闲聊不选角」「路由未命中回退」两条规则的模型行为未实测（429 配额阻断；文本存在性已由门禁覆盖）。
- 自动选角整体是提示词规则，已实测 5 个正向样本。
## [0.10.1] - 2026-12-17

### 这一版改变了什么行为

无技能行为变化：补录 macOS CI 实测证据，把长期挂着的「macOS 未实测」缺口标记为「脚本层已实测」。首跑 run 49961512910 的 macOS job 排队未获 runner；后续 run 49963010729 成功在 macos-26-arm64 上跑完 check/test/test:install 全绿。

### Changed

- `docs/VERIFICATION.md` 4n：从「CI 排队中（未验证）」改为实证记录（runner=macos-latest、node=v20.20.2、platform=Darwin、check 24 / test 125 / test:install 25 PASS、job success，附 job URL）。
  证据：GitHub Actions job 154002594050 日志，2026-12-17T02:53:22Z~02:53:38Z。
  原因：v0.10.0 的 macOS job 首跑排队，本轮在后续 run 拿到真实 runner 与结果。
  影响：缺口表 macOS 行从 🟡 改为 ✅（脚本层）。
- `package.json` version 0.10.0 → 0.10.1；README 版本与缺口表同步。
  证据：`npm test` → 125 PASS。
  原因：PATCH，仅文档与版本同步。
  影响：技能内容不变，无需重装。

### Added / Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 10:48 | 目标第 13 轮检查 | macOS job 49961512910 仍 queued；改用查后续 run 而非继续等 |
| 2026-12-17 10:49 | run 49963010729 的 macOS job success | job 154002594050：Darwin / macos-26-arm64 / Node 20.20.2；check 24 + test 125 + test:install 25 PASS |
| 2026-12-17 10:50 | 补录 4n、更新缺口表、发版 | 缺口 macOS → ✅ 脚本层已实测 |

### 回退机制

- 三件套：tag `v0.10.1`、GitHub release、附件 `dsh-agency-agents-0.10.1.tgz`。
- 回退到 v0.10.0：`git checkout v0.10.0`（技能内容相同，无需重装）。

### 验证

```text
macOS CI job 154002594050 -> success (Darwin, macos-26-arm64, Node 20.20.2)
npm run check  -> PASS 24 checks（macOS）
npm test       -> PASS 125 checks（macOS）
npm run test:install -> PASS 25 checks（macOS）
```

### 已知缺口

- macOS 桌面客户端（dsh GUI）交互未实测（CI 只覆盖脚本层）。
- 自动选角是提示词规则，已实测 5 个样本。
## [0.10.0] - 2026-12-17

### 这一版改变了什么行为

CI 从单一 `ubuntu-latest` 改为 `matrix: [ubuntu-latest, macos-latest]`，每次 push / PR 都在 Linux 与 macOS 两个真实 runner 上跑 `npm run check`、`npm test`、`npm run test:install`。目的：补齐长期挂着的「macOS 未实测」缺口。技能内容不变。

### Added

- `.github/workflows/ci.yml` 增加 `strategy.matrix.os = [ubuntu-latest, macos-latest]`、`fail-fast: false`，并加 `Runtime` 步骤打印 `uname -s` 与 node 版本以留平台证据。
  证据：本段随 commit 推送后由 GitHub Actions 在 macos-latest 实际执行；首次运行结论记入 `docs/VERIFICATION.md` 4n。
  原因：目标长期缺口 macOS 未实测；本机仅 Windows + WSL，无法本机造出 macOS。
  影响：每个平台独立跑门禁，任一平台失败即 CI 红。

### Changed

- `package.json` version 0.9.1 → 0.10.0；README 缺口表 Linux 行更新、macOS 行新增。
  证据：`npm test` → 125 PASS（版本一致性门禁通过）。
  原因：新增 CI 平台覆盖属于 MINOR。
  影响：已安装技能内容不变，无需重装。

### Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 10:38 | 目标第 12 轮状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；CI 仅 ubuntu-latest，macOS 缺口仍挂 |
| 2026-12-17 10:39 | CI 改 matrix 增加 macos-latest | 待本轮 push 后由 GitHub Actions 实测确认 |

### 回退机制

- 三件套：tag `v0.10.0`、GitHub release、附件 `dsh-agency-agents-0.10.0.tgz`。
- 回退到 v0.9.1：`git checkout v0.9.1`（CI 恢复单平台）；技能内容相同，无需重装。

### 验证

```text
npm run check         -> PASS 24 checks
npm test              -> PASS 125 checks
npm run test:install  -> PASS 25 checks
CI matrix             -> ubuntu-latest + macos-latest（见本轮 VERIFICATION 4n）
```

### 已知缺口

- macOS 本机交互未实测（CI runner 覆盖脚本层；本机无 macOS）。
- 自动选角是提示词规则，已实测 5 个样本。
## [0.9.1] - 2026-12-17

### 这一版改变了什么行为

无对外技能行为变化：修复 3 处元数据/门禁不一致。`npm run check` 改为 `node scripts/verify.mjs --selfcheck`，自动覆盖 `scripts/` 下全部 7 个 `.mjs`（此前硬编码 5 个，漏掉 `check-dsh.mjs` 与 `test-install.mjs`）；`package.json` description 从 `0.3.0-rc.2（待复验）` 更正为 `0.3.0-rc.3`；`docs/dsh-compat.json` 的 `checks` 从 10 更新为 11（与 check-dsh 当前项数一致）。

### Fixed

- `npm run check` 只检查 5 个脚本，README 却声称 7 个；改为走 `verify --selfcheck`（内部 `readdirSync(scripts/*.mjs)` + `node --check`，新增脚本自动纳入）。
  证据：改动前 `package.json` check 命令硬编码 build/verify/install/sync-upstream/release 共 5 个，`scripts/` 实际有 7 个；改动后 `npm run check` 输出 `verify: PASS — 24 checks`（selfcheck 段：3 项基础 + 7 脚本×3 项，其中每项脚本含 `node --check` 语法检查）。
  原因：v0.5.0 加 `check-dsh.mjs`、v0.3.0 加 `test-install.mjs` 时未同步 check 命令，README 已按 7 个描述，形成文档与行为不一致。
  影响：语法门禁以后自动覆盖新脚本，不再需要手动维护脚本清单。
- `package.json` description 的实测 DSH 版本过期（`0.3.0-rc.2（待复验）`）→ `0.3.0-rc.3`。
  证据：`dsh --version` → `0.3.0-rc.3`；VERIFICATION 4 节已实测 rc.3。
  原因：rc.3 实测通过后未回写 description。
- `docs/dsh-compat.json` 记录 `checks:10`，check-dsh 当前为 11 项；重新 `--record` 更新为 11。
  证据：`node scripts/check-dsh.mjs --record` 后 compat 记录 `checks:11`。

### Changed

- `package.json` version 0.9.0 → 0.9.1；README check 命令说明同步。
  证据：`npm test` → 125 PASS；`npm run test:install` → 25 PASS。
  原因：PATCH，元数据一致性修复。
  影响：技能内容不变，无需重装。

### Added / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 10:38 | 目标第 11 轮状态检查 | 发现 3 处不一致：check 只跑 5/7 脚本、description rc.2 过期、compat checks 10≠11 |
| 2026-12-17 10:39 | check 改走 verify --selfcheck；修 description；--record 更新 compat | check 覆盖 7 脚本；compat checks=11 |

### 回退机制

- 三件套：tag `v0.9.1`、GitHub release、附件 `dsh-agency-agents-0.9.1.tgz`。
- 回退到 v0.9.0：`git checkout v0.9.0`（技能内容相同，无需重装）。

### 验证

```text
npm run check         -> PASS 24 checks（自动覆盖 scripts/ 下 7 个 .mjs 的语法/依赖/生命周期/网络）
npm test              -> PASS 125 checks
npm run test:install  -> PASS 25 checks
npm run check:dsh     -> PASS 11 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- macOS 未实测。
- 自动选角是提示词规则，已实测 5 个样本。
## [0.9.0] - 2026-12-17

### 这一版改变了什么行为

`SKILL.md` 新增「多角色协作」规则（跨部门任务最多选 2 个角色：主角色 + 副角色，标注方式、subagent 隔离、交接模板指引）；`check-dsh` 报告新增技能体积指标（`descriptionChars`、`referenceFiles`、`referenceBytes`）。

### Added

- `SKILL.md`「多角色协作」段：最多 2 个角色、主/副角色读序、`（使用 agency-roster：<主> + <副>）` 标注、subagent 隔离、`references/strategy/coordination/handoff-templates.md` 与 `references/strategy/playbooks/` 指引。
  证据：headless 实测：安全审计 + API 文档任务 → 读 routing.md → grep index.md → 读 `application-security-engineer.md` + `technical-writer.md` → `ROLES=application-security-engineer, technical-writer`（VERIFICATION 4m）。
  原因：上一版规则只覆盖单角色；跨部门任务需要明确角色组合上限与顺序。
  影响：跨部门任务有明确的选角上限与读序。
- `check-dsh.mjs` 报告新增 `descriptionChars`、`referenceFiles`、`referenceBytes`（当前 228 字符 / 321 文件 / 4,480,690 字节），用于记录技能目录与体积基线。
  证据：`node scripts/check-dsh.mjs` 输出包含上述字段。
  原因：长期兼容需要可对比的 catalog 占用基线。
  影响：仅报告字段，不改变检查项数（仍 11 项）。

### Changed

- `package.json` version 0.8.0 → 0.9.0；README 新增多角色协作说明。
  证据：`npm test` → `verify: PASS — 125 checks`。
  原因：技能内容变化属于 MINOR。
  影响：已安装用户需重装才能拿到新 SKILL.md。

### Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 10:30 | 目标第 9 轮状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；verify 125；test:install 25；check:dsh 11 PASS |
| 2026-12-17 10:31 | SKILL.md 加多角色协作段；check-dsh 加体积指标 | 重建成功；verify 125 PASS；descriptionChars=228、referenceFiles=321、referenceBytes=4480690 |
| 2026-12-17 10:33 | headless 多角色实测 | 读 routing.md → grep index.md → 读 2 个角色 → ROLES=application-security-engineer, technical-writer |

### 回退机制

- 三件套：tag `v0.9.0`、GitHub release、附件 `dsh-agency-agents-0.9.0.tgz`。
- 回退到 v0.8.0：`git checkout v0.8.0 && node scripts/install.mjs --scope user`。
- 回退前检查：无 state.json，无状态兼容性问题。

### 验证

```text
npm run check         -> PASS（7 个脚本语法）
npm test              -> PASS 125 checks
npm run test:install  -> PASS 25 checks
npm run check:dsh     -> PASS 11 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- macOS 未实测。
- 自动选角是提示词规则，已实测 5 个样本（code-reviewer、application-security-engineer、technical-writer、多角色组合）。
- routing.json 需随上游 slug 变化维护（verify 会拦截失效 slug）。
## [0.8.0] - 2026-12-17

### 这一版改变了什么行为

新增 `references/routing.md`：37 条「常见任务 → 候选角色」路由表（由 `scripts/routing.json` 生成，78 个 slug 全部校验存在于 lock）。`SKILL.md` 自动选角第 1 步改为「先看路由表，没命中再 grep 扁平索引」。

### Added

- `scripts/routing.json` + `references/routing.md`：37 条路由、78 个 slug；覆盖代码审查/前端/后端/数据库/安全/合规/事故/DevOps/移动/测试/文档/产品/项目/财务/销售/营销/SEO/游戏/AI/Prompt/数据/设计/研究/Git/支付/搜索/i18n/隐私/嵌入式/多代理等。
  证据：`node scripts/build.mjs` 生成；`npm test` → 125 PASS（新增 5 项：routing.md 存在、routing.json 可解析、行数一致、slug 存在于 lock、routing.md 含全部 slug）。
  原因：用户要求继续强化自动选角；grep 索引仍需模型自己想关键词，路由表给出起点。
  影响：常见任务一步命中候选 slug。
- `SKILL.md` 自动选角第 1 步：先 `references/routing.md`，没命中再 `references/index.md`。
  证据：headless 实测：不点名角色 → `read references/routing.md` → grep index.md → `read technical-writer.md` → `ROLE=technical-writer`（VERIFICATION 4l）。

### Changed

- `package.json` version 0.7.1 → 0.8.0；README 测试现状（125 checks、内容 98 项）、自动选角说明同步。
  证据：`npm test` → `verify: PASS — 125 checks`。
  原因：新增路由表属于 MINOR。
  影响：已安装用户需重装才能拿到 routing.md。

### Fixed / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 10:25 | 目标第 8 轮状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；verify 120；test:install 25；CI success |
| 2026-12-17 10:27 | 新增 routing.json（37 条）并生成 routing.md | 78 个 slug 全部存在于 lock；verify 125 PASS |
| 2026-12-17 10:29 | 安装 + headless 实测 | read routing.md → grep index.md → read technical-writer.md → ROLE=technical-writer |

### 回退机制

- 三件套：tag `v0.8.0`、GitHub release、附件 `dsh-agency-agents-0.8.0.tgz`。
- 回退到 v0.7.1：`git checkout v0.7.1 && node scripts/install.mjs --scope user`。
- 回退前检查：无 state.json，无状态兼容性问题。

### 验证

```text
npm run check         -> PASS（7 个脚本语法）
npm test              -> PASS 125 checks
npm run test:install  -> PASS 25 checks
npm run check:dsh     -> PASS 11 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- macOS 未实测。
- 自动选角是提示词规则，已实测 4 个样本（code-reviewer、application-security-engineer、technical-writer）。
- routing.json 需随上游 slug 变化维护（verify 会拦截失效 slug）。
## [0.7.1] - 2026-12-17

### 这一版改变了什么行为

无对外行为变化：`test-install.mjs` 的 dry-run 文件数断言从硬编码 `320` 改为读取源目录实际文件数（现为 321，含新增 `references/index.md`）。

### Fixed

- `test-install.mjs` 在 CI 上失败：`FAIL dry-run 报告 files=320`（实际 321）。
  证据：v0.7.0 CI run 49954916047 的 `Install script behavior tests` 步骤：`test-install: FAIL — 1 failed / 24 passed`；修复后本地 `test-install: PASS — 25 checks`。
  原因：v0.7.0 新增 `references/index.md` 使安装文件数 320 → 321，测试里写死了 320。
  影响：只影响测试，不影响安装行为。

### Changed

- `package.json` version 0.7.0 → 0.7.1；README 版本同步。
  证据：`npm test` → 120 PASS；`npm run test:install` → 25 PASS。
  原因：PATCH。
  影响：技能内容不变。

### Added / Removed / Deprecated / Security / Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 09:56 | 发布 v0.7.0 后 CI 失败 | run 49954916047：`FAIL dry-run 报告 files=320`（实际 321） |
| 2026-12-17 09:57 | 把断言改为读源目录文件数 | 本地 test:install 25 PASS；verify 120 PASS |

### 回退机制

- 三件套：tag `v0.7.1`、GitHub release、附件 `dsh-agency-agents-0.7.1.tgz`。
- 回退到 v0.7.0：`git checkout v0.7.0 && node scripts/install.mjs --scope user`（技能内容相同）。

### 验证

```text
npm test              -> PASS 120 checks
npm run test:install  -> PASS 25 checks
```

### 已知缺口

- 同 v0.7.0：macOS 未实测；自动选角是提示词规则。
## [0.7.0] - 2026-12-17

### 这一版改变了什么行为

新增 `references/index.md`：283 行扁平索引（slug / 角色 / 部门 / 摘要 / 文件），模型用一次 `grep` 关键词即可定位候选角色；`SKILL.md` 自动选角第 1 步改为「grep 扁平索引」，并增加「跨领域最多选 2 个角色」规则。

### Added

- `references/index.md`：283 行扁平索引，链接指向 `agents/<division>/<slug>.md`。
  证据：`node scripts/build.mjs` 生成；`npm test` → 120 PASS（新增 5 项：index 存在、行数 283、全部 slug、链接可解析、链接数 283）。
  原因：此前要逐部门打开 18 个索引文件才能找角色；扁平索引一次 grep 即可。
  影响：选角步骤更短，模型不必猜部门。
- `SKILL.md` 自动选角规则更新：第 1 步 grep `references/index.md`；第 2 步「跨领域最多选 2 个角色」。
  证据：headless 实测：不点名角色 → `grep references/index.md` → `read security.md` → `ROLE=application-security-engineer`（VERIFICATION 4k）。
  原因：用户要求继续强化自动选角。

### Changed

- `package.json` version 0.6.0 → 0.7.0；README 测试现状（120 checks、内容 93 项）、自动选角说明同步。
  证据：`npm test` → `verify: PASS — 120 checks`。
  原因：新增扁平索引属于 MINOR。
  影响：已安装用户需重装才能拿到 index.md。

### Fixed

（无）

### Removed

（无）

### Deprecated

（无）

### Security

（无）

### Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 09:54 | 用户说「继续强化」 | 方向：给自动选角加扁平索引，减少逐部门查找 |
| 2026-12-17 09:55 | build.mjs 生成 references/index.md；SKILL.md 自动选角改 grep 索引 | 重建成功；verify 120 PASS |
| 2026-12-17 09:56 | 安装 + headless 实测 | 模型 grep index.md → read security.md → ROLE=application-security-engineer |

### 回退机制

- 三件套：tag `v0.7.0`、GitHub release、附件 `dsh-agency-agents-0.7.0.tgz`。
- 回退到 v0.6.0：`git checkout v0.6.0 && node scripts/install.mjs --scope user`。
- 回退前检查：无 state.json，无状态兼容性问题。

### 验证

```text
npm run check         -> PASS（7 个脚本语法）
npm test              -> PASS 120 checks
npm run test:install  -> PASS 25 checks
npm run check:dsh     -> PASS 11 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- macOS 未实测。
- 自动选角仍是提示词规则，不保证每次都对；已实测 2 个样本（code-reviewer、application-security-engineer）。
## [0.6.0] - 2026-12-17

### 这一版改变了什么行为

`SKILL.md` 新增「自动选角」规则（任务 → 部门表 + 4 步选角流程 + 不选角情形）；技能 description 扩写为「当任务需要某领域专家视角…用户没点名角色时按自动选角规则自己选」。模型在相关任务里会自己加载技能并选角色，不需要用户输入 `/agency-roster` 或角色名。

### Added

- `SKILL.md`「自动选角（用户没点名角色时）」段：任务→部门表（engineering / security / design / marketing / testing / product / project-management / finance / sales / game-development / academic / research / specialized）、4 步流程、回复开头标注 `（使用 agency-roster：<slug>）`、不选角情形（闲聊/单步问答/用户说不需要）。
  证据：`node scripts/build.mjs` 重建后 SKILL.md 含该段；`npm test` → 115 PASS。
  原因：用户问「技能无法做到自己根据会话选择角色吗」；原 SKILL.md 只有部门表，没有「未点名时怎么选」的规则。
  影响：模型有明确的选角依据，不再靠猜部门名。
- 技能 description 扩写：增加「当任务需要某领域专家视角」「用户没点名角色时按 SKILL.md 的自动选角规则自己选」。
  证据：本会话安装后 catalog 中 `agency-roster` 描述已更新（见会话 system 提示）。
  原因：原 description 只覆盖「用户点名角色 / 要求以专家角色工作」，对「用户没说角色但任务需要专家」触发不够。

### Changed

- `package.json` version 0.5.0 → 0.6.0；README 新增「自动选角」说明。
  证据：`npm test` → `verify: PASS — 115 checks`。
  原因：技能内容/行为变化属于 MINOR。
  影响：已安装用户需重装（`node scripts/install.mjs --scope user`）才能拿到新 SKILL.md。

### Fixed

（无）

### Removed

（无）

### Deprecated

（无）

### Security

（无）

### Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 09:49 | 用户问：技能无法自己根据会话选角色吗 | 检查 SKILL.md：只有部门表，没有未点名时的选角规则 |
| 2026-12-17 09:50 | 在 build.mjs 加「自动选角」段并扩写 description | 重建成功；verify 115 PASS |
| 2026-12-17 09:51 | 安装到用户级 + headless 自动选角实测 | 不点名角色：模型自动 skill(agency-roster) → grep engineering 索引 → ROLE=code-reviewer |

### 回退机制

- 三件套：tag `v0.6.0`、GitHub release、附件 `dsh-agency-agents-0.6.0.tgz`。
- 回退到 v0.5.0：`git checkout v0.5.0 && node scripts/install.mjs --scope user`；旧版 SKILL.md 无自动选角段。
- 回退前检查：无 state.json，无状态兼容性问题。

### 验证

```text
npm run check         -> PASS（7 个脚本语法）
npm test              -> PASS 115 checks
npm run test:install  -> PASS 25 checks
npm run check:dsh     -> PASS 11 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- macOS 未实测。
- 自动选角是提示词规则，不保证模型每次都对；已实测 1 个样本（code-reviewer）。
## [0.5.0] - 2026-12-17

### 这一版改变了什么行为

`check-dsh.mjs` 改为按 DSH 优先级扫描 4 个技能根（project `.dsh/skills` 100 → project `.agents/skills` 200 → user `$DSH_HOME/skills` 400 → user `~/.agents/skills` 500），报告生效根与被覆盖的根；新增 `--cwd <dir>` 指定项目目录。检查数 10 → 11。技能内容不变。

### Added

- `check-dsh.mjs` 多根扫描：`effectiveRoot` 与 `shadowedRoots` 字段；`--cwd` 参数。
  证据：`node scripts/check-dsh.mjs` → 11 checks PASS，`effectiveRoot` rank 400；临时项目 `--scope project` 安装后 `--cwd <项目>` → `effectiveRoot` rank 100、`shadowedRoots` 含 rank 400。
  原因：此前只检查 `$DSH_HOME/skills` 一个根；项目级安装（rank 100）存在时会被误判为「未安装」，也无法发现同名技能的覆盖关系。
  影响：同一技能装在多个根时，输出能指出实际生效的是哪个。

### Changed

- `package.json` version 0.4.1 → 0.5.0；README 测试现状表（DSH 兼容 11 项）、版本同步。
  证据：`npm test` → `verify: PASS — 115 checks`。
  原因：新增多根机制属于 MINOR。
  影响：旧安装不受影响。

### Fixed

（无）

### Removed

（无）

### Deprecated

（无）

### Security

（无）

### Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 09:46 | 目标第 7 轮：状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；check:dsh 10 PASS；verify 115；test:install 25 |
| 2026-12-17 09:47 | check-dsh 加多根扫描（中断后已恢复并验证） | 11 checks PASS；项目级场景 effectiveRoot rank 100 / shadowed rank 400 |

### 回退机制

- 三件套：tag `v0.5.0`、GitHub release、附件 `dsh-agency-agents-0.5.0.tgz`。
- 回退到 v0.4.1：`git checkout v0.4.1 && node scripts/install.mjs --scope user`；技能内容相同。
- 回退前检查：无 state.json，无状态兼容性问题。

### 验证

```text
npm run check         -> PASS（7 个脚本语法）
npm test              -> PASS 115 checks
npm run test:install  -> PASS 25 checks
npm run check:dsh     -> PASS 11 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- macOS 未实测。
- 用户手输 `/agency-roster` 未单独逐字验证（headless 自动加载已实测，见 VERIFICATION 4b）。
## [0.4.1] - 2026-12-17

### 这一版改变了什么行为

无对外行为变化：仅补充验证记录（项目级安装优先级实测）。技能内容、脚本行为不变。

### Added

- `docs/VERIFICATION.md` 4h：项目级安装（`--scope project`）在 headless 新会话中被 DSH 优先加载（`<项目>/.dsh/skills/agency-roster`，rank 100 覆盖用户级 rank 400）。
  证据：headless 事件 `skill(agency-roster)` → base directory 为项目目录 → `grep references/divisions/design.md` → `final: BASE=<项目>\.dsh\skills\agency-roster | SLUG=brand-guardian`。
  原因：v0.4.0 只测了用户级安装；项目级安装的优先级此前没有实测。
  影响：README 缺口表新增「项目级安装优先级 ✅ 已实测」。

### Changed

- `package.json` version 0.4.0 → 0.4.1；README 版本同步。
  证据：`npm test` → `verify: PASS — 115 checks`。
  原因：仅文档/验证变化，PATCH。
  影响：旧安装不受影响。

### Fixed

（无）

### Removed

（无）

### Deprecated

（无）

### Security

（无）

### Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 09:47 | 目标第 6 轮状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；check:dsh 10 PASS；verify 115；test:install 25 |
| 2026-12-17 09:48 | 项目级安装 + headless 端到端 | base directory 为项目 `.dsh/skills/agency-roster`；SLUG=brand-guardian |

### 回退机制

- 三件套：tag `v0.4.1`、GitHub release、附件 `dsh-agency-agents-0.4.1.tgz`。
- 回退到 v0.4.0：`git checkout v0.4.0 && node scripts/install.mjs --scope user`；技能内容相同。
- 回退前检查：无 state.json，无状态兼容性问题。

### 验证

```text
npm run check         -> PASS（7 个脚本语法）
npm test              -> PASS 115 checks
npm run test:install  -> PASS 25 checks
npm run check:dsh     -> PASS 10 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- macOS 未实测。
- 用户手输 `/agency-roster` 未单独逐字验证（headless 自动加载已实测，见 VERIFICATION 4b）。
## [0.4.0] - 2026-12-17

### 这一版改变了什么行为

`install.mjs` 新增 `DSH_SKILLS_DIR` 环境变量支持：设置后直接安装到该目录，优先于 `--scope` 默认与 `DSH_HOME`（`--dest` 仍最优先），与上游 `install.sh` 的约定一致。技能内容不变。

### Added

- `install.mjs` 读取 `DSH_SKILLS_DIR`。
  证据：`node scripts/test-install.mjs` → `test-install: PASS — 25 checks`（新增 3 项：DSH_SKILLS_DIR 安装、优先于 DSH_HOME、references 完整）。
  原因：上游 `install.sh` 用 `DSH_SKILLS_DIR` 覆盖 `DSH_HOME`；此前本仓库只支持 `--dest` / `--scope`，与上游约定不一致。
  影响：`--dest` > `DSH_SKILLS_DIR` > scope 默认；不设该变量时行为不变。

### Changed

- `package.json` version 0.3.0 → 0.4.0；README 配置表、测试现状表（25 项）、开发命令（7 个脚本）同步。
  证据：`npm test` → `verify: PASS — 115 checks`。
  原因：新增环境变量属于 MINOR。
  影响：旧安装不受影响。

### Fixed

（无）

### Removed

（无）

### Deprecated

（无）

### Security

（无）

### Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 09:44 | 目标第 5 轮状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；check:dsh 10 PASS；verify 115 |
| 2026-12-17 09:45 | 尝试读取 DSH 安装目录核对技能加载源码 | 目录在文件系统视图中不可见（existsSync=false）；改由可执行证据确认，记录到 VERIFICATION 4g |
| 2026-12-17 09:46 | install.mjs 加 DSH_SKILLS_DIR 支持 | test:install 25 PASS |

### 回退机制

- 三件套：tag `v0.4.0`、GitHub release、附件 `dsh-agency-agents-0.4.0.tgz`。
- 回退到 v0.3.0：`git checkout v0.3.0 && node scripts/install.mjs --scope user`；技能内容相同。
- 回退前检查：无 state.json，无状态兼容性问题。

### 验证

```text
npm run check         -> PASS（7 个脚本语法）
npm test              -> PASS 115 checks
npm run test:install  -> PASS 25 checks
npm run check:dsh     -> PASS 10 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- macOS 未实测。
- 用户手输 `/agency-roster` 未单独逐字验证（headless 自动加载已实测，见 VERIFICATION 4b）。
- DSH 本体源码不可读，技能加载机制只能由可执行证据间接确认（见 VERIFICATION 4g）。
## [0.3.0] - 2026-12-17

### 这一版改变了什么行为

新增 `npm run test:install`（`scripts/test-install.mjs`）：把 install.mjs 的 7 种行为固化成 22 项回归测试，CI 每次 push 都跑。技能内容与安装脚本行为不变。

### Added

- `scripts/test-install.mjs`：22 项断言，覆盖 dry-run、首次安装、幂等、改动后备份、卸载、project scope、`DSH_HOME`。
  证据：`node scripts/test-install.mjs` → `test-install: PASS — 22 checks`；测试只写系统临时目录，`finally` 清理。
  原因：install.mjs 的幂等/备份/卸载此前只有手工验证，没有回归测试；CI 也不跑它。
  影响：改动 install.mjs 时 CI 会拦住破坏幂等或备份的修改。
- `.github/workflows/ci.yml` 新增一步 `npm run test:install`。

### Changed

- `package.json` version 0.2.1 → 0.3.0；README 版本、测试现状表新增「安装行为」行。
  证据：`npm test` → `verify: PASS — 115 checks`（112 → 115，新增脚本自检 3 项）。
  原因：新增脚本/机制按 SemVer 属 MINOR。
  影响：旧安装不受影响。

### Fixed

（无）

### Removed

（无）

### Deprecated

（无）

### Security

（无）

### Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 09:41 | 目标第 4 轮状态检查 | DSH 0.3.0-rc.3 未变；上游 dca2ec4；check:dsh PASS 10；verify 112 |
| 2026-12-17 09:42 | 新增 `scripts/test-install.mjs` | 首次跑 21/22（countFiles 实现有 bug，误判目录），修为 statSync 后 22 PASS |
| 2026-12-17 09:43 | 接入 CI 与 npm script | verify 115 PASS |

### 回退机制

- 三件套：tag `v0.3.0`、GitHub release、附件 `dsh-agency-agents-0.3.0.tgz`。
- 回退到 v0.2.1：`git checkout v0.2.1 && node scripts/install.mjs --scope user`；技能内容相同。
- 回退前检查：无 state.json，无状态兼容性问题。

### 验证

```text
npm run check         -> PASS（7 个脚本语法）
npm test              -> PASS 115 checks
npm run test:install  -> PASS 22 checks
npm run check:dsh     -> PASS 10 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- macOS 未实测。
- 用户手输 `/agency-roster` 未单独逐字验证（headless 自动加载已实测，见 VERIFICATION 4b）。
## [0.2.1] - 2026-12-17

### 这一版改变了什么行为

无对外行为变化：门禁更严格（版本一致性 + 兼容记录存在性），CI action 升级到 v5 消除弃用警告。技能内容不变。

### Added

- `verify.mjs` 新增 5 项一致性检查：README 版本 badge == package.json、README「当前版本」== package.json、CHANGELOG 顶部版本 == package.json、`docs/dsh-compat.json` 可解析且 schema 1、至少 1 条实测记录。
  证据：`npm test` → 107 → 112 checks。
  原因：版本号散落在 4 个文件，靠手改容易漂移；此前没有门禁。
  影响：改版本忘同步 README/CHANGELOG 会直接红。

### Changed

- `.github/workflows/ci.yml`、`upstream-watch.yml`：`actions/checkout@v4` → `@v5`，`actions/setup-node@v4` → `@v5`。
  证据：upstream-watch 手动触发 run 49952255925 的 annotation：Node.js 20 已弃用，v4 action 被强制运行在 Node 24。
  原因：消除 CI 弃用警告。
  影响：workflow 行为不变。

### Fixed

（无）

### Removed

（无）

### Deprecated

（无）

### Security

（无）

### Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 09:37 | 目标第 3 轮状态检查 | DSH 0.3.0-rc.3 未变；上游 dca2ec4；check:dsh PASS 10；verify 107 |
| 2026-12-17 09:37 | 手动触发 upstream-watch 验证工作流 | run 49952255925 success（9s）；发现 v4 action 的 Node 20 弃用警告 |
| 2026-12-17 09:40 | 加版本一致性门禁 5 项；action 升 v5 | verify 112 PASS |

### 回退机制

- 三件套：tag `v0.2.1`、GitHub release、附件 `dsh-agency-agents-0.2.1.tgz`。
- 回退到 v0.2.0：`git checkout v0.2.0 && node scripts/install.mjs --scope user`；技能内容相同。
- 回退前检查：无 state.json，无状态兼容性问题。

### 验证

```text
npm run check      -> PASS（6 个脚本语法）
npm test           -> PASS 112 checks
npm run check:dsh  -> PASS 10 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- macOS 未实测。
- 用户手输 `/agency-roster` 未单独逐字验证（headless 自动加载已实测，见 VERIFICATION 4b）。
## [0.2.0] - 2026-12-17

### 这一版改变了什么行为

新增 `npm run check:dsh`（`scripts/check-dsh.mjs`）：一条命令检查本机 DSH 版本、技能目录布局、已安装技能是否完整，并把实测过的 DSH 版本记录到 `docs/dsh-compat.json`；遇到未记录的新 DSH 版本时退出码 2，提醒重测。技能内容不变。

### Added

- `scripts/check-dsh.mjs`：10 项检查（`dsh --version`、技能根存在、`<skills>/<name>/SKILL.md` 一层结构、frontmatter name/description、18 部门索引、283 角色、与 `upstream.lock.json` 一致、无嵌套 SKILL.md），`--record` 写 `docs/dsh-compat.json`。
  证据：`node scripts/check-dsh.mjs` → `check-dsh: PASS — 10 checks · DSH 0.3.0-rc.3`（exit 0）；首次运行（无记录）→ `NEW_DSH_VERSION 0.3.0-rc.3`（exit 2）；`--record` 后 `docs/dsh-compat.json` 出现 `0.3.0-rc.3 / 2026-12-17 / result: pass`。
  原因：目标要求「每轮检查 DSH 技能布局/加载机制是否有变化」，此前靠手敲命令，没有可执行件和版本记录。
  影响：新 DSH 版本会被退出码 2 标出，提醒按 `docs/RELEASE.md` 重测；旧版本仍可用。
- `docs/dsh-compat.json`：实测兼容的 DSH 版本表（schema 1，`tested[]`）。
- `package.json` script `check:dsh`。

### Changed

- `package.json` version 0.1.1 → 0.2.0；README 版本、测试现状表（107 项、6 脚本、供应链 21 项）同步。
  证据：`npm test` → `verify: PASS — 107 checks`（v0.1.1 为 104，新增脚本自检 3 项）。
  原因：新增脚本属于 MINOR；selfcheck 会扫描 scripts 目录，所以总检查数 +3。
  影响：旧安装不受影响。

### Fixed

- `check-dsh.mjs` 在 Windows 上不再触发 Node DEP0190 警告：改为 `cmd.exe /c dsh --version` 调用，不再用 `shell: true` + args。
  证据：修复后运行无 DeprecationWarning 输出。
  原因：`spawnSync('dsh', ['--version'], { shell: true })` 在 Node 24 上警告「args + shell 不转义」。
  影响：只影响 Windows 上的调用方式，行为相同。

### Removed

（无）

### Deprecated

（无）

### Security

（无）

### Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 09:35 | 目标第 2 轮：检查 DSH 版本、上游、门禁、CI | DSH 0.3.0-rc.3 未变；上游 dca2ec4 无更新；verify 104 PASS；GitHub Actions `ci` 两次运行（v0.1.0 / v0.1.1）均 success |
| 2026-12-17 09:36 | 新增 `check-dsh.mjs`：把「每轮检查」做成一条命令 | 10 项 PASS；无记录时 exit 2 提醒新版本；`--record` 写 `docs/dsh-compat.json` |
| 2026-12-17 09:38 | 修 Windows DEP0190 警告（shell:true + args） | 运行无警告 |
| 2026-12-17 09:39 | WSL 复跑 verify | `verify: PASS — 107 checks` |

### 回退机制

- 三件套：tag `v0.2.0`、GitHub release、附件 `dsh-agency-agents-0.2.0.tgz`。
- 回退到 v0.1.1：`git checkout v0.1.1 && node scripts/install.mjs --scope user`；技能内容相同。
- 回退前检查：无 state.json，无状态兼容性问题。

### 验证

```text
npm run check      -> PASS（6 个脚本语法）
npm test           -> PASS 107 checks
npm run check:dsh  -> PASS 10 checks · DSH 0.3.0-rc.3
```

### 已知缺口

- macOS 未实测。
- `check:dsh` 只检查文件布局与 frontmatter，不做模型侧加载（加载需 headless 端到端，见 `docs/VERIFICATION.md` 4b）。
## [0.1.1] - 2026-12-17

### 这一版改变了什么行为

无对外行为变化：技能内容、文件布局、脚本行为与 v0.1.0 完全一致；仅补充验证记录与文档（PATCH）。

### Added

- `docs/VERIFICATION.md` 新增 4b（全新会话 headless 端到端）、4c（WSL2 Ubuntu 跨平台）、4d（DSH 版本检查）。
  证据：headless 事件序列 `skill(agency-roster)` → `grep references/divisions/engineering.md` → `read references/agents/engineering/frontend-developer.md` → `ROLE=Frontend Developer Agent Personality`；WSL 下 `verify: PASS — 104 checks`、`install: OK ... (files=320)`、`build: OK divisions=18 agents=283 strategyFiles=17`。
  原因：v0.1.0 的缺口表列了「全新会话 / 模型自动选择 / Linux 未实测」。
  影响：缺口表对应行改为 ✅ 已实测；macOS 仍未实测。
- `docs/TIMELINE.md` 追加 2026-12-17 目标第 1 轮的决定记录。

### Changed

- `package.json` version 0.1.0 → 0.1.1；README 版本 badge 与「当前版本」同步。
  证据：`package.json`、`README.md`；`npm test` PASS 104。
  原因：按 SemVer，仅文档/验证变化是 PATCH。
  影响：技能内容不变，已安装用户无需重装。

### Fixed

（无）

### Removed

（无）

### Deprecated

（无）

### Security

（无）

### Performance

（无）

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 09:30 | 目标第 1 轮：检查 DSH 版本与上游 | DSH 0.3.0-rc.3（未变）；上游 `sync: up to date dca2ec4`；`verify: PASS — 104 checks` |
| 2026-12-17 09:31 | 用 `dsh --profile headless` 做全新会话端到端 | 首次失败 `MISSING_CREDENTIAL`（headless 禁用 credentials 服务、默认 deepseek-official 无 key） |
| 2026-12-17 09:33 | 用 `--patch` 临时 overlay 指向本地网关 `workbuddy-global` 路由重跑 | 成功：skill → grep 索引 → read 角色 → 正确输出；session-8f5d1c06 |
| 2026-12-17 09:36 | WSL2 Ubuntu 无 Node → 下载 Node 24.16.0 linux-x64 | verify 104 / layout 6 / install / uninstall / build 全通过 |

### 回退机制

- 三件套：tag `v0.1.1`、GitHub release、附件 `dsh-agency-agents-0.1.1.tgz`。
- 回退到 v0.1.0：`git checkout v0.1.0 && node scripts/install.mjs --scope user`；或下载 v0.1.0 的 release 附件。技能内容两者相同。
- 回退前检查：无 state.json，无状态兼容性问题。

### 验证

```text
npm run check -> PASS（5 个脚本语法）
npm test      -> PASS 104 checks
```

### 已知缺口

- macOS 未实测。
- 用户手动输入 `/agency-roster` 未单独逐字验证（与 headless 自动加载同一入口）。
- 无 UI，无截图。
## [0.1.0] - 2026-12-17

### 这一版改变了什么行为

首次发布：把上游 `msitarzewski/agency-agents`（commit `dca2ec4`，2026-12-03）的 283 个角色、18 个部门、17 个 strategy 文件聚合成 **1 个 DSH 技能** `agency-roster`。

### Added

- `skills/agency-roster/SKILL.md`：唯一技能入口，含 18 个部门索引表与使用步骤。
  证据：`skills/agency-roster/SKILL.md`；`node scripts/verify.mjs --layout` PASS 6。
  原因：上游原生 `--tool dsh` 生成 283 个技能，description 合计 63,437 字符常驻 catalog。
  影响：catalog 只增 1 条 description；角色正文按需 read。
- `references/agents/<division>/<slug>.md`：283 个角色原文，逐文件 sha256 与上游一致。
  证据：`upstream.lock.json` 的 `agents[].sha256`；`npm test` 断言 283 个哈希一致。
  原因：原文保留便于追溯与换框架复用。
  影响：仓库体积约 4.2 MB（283 个 md + strategy）。
- `references/divisions/<division>.md`：18 个部门索引（slug、名字、摘要、相对链接）。
  证据：`npm test` 断言每个索引包含本部门全部 slug 且链接可解析。
  原因：模型先在索引里定位，再读单个角色。
  影响：一次索引读取 < 30 KB。
- `scripts/build.mjs`：从上游生成技能包与 `upstream.lock.json`。
  证据：`node scripts/build.mjs --upstream work/tmp/agency-agents` 输出 `build: OK divisions=18 agents=283 strategyFiles=17`。
  原因：手工复制不可复现。
  影响：更新上游只需一条命令。
- `scripts/install.mjs`：安装 / 卸载到 DSH 技能目录，幂等，旧版自动备份。
  证据：`node scripts/install.mjs --scope user --dry-run` 输出计划；实际安装输出 `install: OK agency-roster v0.1.0 -> ...`。
  原因：DSH 技能目录约定（`~/.dsh/skills/<name>/SKILL.md`）。
  影响：卸载后可回退到备份目录。
- `scripts/sync-upstream.mjs`：拉取上游并重建；`--check-only` 只比较 commit（退出码 2 = 有更新）。
  证据：`node scripts/sync-upstream.mjs --check-only` 输出 `sync: up to date dca2ec4...`。
  原因：长期维护需要定时检查上游。
  影响：GitHub Actions 每周一检查，发现更新开 issue。
- `scripts/release.mjs`：commit → tag → push → 附件 → GitHub release，幂等。
  证据：本轮运行输出 `release: OK v0.1.0 <url>`。
  原因：模板要求 tag + release + 附件三件套。
  影响：每次发布可回退。
- `.github/workflows/ci.yml`、`upstream-watch.yml`。
  证据：文件存在；`npm run check` / `npm test` 本地通过。
  原因：门禁在 CI 上复跑。
  影响：PR 红着不能合并。

### Changed

（无）

### Fixed

（无）

### Removed

（无）

### Deprecated

（无）

### Security

（无）

### Performance

- catalog 成本：283 条 description（63,437 字符）→ 1 条 description（约 200 字符）。
  证据：`skills/agency-roster/SKILL.md` frontmatter 长度；`npm test` 断言 description ≤ 1024 字符。
  原因：DSH 的每个技能 description 常驻会话 catalog。
  影响：每轮固定上下文开销从约 1.6 万 token [推断] 降到约 50 token [推断]。

### 时间线

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 2026-12-17 08:52 | 研究上游，只回答「能不能搬 / 插件还是技能」 | 结论：能搬、用技能；283 条 description 合计 63,437 字符 |
| 2026-12-17 09:09 | 用户下令落实：DSH 专用、开源发布、注明对标、可更新、设长期目标 | 建独立仓库 `dsh-agency-agents/`，不动上游 |
| 2026-12-17 09:15 | 选定形态：1 个技能 + 18 部门索引 + 283 角色 references | 见 `docs/DESIGN.md` 对照表 |
| 2026-12-17 09:17 | `build.mjs` 生成 283 agents / 18 divisions / 17 strategy | `build: OK divisions=18 agents=283 strategyFiles=17` |
| 2026-12-17 09:20 | 门禁脚本：内容 / layout / selfcheck | `verify --layout` PASS 6；`verify --selfcheck` PASS 18 |
| 2026-12-17 09:22 | sync 的 check-only 未克隆分支改用 `git ls-remote` | 无需先 clone 即可比较上游 |

### 回退机制

- 三件套：tag `v0.1.0`、GitHub release、附件 `dsh-agency-agents-0.1.0.tgz`。
- 回退三条路：
  1. 卸载：`node scripts/install.mjs --uninstall`（旧版备份在 `~/.dsh/.agency-agents-backups/<时间戳>/`）。
  2. 从 release 附件装：下载 `dsh-agency-agents-0.1.0.tgz`，解压后把 `skills/agency-roster/` 拷到 `~/.dsh/skills/`。
  3. 从源码：`git checkout v0.1.0 && node scripts/install.mjs --scope user`。
- 回退前检查：本仓库没有 state.json，无状态兼容性问题。
- 回退后验证：新会话里 `/agency-roster` 能加载；`node scripts/install.mjs --dry-run` 报告将安装的版本。

### 验证

```text
npm run check      -> PASS（5 个脚本语法）
npm test           -> PASS 102 checks（内容 + 布局 + 供应链）
```
完整输出见 `docs/VERIFICATION.md`。

### 已知缺口

- 技能热加载已实测（安装后本会话 catalog 出现 `agency-roster`，`skill` 加载成功）；全新会话 `/agency-roster` 手动调用与模型自动选择的端到端行为未实测。
- Windows 以外的系统未实测。
- 无 UI，因此没有截图。

## 交付记录

| 日期 | 版本 | 按模板交付 | 备注 |
|---|---|---|---|
| 2026-12-17 | **v0.1.0** | 12 步（截图项因无 UI 不适用，已在缺口表标注） | 首次发布；上游 dca2ec4 |
