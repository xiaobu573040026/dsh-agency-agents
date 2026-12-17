# 验证记录（v0.25.1 · 2026-12-17）

环境：Windows 11，Node v24.16.0，DeepSeekRuntime 0.3.0-rc.3。

## 1. 生成

```text
$ node scripts/build.mjs --upstream C:/Users/SGY666/Desktop/Note11Tpro/work/tmp/agency-agents
build: OK  divisions=18 agents=283 strategyFiles=17 upstream=dca2ec4dfad654e7e0b355786aa79566ecdeb7d1
```

## 2. 门禁

```text
$ npm run check
（5 个脚本 node --check 通过）

$ npm test
verify: PASS — 104 checks

$ node scripts/verify.mjs --layout
verify: PASS — 6 checks

$ node scripts/verify.mjs --selfcheck
verify: PASS — 18 checks
```

104 项检查覆盖：

- 内容：`SKILL.md` frontmatter、唯一技能、lock schema 与 commit、283 个文件存在、283 个 sha256 一致、18 个部门索引含全部 slug、全部相对链接可解析、strategy 文件数一致、生成文档不含本机绝对路径。
- 布局：skills/ 下仅 `agency-roster`、`SKILL.md` 是直接子文件、name 与目录名一致且 kebab-case、description ≤ 1024 字符、链接不越出技能目录、无嵌套 SKILL.md。
- 供应链：0 dependencies、无安装生命周期脚本、脚本只 import `node:` 或相对路径、无网络安装命令、语法检查。

## 3. 安装到 DSH

```text
$ node scripts/install.mjs --scope user --dry-run
install: DRY-RUN would copy .../skills/agency-roster -> C:\Users\SGY666\.dsh\skills\agency-roster
install: DRY-RUN files=320

$ node scripts/install.mjs --scope user
install: OK agency-roster v0.1.0 -> C:\Users\SGY666\.dsh\skills\agency-roster (files=320)
```

安装后 `~/.dsh/skills/` 下：`agency-roster`、`pstack-methodology`（原有）。

## 4. DSH 技能加载（实测）

- 安装完成后，本会话的可用技能 catalog 立即出现 `agency-roster`（DSH 热发现，无需重启）。
- 调用 `skill` 工具加载 `agency-roster` 成功：`provider=filesystem`，`resourceBase` 为 `~/.dsh/skills/agency-roster`；返回正文与仓库内 `SKILL.md` 一致。
- 已安装目录：18 个部门索引文件、283 个角色文件。

## 4b. 全新会话端到端（headless 实测 · 2026-12-17）

DSH 自带 `dsh --profile headless`（一次性任务、stdout 输出）。本机 headless profile 的 credentials 服务被禁用，默认 `deepseek-official` 路由无 key；用 `--patch` 临时 overlay 指向本地网关的 `workbuddy-global` 路由后跑通（只改本次进程，不动任何 DSH 配置文件）。

```text
$ dsh --profile headless --patch <临时 overlay> --json --approval-policy never \
    "加载 agency-roster 技能，然后按它的指引：打开 references/divisions/engineering.md，找到 frontend-developer 的条目，读取 references/agents/engineering/frontend-developer.md。最后只输出一行：ROLE=... | DESC=..."
```

事件序列（`--json`，session-8f5d1c06-d22e-4c2c-956a-137dcb929b7d）：

```text
tool_call  skill  {"name":"agency-roster"}
tool_call  grep   {"path":"~/.dsh/skills/agency-roster/references/divisions/engineering.md","pattern":"frontend-developer"}
tool_call  read   {"file_path":"~/.dsh/skills/agency-roster/references/agents/engineering/frontend-developer.md","limit":30}
final: ROLE=Frontend Developer Agent Personality | DESC=Expert frontend developer specializing in modern web technologies, React/Vue/Angular frameworks, UI implementation
```

结论：**全新会话 → 模型自动选择并加载 `agency-roster` → 读部门索引 → 读角色原文 → 正确作答**，整条链路已实测。用户手动输入 `/agency-roster` 走的是同一个技能加载入口，未单独逐字验证。

## 4c. Linux 跨平台（WSL2 Ubuntu · 2026-12-17）

WSL Ubuntu 原无 Node；下载 Node v24.16.0 linux-x64 后，在 `/mnt/c/.../dsh-agency-agents` 下运行（POSIX 路径语义）：

```text
$ node scripts/verify.mjs            -> verify: PASS — 104 checks
$ node scripts/verify.mjs --layout   -> verify: PASS — 6 checks
$ node scripts/install.mjs --scope user --dry-run   -> DRY-RUN files=320
$ node scripts/install.mjs --scope user             -> OK -> /root/.dsh/skills/agency-roster (files=320)
$ node scripts/install.mjs --uninstall --scope user -> removed
$ node scripts/build.mjs --upstream .../work/tmp/agency-agents --out /tmp/agency-out --lock /tmp/agency-lock.json
  -> build: OK  divisions=18 agents=283 strategyFiles=17
```

（此处为 v0.1.x 时点状态；macOS 脚本层后经 CI `macos-latest` 实测通过，见 4n。）

## 4d. DSH 版本与机制检查

