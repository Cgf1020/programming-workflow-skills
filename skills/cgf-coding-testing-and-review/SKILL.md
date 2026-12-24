---
name: cgf-coding-testing-and-review
description: Independent quality gate (read-only on code/config/long-lived docs) running V1 automated regression/Sanitizer, V2 diff review, V3 refactor zero-residual scan, and V4 local smoke. Outputs PASS/FAIL/BLOCKED (独立测试、代码评审、Code Review、质量验收、回归验证、本地冒烟).
---

# 测试与评审（独立质量闸门）

<!-- cgf-common:start -->
> **公共约定**（独立生效）：
> 1. **记忆**：先读 `AGENTS.md`（缺读配置源码；禁建 `CLAUDE.md`/`GEMINI.md`）与 `status.md`，分事实/假设/待确认。长期现状仅 `cgf-coding-context` 写 `AGENTS.md`/`README.md`（明定用户/CLI 用法节随 `implement` 改审）；`spec.md`（无则 `design.md`）已授权「约束变更说明」优先旧约束。
> 2. **双模式/红线**：单阶段独立调用即停（`auto` 仅本阶段免问记档，不跳下游）；跨阶段连跑仅 `cgf-coding-workflow` 的 `auto`（`step` 每阶段停）。生产/发版、远端/破坏性迁移、超授权改 `AGENTS.md` 须授权；返修复验同阻塞 `≥3/3` 或累计 `≥6/6` 熔断。
> 3. **产物**：多阶段建/复用 `doc/changes/<yyyymmdd>-<slug>/`（首落盘建 `status.md`：性质/模式/`V1–V4`/护栏/轮次`Round·k/3·m/6·r/3`/基线起点/进度/决策/风险/工具；S 级单点/纯补测不建目录；旧 `doc/specs/`、`docs/` 原位留）。长期归 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。禁密钥；源码禁放展示稿/demo/原型/产物。
> 4. **能力优先**：匹配已装 Skill/MCP/插件/子代理或宿主原生能力（问答/检索/LSP/联网/浏览器/子代理等）优先调用（禁擅装；用户快捷命令仅 `step` 提示；`auto` 跳过提问/访谈）。委派必透传运行模式（`auto` 禁提问）、`AGENTS.md`（含已授权变更说明）、护栏与路径；禁外部元 Skill 劫持路由/跳门禁/擅自提交推送，冲突以本流与 `AGENTS.md` 为准并清越界写入，产出核验登记。
<!-- cgf-common:end -->

**对源码/配置/长期文档只读**（仅落 `review.md` 与更新 `plan.md`/`status.md`），输出 **`PASS / FAIL(<归因>) / BLOCKED`**；不改码、不写测、不做归档。
- **外部边界**：透传只读禁改码/格式化；外部发现回源码核实定级，补齐未覆项方可 `PASS`。
- **独立视角**：优先独立子代理（只传验收基线、变更范围——**终验 `<base>..HEAD` 必自任务起点起以覆抽缝第 1 片**，中途附本片，未提交/无起点结合 `git status`/工作区 diff/未跟踪、约束/`V1–V4` 与反驳证据，禁传编码推理）。
- **标尺**：`status.md`、任务文档、`contracts/`、`AGENTS.md`；C/C++ 读 [C/C++ 项目约定](../cgf-coding-implementation/references/cpp-conventions.md)，改造读 [重构迁移规范](../cgf-coding-design/references/refactor-migration.md)（未装按本节与 `AGENTS.md`）。

