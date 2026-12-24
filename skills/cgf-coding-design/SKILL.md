---
name: cgf-coding-design
description: Produce fit-for-purpose technical design: vertical-slice plan (plan.md), code-level contracts (LLD), test seams, and optional HLD/domain docs (UI, database, security, realtime-concurrency, refactor-migration). Supports skipping spec.md for clear-spec features, technical interface changes, or test-seam extraction. Use for planning, architecture decisions, refactors, directory layout, or design-level fixes (设计、架构、HLD、LLD、模块拆分、接口契约、抽测试接缝、任务切片、开发计划、重构方案).
---

# 设计与任务拆分

<!-- cgf-common:start -->
> **公共约定**（独立生效）：
> 1. **事实与记忆**：先读 `AGENTS.md`（缺读配置与源码；禁建 `CLAUDE.md`/`GEMINI.md`）与 `status.md`（若有），分事实/假设/待确认。长期工程现状仅 `cgf-coding-context` 写 `AGENTS.md`/`README.md`（需求明定用户/CLI 用法节随 `implement` 切片改审）；`spec.md`（无则 `design.md`）已授权「约束变更说明」优先旧约束。
> 2. **双模式与红线**：单阶段独立调用**做完即停**；仅 `cgf-coding-workflow` 或显式 `auto` 连续推进（歧义按最简稳健可逆拍板记 `status.md`）。生产/对外发版、远端/破坏性迁移、超授权改 `AGENTS.md` 硬约束须授权；同阻塞 **3 轮** 或累计 **6 轮** 返修复验败即熔断。
> 3. **两层产物**：多阶段建/复用未完 `doc/changes/<yyyymmdd>-<slug>/`（首落盘建 `status.md`：任务性质/模式/Verify(`V1`回归`V2`评审`V3`改造零残留`V4`冒烟)/护栏/轮次`Round·k/3·m/6·r/3`/基线命令/阶段进度/决策/缺陷风险/工具；S 级（单点改/单模块纯补测）不建目录；旧目录 `doc/specs/`、`docs/` 原位保留；默认 `doc/`）。长期归 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。禁密钥；源码禁放展示稿/demo/原型/构建产物。
> 4. **外部优先**：按插槽探测已装 Skill/MCP/插件/子代理并优先调用（禁擅装）；委派透传 `AGENTS.md`（含已授权「约束变更说明」）、护栏与落盘路径，冲突以本工作流与 `AGENTS.md` 为准并清越界写入，产出经门禁回收并登记。
<!-- cgf-common:end -->

产出刚好够用的设计与切片计划；**不写产品源码，不建空目录**。支持跳过 `spec.md` 的外部行为已明确任务（规格清晰增量功能、调类结构、增改接口、抽测试接缝）。
- **外部插槽**：UI/视觉、数据库、安全、架构图/技术栈设计 Skill 及**最新文档查询/技术调研 MCP**（委派 UI Skill 须限定仅落盘 `doc/changes/<id>/ui.html` 或 `ui.md`，**严禁写产品源码**；禁借外部文档 Skill 逆向补全仓历史架构）。

## 1. 设计深度
先读 `status.md`、`context.md`、`spec.md`/`spec-srs.md`、`doc/architecture.md`、`doc/design/` 与相关源码配置：
- **D1 计划**（多阶段必选）：`plan.md`。
- **D2 契约/LLD**（跨模块/对外契约、抽接缝、状态机、锁/所有权、核心算法）：`design.md`「代码设计」（无 `spec.md` 时附「不变对外行为/兼容基线与验证方式」，涉用户明确授权改 `AGENTS.md` 旧约束时须登记于 `spec.md`（无则 `design.md`）「约束变更说明」）。
- **D3 系统/领域**（系统边界或影响外部的选型分叉、0→1、新子系统；涉页面、持久化、权限/敏感数据、跨子系统实时架构）：`design.md`「HLD」+ 按需领域文档。
- **+ 改造迁移**：去框架/换交付形态/重组目录/大迁移必读 [重构迁移规范](references/refactor-migration.md)——`step` 随分叉确认 L1–L3 降级后再回刷 `spec.md`（无则 `design.md`），`auto` 直接降级并回刷 `spec.md`（无则 `design.md`）；双模式均同步登记 `status.md`「自动决策与假设」与「既有缺陷/剩余风险」。

