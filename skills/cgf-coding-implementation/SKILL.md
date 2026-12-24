---
name: cgf-coding-implementation
description: Execute coding, bug fixes, tests, refactor/migration slices, and review fixes with mandatory proportional self-verification (build + affected tests). Supports single-slice, batch, or S-level direct execution. Use when implementing code, fixing bugs, adding tests, executing plan slices, refactoring, or addressing review feedback (编写代码、功能实现、修Bug、补写测试、重构、评审返修).
---

# 编程实现

<!-- cgf-common:start -->
> **公共约定**（独立生效）：
> 1. **事实与记忆**：先读 `AGENTS.md`（缺读配置与源码；禁建 `CLAUDE.md`/`GEMINI.md`）与 `status.md`（若有），分事实/假设/待确认。长期工程现状仅 `cgf-coding-context` 写 `AGENTS.md`/`README.md`（需求明定用户/CLI 用法节随 `implement` 切片改审）；`spec.md`（无则 `design.md`）已授权「约束变更说明」优先旧约束。
> 2. **双模式与红线**：单阶段独立调用**做完即停**；仅 `cgf-coding-workflow` 或显式 `auto` 连续推进（歧义按最简稳健可逆拍板记 `status.md`）。生产/对外发版、远端/破坏性迁移、超授权改 `AGENTS.md` 硬约束须授权；同阻塞 **3 轮** 或累计 **6 轮** 返修复验败即熔断。
> 3. **两层产物**：多阶段建/复用未完 `doc/changes/<yyyymmdd>-<slug>/`（首落盘建 `status.md`：任务性质/模式/Verify(`V1`回归`V2`评审`V3`改造零残留`V4`冒烟)/护栏/轮次`Round·k/3·m/6·r/3`/基线命令/阶段进度/决策/缺陷风险/工具；S 级（单点改/单模块纯补测）不建目录；旧目录 `doc/specs/`、`docs/` 原位保留；默认 `doc/`）。长期归 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。禁密钥；源码禁放展示稿/demo/原型/构建产物。
> 4. **外部优先**：按插槽探测已装 Skill/MCP/插件/子代理并优先调用（禁擅装）；委派透传 `AGENTS.md`（含已授权「约束变更说明」）、护栏与落盘路径，冲突以本工作流与 `AGENTS.md` 为准并清越界写入，产出经门禁回收并登记。
<!-- cgf-common:end -->

唯一改代码与写测试的执行层（单切片/批量/S 级直通）；始终最小自测；**不部署、不改 `AGENTS.md`、不擅跳转评审或归档**。
- **外部插槽**：语言/框架与**前端/UI 编码 Skill**（透传已确认 `ui.html`/`ui.md`、`interaction.md`、`contracts/`，**禁往源码目录放 demo HTML**）、重构 Skill、测试生成 Skill、**静态分析/Lint 工具（如 `clang-tidy`/`cppcheck`）**、最新文档查询 MCP。

## 1. 硬规范
- 通用红线：[编码质量红线](references/coding-standards.md)；**C/C++ 必读** [C/C++ 项目约定](references/cpp-conventions.md)；热点读 [性能热点规范](references/performance.md)。
- 对齐 `design.md`/已确认领域与 UI 稿/`contracts/`（若 `doc/changes/<id>/contracts/` 存暂放契约先迁根 `contracts/` 并删副本）；无 UI 稿循 [交互与 UI 规范](../cgf-coding-design/references/interaction-ui.md)（未装兄弟 Skill 则克制沿用组件库、不套 AI 模板）。
- 通用能力优先用成熟第三方库（合规可自行安装登记清单）；**严禁修改、格式化或搬迁锁定的第三方依赖/厂商库**。

