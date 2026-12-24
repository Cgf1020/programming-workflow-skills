---
name: cgf-coding-workflow
description: Pure state-machine orchestrator that dynamically assembles stages by context clarity, external contract needs, and structural complexity. Toggles step-by-step collaborative vs unattended auto mode (and hot-switching via status.md), drives implement-verify closed loops with 3/6-round circuit breakers, and dispatches post-PASS archive sync. Use for end-to-end delivery, auto mode ("不用问我直接做完"), multi-stage step-by-step execution, or when unsure which stage to start (端到端交付、全自动托管、逐阶段协作、动态工作流路由).
---

# 编程工作流（纯编排器）

<!-- cgf-common:start -->
> **公共约定**（独立生效）：
> 1. **事实与记忆**：先读 `AGENTS.md`（缺读配置与源码；禁建 `CLAUDE.md`/`GEMINI.md`）与 `status.md`（若有），分事实/假设/待确认。长期工程现状仅 `cgf-coding-context` 写 `AGENTS.md`/`README.md`（需求明定用户/CLI 用法节随 `implement` 切片改审）；`spec.md`（无则 `design.md`）已授权「约束变更说明」优先旧约束。
> 2. **双模式与红线**：单阶段独立调用**做完即停**；仅 `cgf-coding-workflow` 或显式 `auto` 连续推进（歧义按最简稳健可逆拍板记 `status.md`）。生产/对外发版、远端/破坏性迁移、超授权改 `AGENTS.md` 硬约束须授权；同阻塞 **3 轮** 或累计 **6 轮** 返修复验败即熔断。
> 3. **两层产物**：多阶段建/复用未完 `doc/changes/<yyyymmdd>-<slug>/`（首落盘建 `status.md`：任务性质/模式/Verify(`V1`回归`V2`评审`V3`改造零残留`V4`冒烟)/护栏/轮次`Round·k/3·m/6·r/3`/基线命令/阶段进度/决策/缺陷风险/工具；S 级（单点改/单模块纯补测）不建目录；旧目录 `doc/specs/`、`docs/` 原位保留；默认 `doc/`）。长期归 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。禁密钥；源码禁放展示稿/demo/原型/构建产物。
> 4. **外部优先**：按插槽探测已装 Skill/MCP/插件/子代理并优先调用（禁擅装）；委派透传 `AGENTS.md`（含已授权「约束变更说明」）、护栏与落盘路径，冲突以本工作流与 `AGENTS.md` 为准并清越界写入，产出经门禁回收并登记。
<!-- cgf-common:end -->

只做调度不做业务：按四维判定动态装配阶段，维护 `status.md`，控制双模式与熔断；具体执行交对应原子 Skill。

## 1. 四维动态装配

读 `AGENTS.md`（若无按无基线处理）与目标，按四维装配：

1. **上下文已知度**：仅用户显式要求初始化/刷新（或 `step` 开局同意）前置 `cgf-coding-context (init/refresh)`（伴随既有复杂仓任务可再追加 `recon`）；0→1 非显式跳过前置 `context`；既有无文档仓或局部现状不明一律前置只读 `context (recon)`，非显式混发长期约束暂记任务文档待 `sync` 回写（S 级无任务目录与 `AGENTS.md` 时仅在交付汇总提醒，待建档或转多阶段时录入）；已明跳过。
2. **外部行为/兼容基线**：行为/验收口径待澄清或需复杂业务契约（如 0→1、需求模糊）、或对外形态变化须明确不变行为基线 → `cgf-coding-requirements-analysis`；外部行为、对外接口语义与兼容已明确（含规格清晰增量功能/接口调整、内部重构、修 Bug、补测）→ 跳过。
3. **结构复杂度与快车道**：跨模块/多文件、改公共契约/状态机/锁/持久化/UI/目录、需方案比选或抽接缝 → 多阶段（建/复用 `status.md`）：`cgf-coding-design` → 闭环（`implementation ↔ testing-and-review`）→ `cgf-coding-context (sync)`；单点改动/修 Bug/单类小调/单模块无需改产品码的纯补测 → **快车道**（不建 `doc/changes/`，直进 `implementation`；涉内存/并发/权限/数据完整性等高风险时：`step` 提示可选评审，`auto` 或用户要求追加 `testing-and-review`；已有 `AGENTS.md`/`README.md` 且改及长期目录/约束/命令/可见行为或实跑去标时追 `sync`，无则不新建）。
4. **Verify 与护栏**：进 `testing-and-review` 默认勾 `V1 + V2`；等价改造/去框架/迁移清理加 `V3`；终验且涉新建入口、构建/交付形态或对外运行交付接口变化加 `V4`（中途送审及无构建/运行形态变化的纯补测/抽接缝关 `V4`，Release 构建与 C/C++ 改动头自包含由 `V1` 兜底）。任务约束（如 `no_prod_code_edit`、锁定第三方禁改、先复现测试）多阶段记 `status.md`，快车道以结构化上下文内联透传给 `implement`/独立 `verify`。

