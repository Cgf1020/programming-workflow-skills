---
name: cgf-coding-deployment-and-ops
description: Authorized beyond-local operations: remote/staging/prod deployment, DB migrations, releases, secret-name checks, commit-artifact lock, and live smoke/health checks (发布部署、数据库迁移、对外发版、环境密钥核对、线上冒烟). Local smoke is in cgf-coding-testing-and-review.
---

# 部署、迁移与运行验证

<!-- cgf-common:start -->
> **公共约定**（独立生效）：
> 1. **记忆**：先读 `AGENTS.md`（缺读配置源码；禁建 `CLAUDE.md`/`GEMINI.md`）与 `status.md`，分事实/假设/待确认。长期现状仅 `cgf-coding-context` 写 `AGENTS.md`/`README.md`（明定用户/CLI 用法节随 `implement` 改审）；`spec.md`（无则 `design.md`）已授权「约束变更说明」优先旧约束。
> 2. **双模式/红线**：单阶段独立调用即停（`auto` 仅本阶段免问记档，不跳下游）；跨阶段连跑仅 `cgf-coding-workflow` 的 `auto`（`step` 每阶段停）。生产/发版、远端/破坏性迁移、超授权改 `AGENTS.md` 须授权；返修复验同阻塞 `≥3/3` 或累计 `≥6/6` 熔断。
> 3. **产物**：多阶段建/复用 `doc/changes/<yyyymmdd>-<slug>/`（首落盘建 `status.md`：性质/模式/`V1–V4`/护栏/轮次`Round·k/3·m/6·r/3`/基线起点/进度/决策/风险/工具；S 级单点/纯补测不建目录；旧 `doc/specs/`、`docs/` 原位留）。长期归 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。禁密钥；源码禁放展示稿/demo/原型/产物。
> 4. **能力优先**：匹配已装 Skill/MCP/插件/子代理或宿主原生能力（问答/检索/LSP/联网/浏览器/子代理等）优先调用（禁擅装；用户快捷命令仅 `step` 提示；`auto` 跳过提问/访谈）。委派必透传运行模式（`auto` 禁提问）、`AGENTS.md`（含已授权变更说明）、护栏与路径；禁外部元 Skill 劫持路由/跳门禁/擅自提交推送，冲突以本流与 `AGENTS.md` 为准并清越界写入，产出核验登记。
<!-- cgf-common:end -->

仅负责**本机以外**（远端/测试/生产部署、DB 迁移、发版、线上冒烟），沿用既有发布体系；本地构建/冒烟归 `cgf-coding-testing-and-review`。
- **外部边界**：状态与结果必同真实命令及健康信号交叉核验。
- **目录复用**：复用原 `doc/changes/<id>/`（无则新建仅落 `release.md`，有 `status.md` 同步）；先读 `database.md`/`design.md`/`plan.md` 迁移顺序与兼容。

## 1. 硬规范
1. **锁洁净 commit**：制品必严格对应预期 commit。有未提交改动（含 `sync` 归档）先停提示提交/推送（或授权提交）并锁 SHA。**重试豁免**：同 commit 非代码远端重试仅存 `doc/changes/<id>/{release,status,plan}.md` 且不参与构建时可继续，结束一并提交（禁代码/配置/构建未提交）。
2. **5 项清单授权**：仅部署已授权环境；生产/发版/远端或破坏性迁移前以锁定 commit 列 `目标环境`、`版本/制品`、`变更内容`、`预期影响`、`回滚或前向恢复方案`（含数据兼容/备份），获明确同意后执行。
3. **密钥零泄露**：只核配置/变量**名称**与就绪状态，禁输出/存真实密钥、Token、密码或含凭据连接串；不擅轮换；缺凭据/权限停机。
4. **止损与回流**：异常立停放量留日志，未授权不做破坏性回滚。代码/配置缺陷回 `cgf-coding-implementation`，Schema/迁移方案缺陷回 `cgf-coding-design`，均经 `cgf-coding-testing-and-review` 复验；有 `status.md` 时**置目标 `进行中`，其后全部下游置 `未开始`（回 `design` 时含 `implement`）**并退回/重开 `plan.md` 受影响片。**新 commit 须重走洁净锁定 + 5 项清单二次授权**。远端同阻塞重试 `r+1/3`（换新阻塞或成功归 `0/3`），独立熔断 **`r≥3/3`**（人工解锁后按指示归 `0` 或设新上限）。

## 2. 产出与出口（独立即停）
只读检查直报；实际迁移/发布追加脱敏 `release.md`（环境版本/commit 与制品/配置与迁移/实跑命令结果/冒烟健康日志/遗留风险），同步 `status.md`（轮次、`release` 与回流重置），按需在 `plan.md` 顶补结论。汇报后**即停**；部署方式长期变提示调 `cgf-coding-context (sync)`。