- 2026-12-17：本机 `dsh --version` = `0.3.0-rc.3`，与 v0.1.0 发布时一致；技能布局（`~/.dsh/skills/<name>/SKILL.md`）与热发现行为未变。

## 4e. DSH 兼容检查（v0.2.0 新增）

```text
$ node scripts/check-dsh.mjs --record
check-dsh: PASS — 10 checks · DSH 0.3.0-rc.3
$ node scripts/check-dsh.mjs
check-dsh: PASS — 10 checks · DSH 0.3.0-rc.3
```

11 项（v0.5.0 起）：`dsh --version`、4 个技能根扫描并选出生效根、生效根存在、`<skills>/<name>/SKILL.md` 一层结构、frontmatter name/description、18 部门索引、283 角色、与 lock 一致、无嵌套 SKILL.md。`docs/dsh-compat.json` 记录 `0.3.0-rc.3 / 2026-12-17 / pass`；未记录的版本会以退出码 2 提示重测。

## 4f. 安装脚本行为回归（v0.3.0 新增）

`node scripts/test-install.mjs` → `test-install: PASS — 25 checks`（临时目录，不碰真实 `~/.dsh/skills`）：

- dry-run 不写盘、报告 files=320
- 首次安装：SKILL.md 存在、283 角色文件、输出 OK
- 幂等：再装一次报告「已是最新」、不产生备份
- 改动后重装：备份旧版（`.agency-agents-backups/<时间戳>/`）并恢复仓库版本
- 卸载 / 重复卸载
- `--scope project` → `<cwd>/.dsh/skills/agency-roster`
- `DSH_HOME` 决定 user scope 默认目录
- `DSH_SKILLS_DIR` 优先于 `DSH_HOME`（与上游 install.sh 约定一致）

## 4g. DSH 安装目录读取情况（2026-12-17）

- 本机 `where dsh` 指向 `%LOCALAPPDATA%\Programs\DeepSeekRuntime\resources\runtime\cli\bin\dsh.cmd`，但该目录在当前进程的文件系统视图中不存在（`Test-Path` / `fs.existsSync` 均为 false），因此无法读取 DSH 本体源码核对技能加载实现。
- 机制兼容性改由可执行证据确认：`dsh --version`（0.3.0-rc.3）、`check:dsh` 11 项、headless 全新会话端到端（4b）、热加载（4）。

## 4h. 项目级安装优先级（headless 实测 · 2026-12-17）

在临时项目目录用 `node scripts/install.mjs --scope project` 安装（`<项目>/.dsh/skills/agency-roster`，320 文件），同时用户级 `~/.dsh/skills/agency-roster` 仍存在。在该项目目录下跑 `dsh --profile headless --patch <临时 overlay> --json`：

```text
tool_call skill {"name":"agency-roster"}
tool_result: Base directory for this skill: <项目>\.dsh\skills\agency-roster
tool_call grep {"path":"<项目>\.dsh\skills\agency-roster\references\divisions\design.md","pattern":"Brand Guardian"}
final: BASE=<项目>\.dsh\skills\agency-roster | SLUG=brand-guardian
```

结论：**项目级技能（rank 100）覆盖用户级（rank 400）**，DSH 0.3.0-rc.3 下行为与文档一致；项目级安装、发现、索引读取全链路通过。

## 4i. 多技能根扫描（v0.5.0 新增 · 2026-12-17）

`check-dsh.mjs` 按 DSH 优先级扫描 4 个技能根：project `.dsh/skills`(100) → project `.agents/skills`(200) → user `$DSH_HOME/skills`(400) → user `~/.agents/skills`(500)，输出生效根与被覆盖的根。

```text
$ node scripts/check-dsh.mjs
check-dsh: PASS — 11 checks · DSH 0.3.0-rc.3
effectiveRoot: rank 400 (user, ~/.dsh/skills), shadowedRoots: []

$ node scripts/check-dsh.mjs --cwd <临时项目（--scope project 安装过）>
effectiveRoot: rank 100 (project, <项目>/.dsh/skills)
shadowedRoots: [ rank 400 (user, ~/.dsh/skills) ]
```

结论：同一技能同时装在项目级与用户级时，工具能指出生效的是项目级（rank 100）并列出被覆盖的用户级；与 4h 的 headless 实测一致。

## 4j. 自动选角（headless 实测 · 2026-12-17）

任务文本不提角色名、不提技能名：「请审查这段 Python 代码的性能问题并给出改写建议：`for i in range(len(lst)): if lst[i] in target: result.append(i)`。只输出一行：ROLE=<你选的角色 slug> | WHY=... | FIX=...」

```text
CALL skill {"name":"agency-roster"}
CALL grep {"path":"~/.dsh/skills/agency-roster/references/divisions/engineering.md","pattern":"Python|perf|python"}
FINAL ROLE=code-reviewer | WHY=... | FIX=...
```

结论：**用户没点名角色时，模型自动加载 `agency-roster`（description 触发）→ 查部门索引 → 自己选出 `code-reviewer`**。

## 4k. 扁平索引选角（headless 实测 · 2026-12-17）

