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

## 目标第 1 轮（2026-12-17，v0.1.1）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 09:30 | 检查 DSH 版本、上游、门禁 | DSH 0.3.0-rc.3 未变；上游 dca2ec4 无更新；verify PASS 104 |
| 09:31 | `dsh --profile headless` 全新会话端到端 | 首次 `MISSING_CREDENTIAL`：headless 禁用 credentials 服务，deepseek-official 无 key |
| 09:33 | 临时 `--patch` overlay 指向本地网关 workbuddy-global 路由重跑 | 成功：skill(agency-roster) → grep 部门索引 → read 角色 → ROLE=Frontend Developer Agent Personality |
| 09:36 | WSL2 Ubuntu 无 Node，下载 Node 24.16.0 linux-x64 后实测 | verify 104 / layout 6 / install / uninstall / build 全通过 |
| 09:40 | 仅文档/验证变化，按 SemVer 发 PATCH v0.1.1 | 技能内容与 v0.1.0 相同 |

## 目标第 2 轮（2026-12-17，v0.2.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 09:35 | 检查 DSH 版本、上游、门禁、CI | 0.3.0-rc.3 未变；dca2ec4 无更新；verify 104；Actions ci 两次均 success |
| 09:36 | 新增 `scripts/check-dsh.mjs` | 10 项 PASS；未记录版本 exit 2；`--record` 写 `docs/dsh-compat.json` |
| 09:38 | 修 Windows DEP0190（shell:true + args） | 无警告 |
| 09:39 | WSL 复跑 verify | PASS 107 |

## 目标第 3 轮（2026-12-17，v0.2.1）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 09:37 | 状态检查 | DSH 0.3.0-rc.3 未变；上游 dca2ec4；check:dsh 10 PASS；verify 107 |
| 09:37 | 手动触发 upstream-watch | run 49952255925 success；v4 action Node 20 弃用警告 |
| 09:40 | 版本一致性门禁 5 项 + action 升 v5 | verify 112 PASS |

## 目标第 4 轮（2026-12-17，v0.3.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 09:41 | 状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；check:dsh 10 PASS；verify 112 |
| 09:42 | 新增 `scripts/test-install.mjs` | 首跑 21/22（countFiles bug），修后 22 PASS |
| 09:43 | 接入 CI 与 npm script | verify 115 PASS |

## 目标第 5 轮（2026-12-17，v0.4.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 09:44 | 状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；check:dsh 10 PASS；verify 115 |
| 09:45 | 读 DSH 安装目录核对加载源码 | 目录在文件系统视图中不可见；改由可执行证据确认（VERIFICATION 4g） |
| 09:46 | install.mjs 加 DSH_SKILLS_DIR | test:install 25 PASS |

## 目标第 6 轮（2026-12-17，v0.4.1）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 09:47 | 状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；check:dsh 10 PASS；verify 115；test:install 25 |
| 09:48 | 项目级安装 + headless 端到端 | base directory 为项目 .dsh/skills/agency-roster；SLUG=brand-guardian |

## 目标第 7 轮（2026-12-17，v0.5.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 09:46 | 状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；check:dsh 10 PASS；verify 115；test:install 25 |
| 09:47 | check-dsh 加多根扫描 | 11 checks PASS；项目级 effectiveRoot rank 100 / shadowed rank 400 |

## 目标第 8 轮（2026-12-17，v0.6.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 09:49 | 用户问：技能无法自己根据会话选角色吗 | SKILL.md 只有部门表，无未点名时的选角规则 |
| 09:50 | build.mjs 加「自动选角」段 + description 扩写 | 重建成功；verify 115 PASS |
| 09:51 | headless 自动选角实测 | 不点名角色：自动 skill(agency-roster) → grep engineering → ROLE=code-reviewer |

## 目标第 9 轮（2026-12-17，v0.7.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 09:54 | 用户说「继续强化」 | 给自动选角加扁平索引 |
| 09:55 | 生成 references/index.md；SKILL.md 改 grep 索引 | verify 120 PASS |
| 09:56 | headless 实测 | grep index.md → read security.md → ROLE=application-security-engineer |

## 目标第 9 轮补丁（2026-12-17，v0.7.1）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 09:56 | v0.7.0 CI 失败 | run 49954916047：test-install 硬编码 files=320，实际 321 |
| 09:57 | 改为读源目录文件数 | 本地 test:install 25 PASS；verify 120 PASS |

