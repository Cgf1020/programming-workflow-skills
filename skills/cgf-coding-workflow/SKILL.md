---
name: cgf-coding-workflow
description: Dynamic state-machine orchestrator assembling stages by context, contract needs, and complexity. Controls step vs auto mode (hot-switch via status.md), implement-verify loops (3/6-round breakers), and sync (端到端交付、全自动托管、逐阶段协作、不用问我直接做完、动态路由).
---

# 编程工作流（纯编排器）

<!-- cgf-common:start -->
> **公共约定**（独立生效）：
> 1. **记忆**：先读 `AGENTS.md`（缺读配置源码；禁建 `CLAUDE.md`/`GEMINI.md`）与 `status.md`，分事实/假设/待确认。长期现状仅 `cgf-coding-context` 写 `AGENTS.md`/`README.md`（明定用户/CLI 用法节随 `implement` 改审）；`spec.md`（无则 `design.md`）已授权「约束变更说明」优先旧约束。
> 2. **双模式/红线**：单阶段独立调用即停（`auto` 仅本阶段免问记档，不跳下游）；跨阶段连跑仅 `cgf-coding-workflow` 的 `auto`（`step` 每阶段停）。生产/发版、远端/破坏性迁移、超授权改 `AGENTS.md` 须授权；返修复验同阻塞 `≥3/3` 或累计 `≥6/6` 熔断。
> 3. **产物**：多阶段建/复用 `doc/changes/<yyyymmdd>-<slug>/`（首落盘建 `status.md`：性质/模式/`V1–V4`/护栏/轮次`Round·k/3·m/6·r/3`/基线起点/进度/决策/风险/工具；S 级单点/纯补测不建目录；旧 `doc/specs/`、`docs/` 原位留）。长期归 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。禁密钥；源码禁放展示稿/demo/原型/产物。
> 4. **能力优先**：匹配已装 Skill/MCP/插件/子代理或宿主原生能力（问答/检索/LSP/联网/浏览器/子代理等）优先调用（禁擅装；用户快捷命令仅 `step` 提示；`auto` 跳过提问/访谈）。委派必透传运行模式（`auto` 禁提问）、`AGENTS.md`（含已授权变更说明）、护栏与路径；禁外部元 Skill 劫持路由/跳门禁/擅自提交推送，冲突以本流与 `AGENTS.md` 为准并清越界写入，产出核验登记。
<!-- cgf-common:end -->

纯调度不做业务；标准阶段 ID：`context (recon/init)`/`context (sync)`→`cgf-coding-context`，`specify`→`cgf-coding-requirements-analysis`，`design`→`cgf-coding-design`，`implement`→`cgf-coding-implementation`，`verify`→`cgf-coding-testing-and-review`，`release`→`cgf-coding-deployment-and-ops`。

## 1. 四维动态装配（拿不准取稳妥）
1. **上下文已知度**：显式要求初始化/刷新或非 S 级 `step` 同意 → `context (init/refresh)`（复杂仓可加 `recon`）；既有无文档或现状不明（含 S 级）→ 只读 `context (recon)`；0→1 非显式或已明跳过。S 级不提议 `init/refresh`。混发长期约束：多阶段暂记任务文档，S 级有 `AGENTS.md` 内联传 `sync`、无则汇总提醒。
2. **外部行为/兼容基线**：待澄清、需复杂契约或对外形态变须定不变基线 → `specify`；已明跳过。
3. **结构复杂度/快车道**：跨模块、改契约/状态机/锁/持久化/UI/目录、需比选或抽缝 → 多阶段（M 级，首阶段前建 `status.md` 记起点 commit，无 Git/commit 写 `无`）：`design` → 闭环 → `context (sync)`；单点改动/单类小调/修 Bug/单模块纯补测 → **快车道**（S 级，跳过 `design`，不建目录，进 `implement`；维 1 命中先 `recon`）。快车道涉高风险（内存/并发/权限/数据）**或隔离出已知 Bug 用例**时：`step` 提示、`auto`/用户要求追 `verify`；仅已有 `AGENTS.md`/`README.md` 且改长期目录/约束/构建运行/命令/可见行为或实跑去标时追 `sync`。
4. **Verify/护栏**：进 `verify` 默认 `V1+V2`；等价改造/迁移清理加 `V3`；终验且涉新入口/构建或交付形态/对外运行接口变化加 `V4`（终验改产品码/公开接口由 `V1` 兜底生产构建与头/接口自检）。护栏（如 `no_prod_code_edit`、`isolate_known_bugs`、锁定第三方禁改、先复现）多阶段记 `status.md`，快车道内联透传。