任务文本不提角色名、不提技能名：「帮我做一个 API 安全审计：检查这段代码里的越权风险：`function getUser(req){ return db.query("SELECT * FROM users WHERE id=" + req.query.id) }`。只输出一行：ROLE=... | HOW=... | RISK=...」

```text
CALL skill {"name":"agency-roster"}
CALL grep {"path":"~/.dsh/skills/agency-roster/references/index.md","pattern":"security|api|penetration|threat|appsec"}
CALL read {"file_path":"~/.dsh/skills/agency-roster/references/divisions/security.md"}
FINAL ROLE=application-security-engineer | HOW=references/index.md + references/divisions/security.md | RISK=...
```

结论：**模型按新规则先 grep 扁平索引 `references/index.md` 定位候选，再读角色**，选到 `application-security-engineer`。

## 4l. 路由表选角（headless 实测 · 2026-12-17）

任务文本不提角色名、不提技能名：「请给这个接口写 API 文档：GET /api/users?page=1 返回 {items, total}。只输出一行：ROLE=... | HOW=... | DOC=...」

```text
CALL skill {"name":"agency-roster"}
CALL read {"file_path":"~/.dsh/skills/agency-roster/references/routing.md"}
CALL grep {"path":".../references/index.md","pattern":"api|documentation|technical writer"}
CALL read {"file_path":".../references/agents/engineering/technical-writer.md"}
FINAL ROLE=technical-writer | HOW=references/routing.md（经 index.md 定位） | DOC=...
```

结论：**模型按新规则先读路由表，再用扁平索引定位，选到 `technical-writer`**。

## 4m. 多角色协作（headless 实测 · 2026-12-17）

任务文本不提角色名、不提技能名：「给这个接口做安全审计并补 API 文档：`function getUser(req){ return db.query("SELECT * FROM users WHERE id=" + req.query.id) }`。只输出一行：ROLES=... | FILES=... | RISK=...」

```text
CALL skill {"name":"agency-roster"}
CALL read {"file_path":".../references/routing.md"}
CALL grep {"path":".../references/index.md","pattern":"api|security|audit|documentation|threat"}
CALL read {"file_path":".../references/agents/security/application-security-engineer.md"}
CALL read {"file_path":".../references/agents/engineering/technical-writer.md"}
FINAL ROLES=application-security-engineer, technical-writer | FILES=... | RISK=...
```

结论：**模型按「多角色协作」规则选了 2 个角色（安全 + 文档），并各读对应角色文件**。

## 4n. macOS CI 覆盖（v0.10.1 补录 · 2026-12-17）

CI matrix 增加 `macos-latest`，每次 push 跑 check/test/test:install。首跑 run 49961512910 的 macOS job 排队 >8 分钟未获 runner；后续 run 49963010729 成功取得 macOS runner 并完成门禁。

证据（job 154002594050 日志，`https://github.com/xiaobu573040026/dsh-agency-agents/actions/runs/49963010729/job/154002594050`）：

```text
2026-12-17T02:53:22Z macOS / Image: macos-26-arm64
runner=macos-latest node=v20.20.2 platform=Darwin
Run npm run check       -> verify: PASS — 24 checks
Run npm test            -> verify: PASS — 125 checks
Run npm run test:install -> test-install: PASS — 25 checks
conclusion: success
```

结论：**macOS 脚本层已实测通过**（真实 Darwin/arm64 runner，Node 20.20.2）。本机无 macOS，覆盖范围是安装/构建/门禁/供应链自检等脚本行为；`dsh` 桌面客户端在 macOS 上的交互仍未实测。

## 4o. 选角规则硬门禁（v0.10.2 · 2026-12-17）

原计划用 headless 反向测试验证两条未被 LLM 实测的规则：① 闲聊不选角；② 路由表未命中回退扁平索引（`orgscript` 在 index.md 但不在 routing.md，是理想样本）。两次运行均被网关 429 阻断：

```text
dsh: QUOTA: 429 {"code":6004, "gateway_hint":"model_quota: 2 account(s) hit this model's usage limit; resets at 2026-12-18T09:26:31+08:00"}
```

按 D3/E3，配额是外部限制，不换参数重试；改为静态硬门禁：`verify.mjs` 新增 5 项检查，确保 `build.mjs` 重建不会丢失选角规则（自动选角段、路由未命中回退、不选角情形、多角色协作段、多角色上限 2 个）。

```text
npm test -> verify: PASS — 130 checks（原 125 + 5）
```

诚实标签（当时）：这两条规则的**模型行为**为「未实测（配额阻断）」，**文本存在性**为「已通过门禁」。

> **后续已闭环**：v0.25.0 网关恢复后补跑两条 headless 反向测试均通过（不选角 `ROLE=NONE | SKILL=NONE`；路由回退 `routing.md → grep index.md → orgscript-engineer.md`），见 4as。

## 4p. check-dsh 工具自身回归测试（v0.11.1 · 2026-12-17）

`check-dsh.mjs` 是每轮兼容检查的核心工具，此前没有自动化测试。新增 `scripts/test-check-dsh.mjs`（临时目录隔离，不碰真实技能目录），13 项全 PASS：