## 目标第 10 轮（2026-12-17，v0.8.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 10:25 | 状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；verify 120；test:install 25 |
| 10:27 | routing.json（37 条）+ routing.md | 78 slug 全部有效；verify 125 PASS |
| 10:29 | headless 实测 | read routing.md → grep index.md → read technical-writer.md → ROLE=technical-writer |

## 目标第 11 轮（2026-12-17，v0.9.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 10:30 | 状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；verify 125；test:install 25 |
| 10:31 | 多角色协作段 + check-dsh 体积指标 | descriptionChars=228、referenceFiles=321、referenceBytes=4480690 |
| 10:33 | headless 多角色实测 | ROLES=application-security-engineer, technical-writer |

## 目标第 12 轮（2026-12-17，v0.9.1）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 10:38 | 状态检查发现 3 处不一致 | check 5/7 脚本、description rc.2、compat checks 10≠11 |
| 10:39 | check 改走 verify --selfcheck（自动覆盖全部 .mjs）+ 修 description + --record | check 覆盖 7 脚本；compat checks=11 |

## 目标第 12 轮（2026-12-17，v0.10.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 10:38 | 状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；CI 仅 ubuntu-latest |
| 10:39 | CI 改 matrix 加 macos-latest | 待 CI 实测；本机无 macOS，用 runner 补缺口 |

## 目标第 13 轮（2026-12-17，v0.10.1）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 10:48 | macOS job 49961512910 仍 queued | 停止等待，改查后续 run（D3 同类方法换路） |
| 10:49 | run 49963010729 的 macOS job success | job 154002594050：Darwin / arm64 / Node 20.20.2；check 24 + test 125 + test:install 25 PASS |
| 10:50 | 补录 4n + 缺口表 + 发版 | macOS 脚本层缺口关闭 |

## 目标第 14 轮（2026-12-17，v0.10.2）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 10:59 | 状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；全门禁绿 |
| 11:00 | 两个反向 headless 测试 | 网关 429 配额阻断（重置 12-18 09:26），未实测 |
| 11:01 | 改加 5 项选角规则硬门禁 | verify 130 PASS；规则存在性固化 |

## 目标第 15 轮（2026-12-17，v0.11.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 11:03 | 状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；全门禁绿 |
| 11:04 | 写 test-check-dsh.mjs | 首跑 3 失败：断言方向写反（rank 小=优先级高），修正 |
| 11:05 | 13 项全 PASS + 接入 CI | check 27 / test 133 / test:install 25 / test:check-dsh 13 |

## 目标第 15 轮补丁（2026-12-17，v0.11.1）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 11:06 | v0.11.0 CI 失败 | run 49964686818：9 failed，CI 无 dsh |
| 11:07 | fake dsh 默认注入 + WSL 验证 | 本机 13 PASS；WSL node24 13 PASS |

## 目标第 16 轮（2026-12-17，v0.12.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 11:11 | 状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；CI success |
| 11:12 | 发现 sync 上游更新检测从未自动化测试 | 加 --remote/--lock 覆盖 + 本地假远端 |
| 11:13 | 5 项全 PASS + 接入 CI | Windows + WSL 均 PASS；check 30 / test 136 |

## 目标第 17 轮（2026-12-17，v0.12.1）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 11:15 | 状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；全门禁绿 |
| 11:16 | 加全目录哈希对拍 | 首跑缺 relative import → 补上 → 26 PASS |
| 11:17 | WSL 验证 | WSL2 Ubuntu + Node 24.16.0 26 PASS |

## 目标第 18 轮（2026-12-17，v0.13.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 11:19 | 状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；build 重跑无 diff |
| 11:20 | 写 test-build.mjs | OUT 路径写错 → 修正 → 8 PASS |
| 11:21 | 加自动克隆 + 接入 CI | 本地/克隆均 8 PASS；check 33 / test 139 |

## 目标第 19 轮（2026-12-17，v0.14.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 11:24 | 状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；全门禁绿 |
| 11:25 | 审计 22 版本三件套 | 22 tag / release / 附件；四要素 22/22 |
| 11:26 | 固化 test-releases.mjs | 排序假设错 → 集合比较 → 9 PASS |

## 目标第 19 轮补丁（2026-12-17，v0.14.1）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 11:27 | v0.14.0 CI 失败 | checkout 默认不带 tag → test-releases 报 0 |
| 11:28 | checkout 加 fetch-depth: 0 | 本地模拟失真已记录（E3），待 CI 复跑 |

