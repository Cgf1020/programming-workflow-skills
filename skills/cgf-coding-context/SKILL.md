---
name: cgf-coding-context
description: Ground repository context and maintain long-lived facts: read-only recon (context.md), full-repo init/refresh (AGENTS.md/README.md), and post-acceptance archive sync (仓库摸底、项目建档、刷新约束、归档回写、无文档接手).
---

# 仓库摸底与长期记忆维护

<!-- cgf-common:start -->
> **公共约定**（独立生效）：
> 1. **记忆**：先读 `AGENTS.md`（缺读配置源码；禁建 `CLAUDE.md`/`GEMINI.md`）与 `status.md`，分事实/假设/待确认。长期现状仅 `cgf-coding-context` 写 `AGENTS.md`/`README.md`（明定用户/CLI 用法节随 `implement` 改审）；`spec.md`（无则 `design.md`）已授权「约束变更说明」优先旧约束。
> 2. **双模式/红线**：单阶段独立调用即停（`auto` 仅本阶段免问记档，不跳下游）；跨阶段连跑仅 `cgf-coding-workflow` 的 `auto`（`step` 每阶段停）。生产/发版、远端/破坏性迁移、超授权改 `AGENTS.md` 须授权；返修复验同阻塞 `≥3/3` 或累计 `≥6/6` 熔断。
> 3. **产物**：多阶段建/复用 `doc/changes/<yyyymmdd>-<slug>/`（首落盘建 `status.md`：性质/模式/`V1–V4`/护栏/轮次`Round·k/3·m/6·r/3`/基线起点/进度/决策/风险/工具；S 级单点/纯补测不建目录；旧 `doc/specs/`、`docs/` 原位留）。长期归 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。禁密钥；源码禁放展示稿/demo/原型/产物。
> 4. **能力优先**：匹配已装 Skill/MCP/插件/子代理或宿主原生能力（问答/检索/LSP/联网/浏览器/子代理等）优先调用（禁擅装；用户快捷命令仅 `step` 提示；`auto` 跳过提问/访谈）。委派必透传运行模式（`auto` 禁提问）、`AGENTS.md`（含已授权变更说明）、护栏与路径；禁外部元 Skill 劫持路由/跳门禁/擅自提交推送，冲突以本流与 `AGENTS.md` 为准并清越界写入，产出核验登记。
<!-- cgf-common:end -->

长期事实唯一维护者；**不写产品码、不建空目录、不选型、不部署、不逆向补全仓历史 PRD/架构**。
- **外部边界**：禁外部文档 Skill 覆写 `AGENTS.md`/`README.md` 或编造历史 PRD/架构。
- **准入**：“任务后对新开对话 AI 仍成立吗？”常规 S 级不触发 `init/refresh`；`verify PASS`（S 级未跑 `verify` 为自测过）前不因非显式请求改 `AGENTS.md`。混发约束多阶段暂记任务文档，S 级有 `AGENTS.md` 内联传 `sync`、无则汇总提醒。

## 1. `recon`（只读定向摸底）
适用：无文档/现状不明仓摸底或自动起手。扫构建脚本、依赖与锁定第三方、受影响入口/调用链、测试命令、**既有文档（旧 `doc/specs/`、活跃 `docs/`）**；分事实/假设/待确认，不猜未验命令。多阶段落 `context.md` 并建/更 `status.md`（`context (recon):已完成`，未定 `Verify` 记 `待定`，填已验命令/硬约束；独立显式 `auto` 新建 `运行模式` 仍记 `step` 并注本阶段免问）；S 级对话汇报（发现跨模块/强耦合可抛 `ESCALATE(design|specify, <原因>)` 或落 `context.md`/`status.md` 提示升级）。**禁改 `AGENTS.md`/`README.md`**。

## 2. `init / refresh`（全仓固定条件建档/刷新）
适用：**仅**显式请求或非 S 级 `step` 同意；已有 `项目固定条件初始化：已完成` 走增量 `refresh`。

| 写入（不适用省） | 不写（去向） |
| --- | --- |
| 运行目标/硬件、语言、工具链、构建变体、长期红线（未落地注过渡期现状） | 需求/改造步骤/兼容验收 → `spec.md` |
| 依赖边界（来源、锁定、禁用、离线） | 逐条版本明细 |
| 对外形态红线（最多一句） | 接口/回调映射/值域 → `spec.md`/`design.md` |
| **已落地**目录（旧 `doc/specs/` 注原位留；活跃 `docs/` 按实注） | 未执行蓝图/删改清单 → `design.md`/`plan.md` |
| 运行/安全/合规/性能底线 | 局部注释约定；外部 Skill 正文 |

- 证据优先；0→1 未定选型标 `待确认`；夹带需求仅落长期约束。
- **`AGENTS.md`**：保无关原文；同步 `README.md` 后标 `项目固定条件初始化：已完成`（编排内标 `已完成`，并行 `recon` 分列 `context (init):已完成` / `context (recon):未开始`）。
- **`README.md`**：0→1 建最小版（注命令待终验）；既有无则新建、有则保原文，补环境命令（未实跑标 `待验证`，旧构建标“改造前现状”）。

## 3. `sync`（验收通过后归档回写）
- **`AGENTS.md`**：
  - **新建**：S 级不建。多阶段无则新建：0→1 标 `已完成`；既有无文档仓未跑 `init/refresh` 须先完成第 2 节全仓核查（含 `doc/specs/`、`docs/`；`auto` 未获扩围核查同意时直接标局部归档）方可标 `已完成`，否则标 `项目固定条件初始化：局部归档（待全仓核对）`。
  - **增量**：同步新落地目录、已验命令/变体、暂记（S 级内联）显式新增长期约束与 `spec.md`（无则 `design.md`）已授权「约束变更说明」，删过期过渡标注；Monorepo 就近同步。
  - **去标二分**：已配并实跑的客观事实记已落地现状（可注 `auto 落地，未显式锁定`）；源于 `status.md`「自动决策与假设」且未经用户确认的选型/红线/边界假设**一律保留 `待确认`**。
- **`README.md`**：多阶段无则新建、有则增量；S 级仅已有且改长期目录/约束/构建运行/命令/可见行为或实跑去标时同步（`release` 后亦支持部署方式长期变更）。**保留 `implement` 已审用户/CLI 用法节**，替换过期命令/旧现状，实跑去 `待验证`、未跑保留。
- **长期设计文档**：系统架构/领域长期结论按需合并 `doc/architecture.md`、`doc/design/<domain>.md`。
- **收尾**：多阶段复核 `plan.md` 全片与 `status.md`（`implement`/`verify`/`context (sync)`）均为 `已完成`，保留 `doc/changes/<id>/`；S 级无目录豁免。

## 出口（独立调用即停）
汇报模式、变更路径、待确认与所用工具后**即停**（`sync` 末提示：需远端部署请先提交/推送）。