## 1. 验证菜单（`V1–V4`）
按 `status.md` 勾选项执行（`待定`/缺失/未指定默认 `V1+V2`，等价改造加 `V3`，`V4` 按下述条件）。
- **`V1` 自动化校验与回归**：构建、lint/typecheck/静态检查、自动单测/组件/集成测（未变复用真实输出，禁虚构）；**终验且改产品码/公开接口必核生产/Release 构建与头/接口自包含及链接（即使 `V4` 关）**；C/C++ 按 `cpp-conventions.md` 跑 ASan+UBSan/独立 TSan（**显式必跑项受限先跑完其余可用 `V1` 与已勾 `V2`/`V3`：有 `Blocker`/`Major` 先判 `FAIL` 附限制，其余过再报 `BLOCKED` 附替代**）。
- **`V2` 证据 Diff 评审**：核正确性/稳定/状态/安全/资源/契约/过度设计、**全部护栏（含锁定第三方零改动）**与明定用户/CLI 文档。
  - **降噪**：只报有证据触发项；旧账与无约束纯主观 Nitpick 不阻断。原生隔离标记（如 `DISABLED_KnownBug_*`/`SKIP`）**必回源码核实确为产品真 Bug**，抽缝对照起点 Diff 排第 1 片回归（引入判 `Blocker`/`Major`）；真实既有 Bug 及 `no_prod_code_edit` 受限未测项记风险不阻断（核心不可测 `BLOCKED`）。
  - **严重度**：`Blocker`（崩溃/损数/高危/核心败/构建测败/改锁定第三方/**违 `no_prod_code_edit`**）、`Major`（边界缺陷/泄漏/严重退化/破契约/缺关键测）、`Minor`、`Suggestion`。
  - **语言**：C/C++ 按 `cpp-conventions.md` 评并发/锁/生命周期/异常边界、新增或实质改声明 Doxygen/`@note` 及公开头泄漏（未装按 `AGENTS.md`，旧声明/搬迁/第三方豁免）。
- **`V3` 改造基线与零残留**：**中途**核基线未破、锁定第三方零改、新增/迁移文件零禁用依赖（待删过渡层外）；**终验**另核删除清单清空、临时基线构建/桩清理、静态零残留（排除 `doc/changes/`、过渡标注、锁定第三方），L3 有起点结合 `<base>..HEAD`（含工作区 diff）、无 Git/commit 按删前核验/备份快照核矩阵 100% 测通。
- **`V4` 交付本地冒烟**（仅终验且涉新入口/构建或交付形态/对外运行接口变化；中途与纯补测/抽缝关）：CLI 实跑核心命令；库按 `cpp-conventions.md`（临时安装+仓外链接+依赖核，受限验 Release+仓内最小链接记限）；服务/Web 验生产构建+本地库/服务+浏览器/API 关键路径冒烟（完停清；无浏览器降级构建+组件/路由测+接口冒烟记风险）；无实机 Mock/回放记风险（必测不可控 `BLOCKED`）。

## 2. 报告与 3/6 轮计步
发现项写：`严重度`、`文件:行号`、`触发与影响`、`证据`、`修复方向`。S 级对话输出（要求留档写 `review.md`）；多阶段追加 `review.md`（`变更范围与验收依据`、`测试与交付验证结果`、`审查发现`、`剩余风险`、`闸门结论`）。
- 头标 `Round N`（单调续编）、`类型(初审/返修复验/环境阻塞)`、`k/3`、`m/6`：
  - **初审**：无未闭环 `FAIL`（含此前仅环境阻塞）首送，`k=0/3`、`m` 不变；**环境阻塞**：`BLOCKED`，`k/m` 不变。
  - **返修复验**：任一 `FAIL`（含 S 级升级/重设计或 `release` 缺陷回流）后复审均 `m+1/6`；`PASS` 则 `k→0/3`；仍 `FAIL` 同根因 `k+1/3`，新阻塞/重设计 `k→0/3`（`m/6` 禁清零）。
  - **熔断**：`k≥3/3` 或 `m≥6/6` 仍 `FAIL` 标 `阻塞`（人工解锁后延续单调 `Round N`，按指示将 `k` 归 `0` 或设定新 `m` 上限，不因旧 `m≥6` 秒断）。

## 3. 判定与出口（独立即停）
- **`PASS`**（零 `Blocker`/`Major` 且已勾全过）：**中途**已审片标 `已完成`、`status.md` `implement` **置回 `进行中`**、`verify` **置 `未开始`**（更轮次/风险/工具），提示回 `cgf-coding-implementation`；**终验**相关片与 `implement`/`verify` 标 `已完成`，多阶段提示 `cgf-coding-context (sync)`（S 级仅命中同步条件提示）。
- **`FAIL(implement|design|specify)`**：记依据（复验核反驳）；受影响片退 `进行中`；`status.md` 目标置 `进行中`（熔断则 `阻塞`），**其后全部下游置 `未开始`**。S 级直返 `design`/`specify` 附完整目标 Skill 名与 S→M 包（复现测试/起点 commit/未清改码/`recon` 结论/`Round·k/3·m/6`/评审摘要）。
- **`BLOCKED`**：外部不可控必测或 `no_prod_code_edit` 核心不可测，更 `Round N`（`k/m` 不变）、标 `verify:阻塞`（`implement` 保持原状态如 `待验收`）附解锁方案不熔断。输出后**即停**。