## 2. 规范
- 既有仓写明复用边界（复用/扩展/新增）；影响走向的分叉**至少对比 2 套方案**（`step` 先拍板再写全稿，`auto` 拍板记 `status.md` 与 `plan.md`；仅涉内部实现权衡的性能热点可不纸面拍死，D2 锁对外契约与基准口径，交 `implement` 按 [性能热点规范](../cgf-coding-implementation/references/performance.md)（未装则按基准）实测择优）。
- 反过度设计：不为单一实现预建接口/工厂/纯转发（**隔离硬件、锁定第三方 SDK、外部 I/O 或全局单例的最小防腐/测试接缝除外，须注理由**）。通用能力优先用成熟第三方库（合规可自行安装登记）；**严禁修改、格式化或搬迁锁定的第三方依赖/厂商库**。
- 标明可变状态唯一所有者与流转；消化工程/工具链 `待确认`。C/C++ 在 D2 明所有权、线程上下文与锁归属（参见 [C/C++ 项目约定](../cgf-coding-implementation/references/cpp-conventions.md)；未装兄弟 Skill 时按 `AGENTS.md` 与并发规范执行）。0→1 或重组目录读 [仓库布局规范](references/repo-layout.md)。
- 简短签名、表格、Mermaid 图，不写伪代码。交付前自检需求/兼容基线/验收条件均已落地无冲突。

## 3. 各层要点
- **D3 领域**：页面/交互 → [交互与 UI 规范](references/interaction-ui.md)；持久化 → [数据库设计规范](references/database.md)；敏感/权限/暴露面 → [安全设计规范](references/security.md)。
- **并发专项**（D2/D3 命中即读，不必强升 D3）：实时/传感器/后台线程/异步回调/高并发 → [实时与并发规范](references/realtime-concurrency.md)。
- **D2 契约**：模块边界、签名、数据结构、状态/时序、错误语义与锁/所有权。多端机器契约确认前暂放 `doc/changes/<id>/contracts/`，确认后迁根 `contracts/` 并删副本。**抽测试接缝强制分两片**：第 1 片纯抽缝保默认行为，第 2 片补单测。
- **D1 `plan.md`**：顶部标**任务性质、核心护栏与基线命令**（升级接入记已有复现测试；首落盘或首片开改前于 `status.md` 记起点 commit）。垂直切片（先主后异；**含需求明确的用户/CLI 文档如 `README.md` 用法节**）；0→1 或缺入口半成品首片做**行走骨架**（构建、最小联通含本地 DB 与 `.env.example`/`.gitignore`、测试与命令），全局鉴权紧随确保 fail-closed。每片必填：`前置依赖`、`交付能力`、`涉及文件/模块`、`关键契约/约束`、`验收测试点`、`状态`、`验收证据`；附并行标注与文档链接。

## 4. 返修与出口（独立调用即停）
- 跳过需求初设发现外部契约待澄清或返修发现根因在需求基线时输出 **`ESCALATE(requirements-analysis, <原因>)`**（不标 `design: 已完成`，有 `status.md` 时改将 `specify` 置 `进行中`、本阶段及下游置 `未开始` 并记原因；独立调用提示调 `cgf-coding-requirements-analysis`，原 S 级未建 `status.md` 时同步透传复现测试、工作区未清改码、原起点 commit、既有 `Round N·k/3·m/6` 与 `Round 1..N` 评审摘要）后停机；常规返修只改受影响契约与切片（若原 S 级升级且工作区留有未清理试探改码，标明首片回退/替换）；不成立评审记反驳依据入 `review.md`。
- 正常完成时创建或更新 `status.md` 标 `design: 已完成`（未跑前置 `context` 标 `context: 跳过`、跳过需求标 `specify: 跳过`；按任务性质补齐/校正 `Verify` 勾选与护栏；若存在原 S 级未清试探改码则标首片回退/替换；原 S 级升级建 `status.md` 时另重评 `Verify`/护栏、登记复现测试、原起点 commit（若有）与既有 `Round N·k/3·m/6` 并将 S 级评审摘要作 `Round 1..N` 迁入 `review.md`），汇报路径/方案取舍/切片概要/待确认项后**立即停止**。