## 目标第 20 轮（2026-12-17，v0.14.2）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 11:31 | 回退实测 | v0.13.0 附件安装成功但 verify 283 mismatched |
| 11:32 | 根因 | tgz 内 CRLF 76 / 3152 字节；core.autocrlf=true + git archive |
| 11:33 | .gitattributes | archive 3076 字节 / LF / sha match=true |
| 11:34 | test-archive.mjs | 4 PASS；接入 CI |

## 目标第 21 轮（2026-12-17，v0.15.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 11:36 | 状态检查 | DSH 0.3.0-rc.3；上游 dca2ec4；全门禁绿 |
| 11:37 | 写 test-build-failures.mjs | 13 PASS（6 类坏上游被拒绝） |
| 11:38 | 接入 CI | check 42 / test 148 |

## 目标第 22 轮（2026-12-17，v0.16.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 11:40 | 安装/加载回归 | 树哈希一致；skill(agency-roster) 加载成功 |
| 11:41 | check-dsh 第 12 项 | 已安装与仓库逐字节一致；12 checks PASS |
| 11:42 | 篡改测试 | 首跑污染→修复→16 PASS（Windows + WSL） |

## 目标第 23 轮（2026-12-17，v0.17.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 11:58 | 状态检查 + 发现 README 数字反复出错 | A3：固化为门禁 |
| 11:59 | test-docs.mjs | 首跑抓 4 处过期；修 2 处参数错 → 7 PASS |
| 12:00 | 接入 CI + 发布 | 10 套门禁全绿 |

## 目标第 23 轮补丁（2026-12-17，v0.17.1）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 12:01 | v0.17.0 发布后 test-docs 假失败 | expected 28 vs 27（新 tag 递增） |
| 12:02 | 移除版本数硬编码 | test-docs PASS 7；根因同硬编码 320 |

## 目标第 25 轮（2026-12-17，v0.18.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 12:11 | 状态检查 + 发现链接/命令未验证 | 全门禁绿 |
| 12:12 | test-docs 加链接/命令检查 | 9 PASS；无失效链接/幽灵命令 |

## 目标第 26 轮（2026-12-17，v0.19.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 12:18 | 审计 sync 主流程 | 发现 build 未传 --lock（半残参数） |
| 12:19 | 修复 + 实测 | 主流程 --lock 隔离，真实 lock 哈希不变 |

## 目标第 27 轮（2026-12-17，v0.20.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 12:26 | 审计 workflow | YAML OK，引用未纳入门禁 |
| 12:27 | test-docs 加 workflow 检查 | 11 PASS |

## 目标第 28 轮（2026-12-17，v0.20.1）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 12:36 | 状态检查 | 上游 dca2ec4；10 套串行两次超时 |
| 12:38 | 分两批跑门禁 | 全 PASS；RELEASE.md 第 2 步补全 |

## 目标第 29 轮（2026-12-17，v0.20.2）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 12:50 | 核对仓库门面 | description 停在 v0.1.0；topics 空 |
| 12:51 | 更新 description + 5 topics | gh repo view 确认 |

## 目标第 30 轮（2026-12-17，v0.20.3）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 12:55 | 核对 ABOUT.md | 门禁 2 套、装载 🟡 落后 |
| 12:56 | 更新 ABOUT.md | 10 套 + 三平台 ✅；门禁 PASS |

## 目标第 31 轮（2026-12-17，v0.20.4）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 13:01 | 许可声明核对 | LICENSE/NOTICE/MIT 一致；NOTICE scripts 落后 |
| 13:02 | 配额复检 | 429 仍阻断（重置 12-18 09:26），不重试 |
| 13:03 | NOTICE 同步 + 发布 | test-docs 11 PASS |

## 目标第 32 轮（2026-12-17，v0.20.5）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 13:05 | 状态检查 | 上游 dca2ec4；CI success |
| 13:06 | 手动触发 upstream-watch | run 49980803263 success；issue 0→0 |

## 目标第 33 轮（2026-12-17，v0.20.6）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 13:11 | 核实缺口 | 规则/样本/门禁三方一致 |
| 13:13 | 脚手架尝试 | Windows cmd 传参两次失败，按 D3 回退 |

## 目标第 34 轮（2026-12-17，v0.20.7）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 13:17 | 状态检查 | 上游 dca2ec4；CI success |
| 13:18 | 上游语义一致性 | HEAD 双重一致；283 sha256 mismatched=0 |

