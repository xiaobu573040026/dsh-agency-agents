# 验证记录（v0.1.0 · 2026-12-17）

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

未实测：

- 全新会话中由用户输入 `/agency-roster` 手动调用（同一机制，但未逐字验证）。
- 模型在普通请求里自动选择 `agency-roster` 并完成「读索引 → 读角色」两步链路（机制已具备，未做端到端行为验证）。

## 5. 上游检查

```text
$ node scripts/sync-upstream.mjs --check-only
sync: up to date dca2ec4dfad654e7e0b355786aa79566ecdeb7d1
```

## 6. 已知问题

- PowerShell 控制台以 GBK 显示 UTF-8 文件时出现乱码；文件本身是 UTF-8，`skill` 工具加载显示正常，不是内容问题。