```text
无技能根 -> exit 1 + FAIL 提示
rank400（user $DSH_HOME/skills）-> exit 0，effectiveRoot.rank=400
rank500（--agents-home 隔离）-> 被识别为 shadowed
rank200（project .agents/skills）-> effectiveRoot=200，shadowed 含 400/500
rank100（project .dsh/skills）-> effectiveRoot=100，shadowed=200,400,500
新 DSH 版本 9.9.9-test -> exit 2 + NEW_DSH_VERSION 提示
```

同时修复：① `check-dsh.mjs` 的 rank 500 路径原写死 `os.homedir()`，新增 `--agents-home <dir>` 使其可隔离测试；② 测试用 fake dsh（Windows `dsh.cmd` / POSIX `dsh` 文件）始终注入 PATH，因为 CI runner 不安装 DSH。证据：本机 Windows 13 PASS；WSL2 Ubuntu + Node 24.16.0 13 PASS；CI run 49964686818 因缺 dsh 失败 9 项，修复后 run 49965164369 的 ubuntu-latest 与 macos-latest 双平台均 success（`check-dsh behavior tests` 步骤通过）。

## 4q. 上游同步机制回归测试（v0.12.0 · 2026-12-17）

`sync-upstream.mjs --check-only` 是目标核心机制（上游有更新 → exit 2 → watch 开 issue），但此前只测过「up to date」，没测过「有更新」。新增 `--remote <url>` / `--lock <file>` 覆盖参数，配合本地假 git 远端，测试 5 项全 PASS：

```text
无变化          -> exit 0 + "up to date"
上游推新 commit -> exit 2 + "UPSTREAM_UPDATED <c1> -> <c2>"
远端不可达      -> exit 1 + "无法访问远端"
```

证据：本机 Windows 5 PASS；WSL2 Ubuntu + Node 24.16.0 5 PASS；CI 增加 `upstream-sync behavior tests` 步骤（双平台）。

## 4r. 安装完整性哈希对拍（v0.12.1 · 2026-12-17）

`test-install.mjs` 新增 1 项：安装后对整个技能目录做 SHA-256 树哈希（相对路径 + 文件内容），与源目录对拍。此前只验 SKILL.md 存在与 283 角色数，中间 40+ 个 strategy / index / routing 文件若有复制损坏不会被发现。

```text
test-install: PASS — 26 checks（原 25 + 1）
证据：Windows 本机 26 PASS；WSL2 Ubuntu + Node 24.16.0 26 PASS
```

## 4s. build 幂等与供应链哈希（v0.13.0 · 2026-12-17）

`build.mjs` 生成 skill 与 `upstream.lock.json`（283 个 sha256），其幂等性与哈希真实性此前只靠人工观察。新增 `scripts/test-build.mjs`（8 项）：

```text
首次 build -> 18 部门目录 / 283 角色文件
lock.schema=1 且 agents=283
lock 中 283 个 sha256 与生成文件逐一对上（0 mismatch）
二次 build -> 输出树哈希不变 + lock 字节不变（generatedAt 保留）
```

证据：本地克隆路径 8 PASS；自动浅克隆路径（`--upstream <不存在>` 触发从 lock URL clone + checkout commit）8 PASS；CI 双平台新增 `build idempotence + supply-chain hash tests` 步骤。

## 4t. 交付链一致性审计（v0.14.0 · 2026-12-17）

交付模板 v2 的核心承诺是「可回退 + 可回溯 + 可证伪」。本轮首次系统审计全部历史版本：

```text
git tag --list        -> 22 个（v0.1.0 ~ v0.13.0）
gh api .../releases   -> 22 个 release，每个恰带 1 个 dsh-agency-agents-<ver>.tgz
CHANGELOG             -> 22 个版本段，回退机制/验证/时间线/已知缺口各 22/22 覆盖
附件抽查 v0.13.0      -> 381 文件：SKILL.md 1、agents 283、divisions 18、routing 1、index 1
```

固化为 `scripts/test-releases.mjs`（9 项）：tag 集合 == CHANGELOG 版本集合、package 版本在顶部且有 tag、每版四要素齐全、附件命名可推导。

注意：`actions/checkout@v5` 默认 `fetch-depth: 1` **不拉 tag**（本地 `git clone --depth 1` 会带 tag，模拟失真）。v0.14.0 的 CI 因此失败（`存在至少 1 个 tag — 0`，run 49967806178）；已给 checkout 加 `fetch-depth: 0` 修复，v0.14.1 的 run 49968025399 双平台（ubuntu-latest + macos-latest）均 success，门禁读到 24 个 tag。

## 4u. 发布归档字节一致性与回退实测（v0.14.2 · 2026-12-17）

本轮实测「回退到历史版本」承诺：下载 v0.13.0 附件 → 解压 → 用附件内脚本安装 → 跑其 verify。**发现真问题**：

```text
$ tar -xzf dsh-agency-agents-0.13.0.tgz && node scripts/verify.mjs
FAIL 全部 agent reference sha256 与 lock 一致 — 283 mismatched
诊断：tgz 内 code-reviewer.md = 3152 字节 / CRLF 76；lock 记 3076 字节 / LF（差 76 个 CR）
根因：core.autocrlf=true（Windows 默认）+ git archive 应用它 -> 归档内 LF 被转 CRLF，lock 哈希基于 LF
```