## 2. 双模式与热切换
| 模式 | 触发 | 行为 |
| --- | --- | --- |
| `step`（默认） | 未明全自动 | 开局展路由待确认；**每阶段完及每条流转必停**（`implement` 默认逐片停），汇报路径/决策/待确认/下步。 |
| `auto` | 全自动/不用问直接做完 | 免问并透传 `auto`，歧义拍板记 `status.md`；连跑至末阶段（多阶段 `PASS→sync`；快车道按维 3）。仅红线审批、`BLOCKED` 或熔断停；严守 `no_prod_code_edit`。 |
| `step ↔ auto` | 停顿点/新会话 | 读 `status.md` 或既有 `context/spec/design/plan.md`，按四维补齐缺失/待定字段、前置标 `跳过`，更模式从首个未完阶段续跑（下游已完成时不回退跳过阶段；`implement:待验收` 且无进行中片、存在 `≥1` `待验收` 片含中途送审→`verify`）。 |

## 3. 闭环、升级与熔断
```text
[前置: context(recon/init)/specify/design]
  ├─ ESCALATE(target, reason) → 重评四维 → target
  └─ BLOCKED → 阻塞停机（不计熔断）
→ 1. implement（全片待验收/送审标 待验收）
  ├─ ESCALATE(target, reason) → 重评四维 → target
  └─ BLOCKED → 阻塞停机
→ 2. verify（V1–V4）
  ├─ PASS(中途) → 已审片已完成 · implement进行中 · verify未开始 → 回1
  ├─ PASS(终验) → 相关片与implement/verify已完成 → 3
  ├─ FAIL(target) → 退受影响片 · target进行中 · 下游未开始 → 回target
  └─ BLOCKED → 阻塞停机
→ 3. context (sync)（多阶段必走；快车道按维3）→ 交付汇总
→ 4. （授权且已提交）release
  ├─ 缺陷回流(implement/design) → 退受影响片 · target进行中 · 其后全部下游未开始（design含implement）→ 经verify复验
  └─ 部署方式长期变 → 可选 context (sync)
```
- **`step` 不变量**：`step` 下每条 `→`（含 `PASS/FAIL`、`ESCALATE`、单片完成）必停交人确认；仅 `auto` 自动流转。
- **熔断**：`k≥3/3` 或 `m≥6/6` 仍 `FAIL` 标 `阻塞` 停机（远端同阻塞 `r+1/3`，换新阻塞/成功 `r→0/3`，`r≥3/3` 熔断；同因 `ESCALATE` 往返连 3 次亦标 `阻塞` 停机）。人工解锁后延续单调 `Round N`，按指示将 `k`/`r` 归 `0` 或设定新 `m` 上限（不因旧 `m≥6` 秒断）。
- **升级接管**：`ESCALATE` 或 S 级 `FAIL(design|specify)` 时建/更 `status.md`，承接 S→M 包（复现测试/起点 commit/未清改码/既有 `recon` 结论/`Round·k/3·m/6`/评审摘要——有 `recon` 落 `context.md` 标 `context (recon):已完成` 否则 `跳过`；评审摘要作 `Round 1..N` 迁 `review.md`），**目标阶段（含原 `跳过`/`已完成`）置 `进行中`，其后全部下游（含本阶段）置 `未开始`**（同步退回 `plan.md` 残留 `进行中`/`待验收` 片），重评四维（`Verify`/护栏/必走 `sync`）；未清改码交 `design` 首片回退/替换。`step` 确认、`auto` 记决策补齐。

## 4. 并行、评审与汇总
- 无重叠切片/只读探查可并行子代理；`doc/` 与 `status.md` 主代理落盘。`verify` 优先独立子代理（仅传验收基线、任务起点起变更、约束/护栏/`V1–V4` 与反驳证据，禁传编码推理）；快车道不强落 `review.md`。
- **汇总**：产物路径、完成切片、验证命令/结果（`V1–V4`/未测项）、自动决策、既有缺陷/剩余风险、**所用 skills/外部与原生工具**（`auto` 下快捷命令仅非阻塞备注）；需远端部署提示先提交/推送。

> 模板：[文档布局与状态模板](references/artifact-layout.md)
