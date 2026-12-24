---
name: cgf-coding-implementation
description: Execute coding, bug fixes, tests, refactor slices, and review fixes with minimal self-verification (build + affected tests). Supports single-slice, batch, or S-level execution (编写代码、功能实现、修Bug、补写测试、重构、评审返修).
---

# 编程实现

<!-- cgf-common:start -->
> **公共约定**（独立生效）：
> 1. **记忆**：先读 `AGENTS.md`（缺读配置源码；禁建 `CLAUDE.md`/`GEMINI.md`）与 `status.md`，分事实/假设/待确认。长期现状仅 `cgf-coding-context` 写 `AGENTS.md`/`README.md`（明定用户/CLI 用法节随 `implement` 改审）；`spec.md`（无则 `design.md`）已授权「约束变更说明」优先旧约束。
> 2. **双模式/红线**：单阶段独立调用即停（`auto` 仅本阶段免问记档，不跳下游）；跨阶段连跑仅 `cgf-coding-workflow` 的 `auto`（`step` 每阶段停）。生产/发版、远端/破坏性迁移、超授权改 `AGENTS.md` 须授权；返修复验同阻塞 `≥3/3` 或累计 `≥6/6` 熔断。
> 3. **产物**：多阶段建/复用 `doc/changes/<yyyymmdd>-<slug>/`（首落盘建 `status.md`：性质/模式/`V1–V4`/护栏/轮次`Round·k/3·m/6·r/3`/基线起点/进度/决策/风险/工具；S 级单点/纯补测不建目录；旧 `doc/specs/`、`docs/` 原位留）。长期归 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。禁密钥；源码禁放展示稿/demo/原型/产物。
> 4. **能力优先**：匹配已装 Skill/MCP/插件/子代理或宿主原生能力（问答/检索/LSP/联网/浏览器/子代理等）优先调用（禁擅装；用户快捷命令仅 `step` 提示；`auto` 跳过提问/访谈）。委派必透传运行模式（`auto` 禁提问）、`AGENTS.md`（含已授权变更说明）、护栏与路径；禁外部元 Skill 劫持路由/跳门禁/擅自提交推送，冲突以本流与 `AGENTS.md` 为准并清越界写入，产出核验登记。
<!-- cgf-common:end -->

唯一改码与写测层（切片/批量/S 级直通）；必过最小自测；**不部署、不改 `AGENTS.md`、不擅跳下游**。
- **外部边界**：对齐已确认 UI 稿、`interaction.md`、`contracts/` 及全部护栏（`no_prod_code_edit`/`isolate_known_bugs`/禁改锁定第三方），产出必过自测。

## 1. 硬规范
- 通用：[编码质量红线](references/coding-standards.md)；**C/C++ 必读** [C/C++ 项目约定](references/cpp-conventions.md)；热点读 [性能热点](references/performance.md)。
- 对齐 `design.md`/领域与 UI 稿/`contracts/`（暂放契约先迁根并删副本）；无 UI 稿循 [交互与 UI](../cgf-coding-design/references/interaction-ui.md)（未装则克制沿用组件库）。禁改锁定第三方。

## 2. 按任务纪律
- **新功能/切片**：同步调用方、配置、测试与明定用户/CLI 用法节（0→1 无 `README.md` 时命令留 `sync`，仅明要求随片交付手册时补用法节注待终验）；目录随代码落地。`auto` 下若 `spec.md` 仍存未决业务 `待确认`，保守拍板记 `status.md`「自动决策与假设」。无重叠可并行，`plan.md`/`status.md` 仅主代理更新。
- **Bug 修复**：先复现定位，优先补回归测试再修根因。
- **补测**（`no_prod_code_edit`/`isolate_known_bugs`）：只改测试与测试构建（多阶段抽缝第 1 片仅最小接缝不改行为）。露 Bug 先排第 1 片回归（引入立修）；原真 Bug 用原生隔离标记（如 `DISABLED_KnownBug_*`/`SKIP`）注条件/期望/实际/位置，保其余绿，记录不擅修。
- **重构/迁移**：见 [重构迁移规范](../cgf-coding-design/references/refactor-migration.md)（未装守本条）。L1/L2 改前后跑基线（L3 自新骨架片跑新测）；每片可构建回退；搬迁改逻辑分片；末片先承接特征测（L3 核矩阵 100%，无 Git/commit 先备份或删前核验），再零引用删旧清临时桩。
- **返修**：局部直修，设计/需求问题上抛；不成立建议记反驳依据入 `review.md`（S 级对话附）。

## 3. 最小自测
必跑 `lint/typecheck/构建+受影响测试`，零新增报错告警，**禁伪造**；C/C++ 内存/生命周期/并发按 `cpp-conventions.md` 跑可用 Sanitizer。同卡点连试 3 次败标 `阻塞`；**显式必跑项受工具链所限先完改动并跑通可用项，报 `BLOCKED` 附替代方案停机禁擅装**。

## 4. 上抛、状态与出口（独立即停）
- **`ESCALATE(specify|design, <原因>)`**：超契约/范围时留可编译复现测试、清试探改码，有 `status.md` 置目标（含原 `跳过`/`已完成`）`进行中`、**其后全部下游（含本阶段）`未开始`**（同步退 `plan.md` 残留 `进行中`/`待验收` 片至 `未开始`）并记原因；独立调用附目标 Skill 名与 S→M 包（复现测试/起点 commit/未清改码/`recon` 结论/`Round·k/3·m/6`/评审摘要）。**`no_prod_code_edit` 禁擅改码/抽缝**：完全不可测报 `BLOCKED` 附解锁方案；部分可测补可测项记风险。
- **状态**：开改前记 `HEAD` SHA 作起点 commit（多阶段入 `status.md`；S 级 Git 任务记上下文备升级；无写 `无`）。多阶段：切片开始 `进行中`，自测过仅标**该片** `待验收`（不标 `已完成`）；`status.md` `implement` 仅**全片 `待验收` 或送中途 `verify`** 时置 `待验收`（否则保持 `进行中`）；遇 `BLOCKED` 受影响片与 `implement` 均标 `阻塞`。骨架片填实跑命令，更风险工具。
- **出口**：汇报文件/状态/自测/风险/工具后**即停**（提示下片或交 `cgf-coding-testing-and-review`；S 级高风险**或隔离已知 Bug 用例**建议交 `verify`；仅已有 `AGENTS.md`/`README.md` 且命中同步条件提示 `sync`，含混发长期约束内联传递）。编排内返回摘要或 `ESCALATE`/`BLOCKED`。