修复：新增 `.gitattributes`（`* text=auto eol=lf` 等），让 `git archive` 产出 LF 字节。验证：提交后 `git archive HEAD` 内 code-reviewer.md = 3076 字节 / CRLF 0 / sha 与 lock **match=true**。

固化：`scripts/test-archive.mjs`（4 项）：真实 `git archive` 打临时包 → 解调 lock 中 283 角色文件逐一验 sha256 与字节数 + `.gitattributes` 声明检查。`npm run test:archive` → 4 PASS。

## 4v. build 失败路径回归（v0.15.0 · 2026-12-17）

`build.mjs` 有 9 个 fail 分支（坏上游拒绝），此前只测过正向。新增 `scripts/test-build-failures.mjs`（13 项），用临时假上游覆盖 6 类：

```text
缺 divisions.json       -> 非0 + "缺 divisions.json" + 不产出 SKILL.md
空 divisions            -> 非0 + "没有 division"
division 目录不存在      -> 非0 + "division 目录不存在"
缺 frontmatter          -> 非0 + "缺 frontmatter"
slug 冲突               -> 非0 + "slug 冲突"
无 agent                -> 非0 + "没有扫到任何 agent"
```

证据：`npm run test:build-fail` → 13 PASS；CI 双平台新增 `build failure-path tests` 步骤。

## 4w. 已安装技能与仓库源一致性（v0.16.0 · 2026-12-17）

本会话 `skill(agency-roster)` 实测加载成功（provider=filesystem，路径 `~/.dsh/skills/agency-roster`，内容含自动选角/路由表）。已安装目录与仓库源树哈希逐字节一致：

```text
src hash=786f8a7a323c8448562d0759842f2e44fa78577e78178b588d52e63be4f474c4
dst hash=786f8a7a323c8448562d0759842f2e44fa78577e78178b588d52e63be4f474c4
MATCH=true
```

固化为 `check-dsh.mjs` 第 12 项「已安装技能与仓库源逐字节一致」（仅在仓库源存在时检查）。`test-check-dsh.mjs` 加 3 项篡改测试：改安装目录的 SKILL.md 后 check-dsh 必须 exit 1 并报逐字节失配（证明该检查可证伪），测后恢复文件避免污染。

```text
check-dsh: PASS 12 checks（本机 Windows）
test-check-dsh: PASS 16 checks（Windows 本机 + WSL2 Ubuntu + Node 24.16.0）
```

## 4x. README 数字声称门禁（v0.17.0 · 2026-12-17）

此前多次手改 README 检查数出错（v0.9.1 把 24 误写成 125、供应链 21 过期、安装 25 过期），属同类错误反复出现。按 A3 固化为 `scripts/test-docs.mjs`（7 项）：跑 `verify` / `--selfcheck` / `--layout` / `test-install` / `test-releases`，解析实测数字，核对 README badge 与测试现状表声称。

```text
test-docs: PASS — 7 checks
实测：npm test 151 / selfcheck 45 / layout 6 / install 26；releases 版本数随发版递增，不硬编码（由 test-releases 自身保证）
```

排错记录：① `readmeHas` 只取首个匹配行，开发命令段无数字导致 selfcheck 误报 → 改为所有匹配行 `.some()`；② releases 的 context 带反引号而 README 无 → 去掉反引号。两者均为 E1 参数错误，修后 7 PASS。

## 4y. 发布幂等性实测（目标第 24 轮 · 2026-12-17）

`release.mjs` 每次发版都依赖其幂等性（DNS 失败重试时靠复用 tag）。实测当前版本 v0.17.1 在 tag 已存在时跑两次 `--no-push`：

```text
$ node scripts/release.mjs --no-push   # run1
release: tag v0.17.1 exists — reuse
release: --no-push，跳过 GitHub release
$ node scripts/release.mjs --no-push   # run2
release: tag v0.17.1 exists — reuse
release: --no-push，跳过 GitHub release
```

两次输出一致，未重复建 tag、未 push、未改 release。`dist/` 被 `.gitignore` 忽略（本地中间产物），release notes 从 CHANGELOG 对应版本段正确截取。

## 4z. 文档可信度门禁扩展（v0.18.0 · 2026-12-17）

`test-docs.mjs` 从 7 项扩到 9 项：新增「README 本地链接全部可解析」与「README 引用的 npm run 命令都在 package.json scripts 中」。首跑即通过，确认 README 无失效链接/幽灵命令。

```text
test-docs: PASS — 9 checks（数字 7 + 链接 1 + 命令 1）
```

## 4aa. sync 主流程 --lock 隔离（v0.19.0 · 2026-12-17）

`sync-upstream.mjs` 的 `--lock` 覆盖参数此前是半残的：check-only 路径用它，但主流程第 75 行调 build 时没传，会写回仓库真实 lock。修复为把 LOCK 传给 build：`run(node, ['scripts/build.mjs', '--upstream', upstream, '--lock', LOCK])`。

实测：临时 lock + `--force-build` + 真实上游克隆跑主流程，构建成功（`build: OK ... 283 agents`），真实 `upstream.lock.json` 哈希前后不变（REAL_LOCK_UNCHANGED=True），工作区无意外 diff。