> 拿不准取更稳妥路径；多阶段路由确认后、首阶段前初始化 `status.md`（模板见 [文档布局](references/artifact-layout.md)）。阶段序列：`cgf-coding-context` → `cgf-coding-requirements-analysis` → `cgf-coding-design` → `cgf-coding-implementation` ↔ `cgf-coding-testing-and-review` → `cgf-coding-context (sync)` →（明确授权）`cgf-coding-deployment-and-ops`。

## 2. 双模式与热切换

| 模式 | 触发 | 推进与停机 |
| --- | --- | --- |
| **`step`（默认）** | 未明要求全自动 | 开局展路由计划待确认；**每阶段完必停**（`implement` 默认逐片停顿，用户可指定批量），汇报路径/决策/待确认/下步等确认。 |
| **`auto`** | “全自动交付/不用问我直接做完” | 跳过中途提问，歧义拍板记 `status.md`；按已装配阶段推进至末阶段（多阶段至 `verify PASS` 后自动 `sync`；快车道按维 3 触发 `verify`，命中同步条件时走 `sync`）。仅红线审批、`BLOCKED` 或熔断停机；严守 `no_prod_code_edit` 不擅抽缝。 |
| **`step ↔ auto` 切换** | 停顿点或新会话 | 读既有 `status.md`（或仅有 `spec.md`/`plan.md`），先按四维补齐缺失字段并将已跳过前置阶段标「跳过」，再更新 `运行模式` 从首个未完成阶段续跑（已有下游已完成时不回退已跳过阶段；`implement` 为 `待验收` 且 `plan.md` 无未开始/进行中切片时下步为 `verify`）。 |

## 3. 单闭环、升级与熔断

```text
[前置阶段（含 design 抛 ESCALATE）] → 1. implement（自测过标「待验收」）
  ├── ESCALATE(target, reason) → 升级/重评四维并回目标阶段
  └── BLOCKED → 标「阻塞」停机（不计熔断）
→ 2. verify（按勾选 V1–V4）
  ├── PASS（中途）→ 已审片标「已完成」→ 回 1
  ├── PASS（终验）→ 标相关片与 implement/verify「已完成」→ 3
  ├── FAIL(target) → 退 plan 受影响片、status 目标阶段置「进行中」并重置下游「未开始」→ 回目标阶段
  └── BLOCKED（外部不可控且必测）→ 标「阻塞」停机（不计熔断）
→ 3. context(sync)（多阶段必走；快车道命中维 3 同步条件时走）→ 交付汇总
→ 4. （明确授权且已提交）release
```

- **熔断**：同阻塞返修 **3/3** 或累计返修 **6/6** 仍 `FAIL` 标 `阻塞` 留现场停机（远端部署独立 **3 轮**）。
- **升级接管**：`implement`/`design` 抛 `ESCALATE(target, reason)` 或 S 级 `verify` 直返 `FAIL(design|specify)` 时，建/更 `status.md`（承接既有 `Round N·k/3·m/6` 与原起点 commit（若有），将目标阶段含原 `跳过`/`已完成` 置 `进行中`、本阶段及下游置 `未开始`；`requirements-analysis` 对应 `status.md` 的 `specify`）、**重评四维**（补并发/TSan/`V4`/必走 `sync`）、登记复现测试，并将既有 S 级评审摘要作 `Round 1..N` 迁入 `review.md`（未清试探改码由 `design` 首片回退/替换）；`step` 确认、`auto` 记决策后补齐。

## 4. 并行与独立评审

无重叠切片/只读探查/分维调研可并行调已安装子代理；`doc/` 与 `status.md` 由主代理落盘。`verify` 优先派独立子代理（只传验收基线、`<base>..HEAD` 终验须自任务起点起——未提交或无基线 commit 结合 `git status`/工作区 diff/未跟踪文件、`AGENTS.md` 含已授权「约束变更说明」、护栏/`V1–V4` 与反驳证据，禁传编码推理）；快车道 `verify` 对话输出不强落 `review.md`。

## 5. 交付汇总

简列：产物路径、完成切片、验证命令与结果（含 `V1–V4`/未测项）、自动决策与假设、补测既有缺陷清单、剩余风险与待办、**使用的 skills / 外部工具**；若后续需远端部署/发版，提示先提交/推送本次代码与归档改动。

> 参考：[文档布局与状态模板](references/artifact-layout.md)