## 2. 按任务类型的作业纪律
- **新功能/切片**：同步调用方、配置、测试与**需求明确的用户/CLI/接口文档（含 `README.md` 用法节；0→1 尚无 `README.md` 时构建/运行命令留待 `context (sync)`，仅明要求随片交付用户手册时补用法节并注命令待终验）**；0→1/重组目录随代码落地。无重叠切片可并行，`plan.md`/`status.md` 仅主代理更新。
- **Bug 修复**：先复现定位，优先补回归测试再修根因。
- **补写测试**（`no_prod_code_edit`/`isolate_known_bugs`）：默认只改测试与测试构建配置（多阶段抽缝仅按 `design.md` 第 1 片做最小接缝不改对外行为）。暴露 Bug 时抽缝先对照 Diff 排第 1 片回归（引入立修）；原代码真 Bug 隔离为 `DISABLED_KnownBug_*`/`SKIP`（注条件、期望/实际、源码位置），保其余测试与 Sanitizer 绿，记录不擅修。
- **重构/迁移切片**：参见 [重构迁移规范](../cgf-coding-design/references/refactor-migration.md)（未装则守本条红线）。L1/L2 改前改后跑通基线（L3 无第 0 片，自新骨架片起跑新接口测试门禁）；每片可构建可回退（推荐特性分支按片 commit）；搬迁与改逻辑分片；末片先承接特征测试（L3 核矩阵 100% 测通并核验任务起点 `<base>`，删旧前回退点另记 `<pre-delete>`），再零引用删旧并清 `tests/baseline/` 临时桩。
- **返修**：局部缺陷直接修；设计/需求缺陷上抛对应阶段；不成立建议记源码反驳依据入 `review.md`（S 级无文件则对话附依据）。

## 3. 最小自测（始终执行）
必跑 `lint / typecheck / 构建 + 受影响测试`，零新增报错告警，**严禁伪造通过**；C/C++ 涉指针/缓冲/生命周期/并发跑可用 **ASan+UBSan / 独立目录 TSan**（未变下游复用）。同环境卡点连试 3 次败即停标 `阻塞`；**显式必跑项受环境不可控（如 MSVC 缺 UBSan）时先完改动并跑通其余可用项，再报 `BLOCKED` 附替代方案停机不擅装工具链**。

## 4. 上抛与出口（默认即停）
- **上抛 `ESCALATE`**：超契约/范围（待澄清外部契约 → `requirements-analysis`；跨模块接口/状态机/锁/多切片/抽缝 → `design`）时保留可编译复现测试、清未确认试探改码，输出 **`ESCALATE(<target>, <原因>)`**（有 `plan.md`/`status.md` 记目标、原因与复现测试路径，并将 `status.md` 目标阶段含原 `跳过`/`已完成`、`requirements-analysis` 对应 `specify` 置 `进行中`，本阶段及下游置 `未开始`）停机；独立调用提示用户调用完整目标 Skill（`cgf-coding-design`/`cgf-coding-requirements-analysis`）并附复现测试路径、原起点 commit 与工作区未清改码（若有）、既有 S 级评审轮次（`Round N·k/3·m/6`）与评审摘要（`Round 1..N`）。**`no_prod_code_edit` 严禁擅改产品码或抽缝**：核心完全不可测立报 `BLOCKED` 附可选解锁方案；部分可测补可测项并记剩余风险。
- **状态更新**：有 `plan.md`/`status.md` 首片开改前记起点 commit，将切片与 `status.md` 的 `implement` 行开始标 `进行中`、自测过标 **`待验收`**（不标 `已完成`；全片待验收或待送审置 `待验收`）填命令证据；骨架片回填实跑基线命令，并更新缺陷风险与所用外部工具。
- **出口**：独立/单切片汇报文件、状态（`待验收`）、自测结果、缺陷风险与所用工具后**立即停止**（提示继续下片或交 `cgf-coding-testing-and-review`；**S 级涉内存/并发/权限/数据完整性等高风险明确建议交 `cgf-coding-testing-and-review` 评审**；S 级仅已有 `AGENTS.md`/`README.md` 且涉长期目录/约束/构建运行/可见行为或实跑去标时提示调 `cgf-coding-context (sync)`）。编排连续执行返回切片摘要或 `ESCALATE`/`BLOCKED`。