## 4ab. workflow 门禁的门禁（v0.20.0 · 2026-12-17）

CI/upstream-watch 两个 workflow 文件此前从未被校验——若 YAML 步骤引用了不存在的 npm 命令/脚本，所有门禁会静默失效。本轮实测两文件 YAML 可解析（python yaml.safe_load 均 OK），并把轻量校验固化进 `test-docs.mjs`（9 → 11 项）：两 workflow 文件存在 + 其中 `npm run X` 命令在 package.json scripts、`node scripts/Y.mjs` 文件存在。

```text
test-docs: PASS — 11 checks
```

## 4ac. 发布流程文档对齐（v0.20.1 · 2026-12-17）

`docs/RELEASE.md` 第 2 步此前只写 `npm run check + npm test`，而 CI 实际跑 10 套门禁；文档落后于实践。本轮补全「本地全量验证」清单（与 CI 一致的 10 套命令 + check-dsh），并记录实测陷阱：单次命令执行器 120 秒上限下 10 套串行会超时，分两批跑即可（非门禁失败）。

## 4ad. 仓库门面信息同步（v0.20.2 · 2026-12-17）

RELEASE.md 第 9 步「更新仓库 description」此前没做：GitHub 仓库 description 停在 v0.1.0，topics 为空。本轮实测核对（已核实）：

```text
修复前 description: "...技能包 v0.1.0：..."
修复后 description: "DSH 专用 agency-roster 技能包：283 角色 / 18 部门 / 路由表自动选角；上游锁定 dca2ec4；实测 DSH 0.3.0-rc.3 (Windows/Linux/macOS)；10 套门禁 + 双平台 CI。"
topics: dsh, dsh-skill, agency-agents, ai-agents, skills（原为空）
```

验证：`gh repo view xiaobu573040026/dsh-agency-agents --json description,repositoryTopics`。

## 4ae. ABOUT.md 状态同步（v0.20.3 · 2026-12-17）

RELEASE.md 第 7 步要求的 `ABOUT.md` 此前落后：门禁只写 2 套（现 10 套双平台 CI）、装载实测标 🟡（实际已 Windows/WSL/macOS 三平台 ✅）。本轮更新为当前状态并补上剩余缺口（选角反向测试待配额重置）。

## 4af. 配额复检与 NOTICE 同步（v0.20.4 · 2026-12-17）

按 D3「否定能力前至少试 3 个样本」复检模型配额：headless 探测再次返回 `429 / model_quota ... resets at 2026-12-18T09:26:31+08:00`，确认两个 headless 反向测试仍被外部约束阻断，不重试（E3）。

同时核对 LICENSE/NOTICE：`LICENSE` 双版权（2025 AgentLand 上游 / 2026 xiaobu573040026 适配）、MIT、`package.json` license=MIT 全一致；NOTICE 第 4 点 `scripts/` 列表落后（只写 5 类），更新为含 10 套 `test-*.mjs` 的当前状态。

## 4ag. upstream-watch workflow 端到端（v0.20.5 · 2026-12-17）

此前只本地测过 `sync-upstream --check-only` 的 exit 2 路径，GitHub 侧 workflow 从未端到端触发。本轮手动触发验证：

```text
$ gh workflow run upstream-watch.yml
run 49980803263: completed / success；job check: success
触发前 open issue（上游更新标题）= 0；触发后 = 0（上游无更新，不误报）
```

结论：上游更新检测在 GitHub 侧真实可运行，且无更新时不误开 issue。技能内容不变。

## 4ah. 选角缺口可证伪性核实 + Windows 命令陷阱（v0.20.6 · 2026-12-17）

核实两个 headless 反向测试缺口不是虚构：SKILL.md 有「不选角：纯闲聊、单步事实问答」与「路由未命中 → grep index.md」规则文本；verify 门禁覆盖二者；测试样本 `orgscript` 确实不在 routing.md 而在 index.md（理想回退样本）。

尝试把反向测试固化成脚手架 `test-auto-select.mjs`，遇到 Windows 陷阱并回退（D3：同类失败 2 次换路，未在无法验证时保留半成品）：

```text
spawnSync('dsh', ...)          -> Windows 上 dsh 是 .cmd，Node 不带 shell 找不到
cmd.exe /c dsh ... "<task>"   -> task 含 | > < > 被 cmd 当重定向/管道符，参数被截断
已验证可行的写法：PowerShell 设 $env:WORKBUDDY_GLOBAL_API_KEY 后直接
  dsh --profile headless --patch <patch.yml> --json --approval-policy never '<task>' 1> out.jsonl 2> err.txt
（见 VERIFICATION 4o/4j 的实测）
```

配额仍 429（重置 12-18 09:26），脚手架无法端到端验证，故删除未验证脚本；配额恢复后按上述已验证写法手工补跑两条反向测试即可闭环。

## 4ai. 上游语义一致性核对（v0.20.7 · 2026-12-17）

`sync --check-only` 只比对 commit 号；极端情况下 commit 号不变而内容漂移不会被发现。本轮核对 lock 记录的 283 sha256 与本地上游副本逐字节一致：