## 目标第 34 轮补丁（2026-12-17，v0.20.8）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 13:19 | v0.20.7 CI 失败 | test-releases 报缺当前 tag（push 时序） |
| 13:20 | 修 tag 检查 | PASS 8 checks；版本链 39/39 |

## 目标第 35 轮（2026-12-17，v0.20.9）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 13:23 | 状态检查 | 上游 dca2ec4；CI success |
| 13:24 | 换机制探查 | /v1/models 48 个；GLM 503 无健康账号 |
| 13:25 | 修正缺口定性 | 单模型配额 → 账号池级；按 D3 停止 |

## 目标第 36 轮（2026-12-17，v0.21.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 13:28 | 状态检查 | 上游 dca2ec4；CI success |
| 13:29 | /status 核实 | CN ok；global no_pick 18/0；换模型均 503 |
| 13:30 | 精确缺口定性 | global realm 池级故障，CN 不互通 |

## 目标第 37 轮（2026-12-17，v0.21.1）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 13:32 | 复探网关 | 20 账号全 healthy（池恢复） |
| 13:33 | 4 模型探测 | flash 429 / GLM 503 / hy4flash 503 / gemini 400 |
| 13:34 | 最终修正 | 真因 = flash 限流至 12-18 09:26 |

## 目标第 38 轮（2026-12-17，v0.22.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 13:38 | 批判性审查 SKILL.md | 发现两套选角流程冲突（旧在前） |
| 13:39 | 统一流程 + 加门禁 | verify 152；test-docs 抓到 README 数字漂移 |

## 目标第 39 轮（2026-12-17，v0.23.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 13:46 | 覆盖核对 | 任务表 13/18 部门，5 个无路由 |
| 13:47 | 补 5 条路由 + 门禁 | verify 153；覆盖 18/18 |

## 目标第 39 轮（2026-12-17，v0.23.0 / v0.23.1）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 13:46 | 覆盖核对 | 任务表 13/18 部门，5 个无路由 |
| 13:47 | 补 5 条路由 + 门禁 | verify 153；覆盖 18/18 |
| 15:07 | 接手并发布 v0.23.0 | 提交 8 文件；CI success；重装 0.23.0 |
| 15:08 | 网关复探 | 20 healthy；flash 限流 12-18 09:26；minimax 503 子池 no_pick 18/0 |

## 目标第 39 轮续（2026-12-17，v0.23.2）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 15:13 | 复探 /status | 20 accounts；limited=flash(09:26) |
| 15:14 | 试 cn realm 与 cn:deepseek | 503 no_healthy_account；子池 18/0 |
| 15:15 | 拆解根因 | credit_floor=100；19/20 低于 floor |

## 目标第 42 轮（2026-12-17，v0.24.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 15:28 | 状态检查 + 网关复探 | 全绿；阻断条件未变 |
| 15:29 | 发现 install→check-dsh 无链式测试 | 新增 3 项 |
| 15:30 | 双平台验证 | 29 PASS；test-docs 抓到 README 漂移 |

## 目标第 44 轮（2026-12-17，v0.25.0）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 15:38 | 网关新状态 | hy4flash-free(global) servable=1；credits 174 |
| 15:39 | 探测恢复 | headless OK |
| 15:40 | 反向测试① | ROLE=NONE | SKILL=NONE ✅ |
| 15:41 | 反向测试② | routing.md → grep index.md → orgscript-engineer ✅ |

## 目标第 45 轮（2026-12-17，v0.25.1）

| 🕐 时间 | 事件 | 结果 / 证据 |
|---|---|---|
| 15:44 | 状态检查 | 上游 dca2ec4；CI success；网关仍可服务 |
| 15:45 | 文档一致性审查 | 旧「未实测」加闭环指针 + README 缺口行 |

## 决策记录

- **D1：为什么不做插件。** 内容是纯 prompt 文档，无工具/UI/服务；DSH 插件虽能注册技能（本机 dsh-infinite-gen-5 的 workflow.js 先例），但只是把 SKILL.md 包一层，多了 npm/构建/版本维护面。
- **D2：为什么聚合 1 个技能而不是 18 个部门技能。** catalog 只增 1 条 description（~200 字符）；18 条部门技能会让 catalog 多 18 条且部门边界对模型是噪声。用户点名角色时先读索引即可。
- **D3：为什么 references 不叫 SKILL.md。** DSH 只发现 `<name>/SKILL.md`；嵌套 SKILL.md 会被忽略或增加不可控技能。verify 的 layout 门禁断言全仓库只有 1 个 SKILL.md。