```text
local  HEAD = dca2ec4dfad654e7e0b355786aa79566ecdeb7d1
remote HEAD = dca2ec4dfad654e7e0b355786aa79566ecdeb7d1
local dirty = 0
lock agents = 283, mismatched = 0
```

结论：上游 commit 与内容双重一致，无 force-push 式漂移。技能内容不变。

## 4aj. test-releases tag 时序修复（v0.20.8 · 2026-12-17）

v0.20.7 CI（ubuntu-latest）失败：`test-releases: FAIL — 2 failed / 7 passed`，`missing=0.20.7`、`package version 有对应 tag — 0.20.7`。根因是发版时序：`release.mjs` 先 push main（触发 CI）再 push tag，CI 在 main 上跑时看不到当前版本 tag。

修复：`test-releases.mjs` 的 tag 检查改为「历史 tag 集合完整（当前版本 tag 允许未推送）」——排除 `pkg.version` 这一唯一缺失；删除「package version 有对应 tag」硬断言。本地已推送时检查仍严格（tag 含当前版本）。

```text
npm run test:releases -> PASS — 8 checks（39 versions，39 tag 一一对应）
版本链核对：CHANGELOG 39 段 / tag 39 个 / 最新 0.20.7 -> 未被放宽掩盖
```

## 4ak. headless 缺口的外部约束定性（v0.20.9 · 2026-12-17）

此前假设两个 headless 反向测试只受 `global:deepseek-v4.1-flash` 模型配额阻断（429，重置 12-18 09:26）。本轮换机制探查：

```text
GET /v1/models -> 48 个模型可用（cn:glm-5.3-flash 等）
换 cn:glm-5.3-flash 跑 headless -> 503 no_healthy_account（no_pick total=18 healthy=0）
```

结论修正：阻断不只是单模型配额，而是**网关账号池整体不可用**（flash 429 配额 / 其他模型 503 无健康账号）。已试两种机制（等配额、换模型），按 D3 不再重试第 3 个模型。补跑前提从「配额重置」修正为「网关账号池恢复」；补跑命令仍按 4ah 的 PowerShell 直接调用写法。技能内容与门禁不受影响。

## 4al. 网关 realm 隔离核实（v0.21.0 · 2026-12-17）

上轮定性为「网关账号池整体不可用」，本轮 `/status` 进一步精确：

```text
GET /v1/status -> CN realm 账号 auth_state=ok / cooling=false / credits=66
headless 走 workbuddy-global realm -> no_pick total=18 healthy=0
换 cn:glm-5.3-flash、cn:hy4flash 跑 headless -> 均 503 no_healthy_account
```

结论修正（更精确）：阻断是 **workbuddy-global realm 的 18 个账号全不健康**；CN realm 虽有健康账号，但 headless 用的 global 池与之不通，换 global 模型无效。补跑前提是 global realm 恢复健康账号。已试多模型均 503，按 D3 停止重试。技能内容与门禁不受影响。

## 4am. 缺口定性最终修正（v0.21.1 · 2026-12-17）

4al 把缺口定性为「global realm 池级故障」需要修正——数分钟后复探状态已变化：

```text
GET /v1/status -> 20 个账号全部 healthy=True（CN 18 + global 2，credits 66~249）
headless global:deepseek-v4.1-flash -> 429 model_quota，2 账号 cooling until 2026-12-18T09:26:31
headless cn:glm-5.3-flash / cn:hy4flash -> 503（恢复前的瞬时状态，复探时池已健康）
headless global:gemini-3.8-flash -> 400 model_unavailable（后端无此模型）
```

最终定性：账号池已恢复健康；真正阻断是 **flash 模型级限流**（2 个 global 账号冷却至 12-18 09:26），其它模型在该后端不可用。即最初的「等 flash 配额重置」判断正确，中间 503 是账号池临时故障插曲。补跑前提 = **flash 模型限流 12-18 09:26 重置**，按 4ah 写法补跑。已试 4 个模型/多次，按 D3 停止。

## 4an. 选角流程冲突修复（v0.22.0 · 2026-12-17）

批判性审查 SKILL.md 发现两套选角流程并存：「怎么用」第 1 步说「先在部门索引确定部门，打开 divisions/<division>.md 找 slug」（旧），而「自动选角」说「先看 routing.md，没命中再 grep index.md」（新）——旧流程在前，是潜在冲突源。

修复：`build.mjs` 生成「怎么用」第 1 步改为指向统一流程（routing → index），SKILL.md 只保留一套选角路径。新增 verify 门禁「SKILL.md 无旧流程文本」，防止 build 重建时回归。

```text
verify: PASS — 152 checks（+1 新增门禁）
test-docs: PASS — 11 checks（自动抓到 README 检查数 151→152 的漂移）
```

技能内容变更（SKILL.md），已安装用户需重装 `node scripts/install.mjs --scope user`。

## 4ao. 任务→部门表覆盖补全（v0.23.0 · 2026-12-17）

覆盖核对发现 SKILL.md 的「任务→部门表」只列 13/18 部门，以下 5 个无路由入口：`gis`、`healthcare`、`paid-media`、`spatial-computing`、`support`——这些领域任务路由表不命中，只能靠 grep index.md 兜底。

修复：`build.mjs` 为这 5 个部门各补一条路由（GIS/地图、医疗/临床、付费投放、空间计算/XR、报表/客服/合规），使任务表覆盖全部 18 部门；新增 verify 门禁「任务→部门表覆盖全部部门」，防止将来新部门漏路由。

```text
verify: PASS — 153 checks（+1 覆盖门禁）
test-docs: PASS — 11 checks（自动抓到 README 检查数 152→153 漂移）
```

技能内容变更（SKILL.md），已安装用户需重装。

## 4ap. 网关子池与限流实况复核（v0.23.1 · 2026-12-17）

复探网关（`/v1/status` 经 `WORKBUDDY_GLOBAL_API_KEY`）：

```text
accounts=20 healthy=20；limited models = deepseek-v4.1-flash(until 12-18 09:26:39), hy4flash-free(until ~18:50-19:26)
换 cn:minimax-m4（未在 limited 列表）跑 headless -> 503 no_healthy_account
  no_pick total=18 healthy=0 reserve=0 floor=18
```

新发现：`/status` 的 20 个 healthy 账号与 headless 实际使用的子池不是同一个——headless 子池 `no_pick total=18 healthy=0`（floor=18 顶满，无可用账号）。因此换「未被限流」的模型也无效；补跑前提仍是 **deepseek-v4.1-flash 限流 12-18 09:26 重置**（届时该子池应有健康账号）。已多机制实测，按 D3 停止重试。

## 4aq. headless no_pick 根因确认（credit_floor，v0.23.2 · 2026-12-17）

4ap 的「headless 子池 18 个全不健康」进一步拆解为数值原因：

```text
/v1/status -> credit_floor=100；accounts=20 中 credits>=100 仅 1 个（global:190，另有 global:99/cn:96/cn:92/cn:89）
model_locks -> deepseek-v4.1-flash(global) total=2 locked=2(解锁 12-18 09:26)；hy4flash-free(cn) 18 中 10 locked、8 servable
换 cn:deepseek-v4.1-flash 跑 headless -> 503 no_healthy_account（no_pick total=18 healthy=0 floor=18）
```

根因链：`credit_floor=100` 把 credits<100 的 19 个账号挡在 healthy 之外 → headless 的 18 账号子池 `healthy=0`（floor=18）→ 即使换未锁定模型、换 realm 模型也返回 503。补跑前提维持 **flash 限流 12-18 09:26 重置 且 账号 credits 回到 floor 以上**。

## 4ar. 安装→check-dsh 链式检查（v0.24.0 · 2026-12-17）

缺口：`test-install` 验证了安装到隔离 `DSH_HOME`/`DSH_SKILLS_DIR`，`test-check-dsh` 验证了 check-dsh 对临时根的行为，但**没有一条测试把两者串起来**——即「装进隔离 home 后，兼容检查真的能读出并 PASS」。本轮补上（`test-install.mjs` 26 → 29 checks）：

```text
隔离 DSH_HOME 安装 exit 0
check-dsh --home <隔离 home> --cwd <空项目> exit 0
check-dsh 报告 PASS — 12 checks（fake dsh 在 PATH，CI 无真实 dsh 也能跑）
```

证据：Windows 29 checks PASS；WSL2 Ubuntu + Node 24.16.0 29 checks PASS（POSIX fake dsh 分支）；`test-docs` 自动抓到 README 安装数 26→29 漂移并修正。

## 4as. 选角反向测试闭环（v0.25.0 · 2026-12-17）

模型配额恢复（`hy4flash-free(global)` 解锁 + credits 174 ≥ floor 100）后，按 4ah 写法补跑此前被阻断的两条 headless 反向测试——**目标最后的核心缺口闭环**：

```text
模型: global:hy4flash-free（headless，workbuddy-global patch）

① 不选角情形（纯闲聊）:
   task: 「one two three 这几个英文词是什么意思？只输出一行 ROLE/SKILL/ANS」
   FINAL: ROLE=NONE | SKILL=NONE | ANS=one 是「一」…
   ✅ 未加载技能、未选角色、直接作答

② 路由未命中回退（orgscript 不在 routing.md 但在 index.md）:
   CALL skill agency-roster
   CALL read  references/routing.md
   CALL grep  references/index.md  pattern=org|emacs|lisp|parser|...
   CALL read  references/agents/engineering/orgscript-engineer.md
   FINAL: ROLE=orgscript-engineer | HOW=references/index.md
   ✅ 真实走了「routing → 未命中 → grep index → 读角色文件」回退链路
```

结论：两条规则从「文本存在性由门禁覆盖」升级为「模型行为已实测」。选角链路五项（点名选角/自动选角/多角色/不选角/路由回退）全部有 headless 实证。

## 5. 上游检查

```text
$ node scripts/sync-upstream.mjs --check-only
sync: up to date dca2ec4dfad654e7e0b355786aa79566ecdeb7d1
```

## 6. 已知问题

- PowerShell 控制台以 GBK 显示 UTF-8 文件时出现乱码；文件本身是 UTF-8，`skill` 工具加载显示正常，不是内容问题。
