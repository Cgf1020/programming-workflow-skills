---
name: cgf-coding-design
description: Fit-for-purpose technical design: vertical-slice plan.md, LLD contracts, test seams, optional HLD/domain docs (UI/DB/security/concurrency/refactor). Skips spec.md for clear-spec changes or seams (设计、架构、HLD、LLD、模块拆分、接口契约、抽测试接缝、任务切片、开发计划、重构方案).
---

# 设计与任务拆分

<!-- cgf-common:start -->
> **公共约定**（独立生效）：
> 1. **记忆**：先读 `AGENTS.md`（缺读配置源码；禁建 `CLAUDE.md`/`GEMINI.md`）与 `status.md`，分事实/假设/待确认。长期现状仅 `cgf-coding-context` 写 `AGENTS.md`/`README.md`（明定用户/CLI 用法节随 `implement` 改审）；`spec.md`（无则 `design.md`）已授权「约束变更说明」优先旧约束。
> 2. **双模式/红线**：单阶段独立调用即停（`auto` 仅本阶段免问记档，不跳下游）；跨阶段连跑仅 `cgf-coding-workflow` 的 `auto`（`step` 每阶段停）。生产/发版、远端/破坏性迁移、超授权改 `AGENTS.md` 须授权；返修复验同阻塞 `≥3/3` 或累计 `≥6/6` 熔断。
> 3. **产物**：多阶段建/复用 `doc/changes/<yyyymmdd>-<slug>/`（首落盘建 `status.md`：性质/模式/`V1–V4`/护栏/轮次`Round·k/3·m/6·r/3`/基线起点/进度/决策/风险/工具；S 级单点/纯补测不建目录；旧 `doc/specs/`、`docs/` 原位留）。长期归 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。禁密钥；源码禁放展示稿/demo/原型/产物。
> 4. **能力优先**：匹配已装 Skill/MCP/插件/子代理或宿主原生能力（问答/检索/LSP/联网/浏览器/子代理等）优先调用（禁擅装；用户快捷命令仅 `step` 提示；`auto` 跳过提问/访谈）。委派必透传运行模式（`auto` 禁提问）、`AGENTS.md`（含已授权变更说明）、护栏与路径；禁外部元 Skill 劫持路由/跳门禁/擅自提交推送，冲突以本流与 `AGENTS.md` 为准并清越界写入，产出核验登记。
<!-- cgf-common:end -->

刚好够用的设计与切片；**不写产品码、不建空目录**。支持跳过 `spec.md` 的外部行为已明任务（清晰增量/调类接口/抽接缝）。
- **外部边界**：不写产品码；UI 稿仅落 `doc/changes/<id>/ui.{html,md}`；禁逆向补历史架构。

## 1. 深度
先读 `status.md`/`context.md`/`spec.md`/`spec-srs.md`/`doc/architecture.md`/`doc/design/` 与相关源码：
- **D1**（多阶段必选）：`plan.md`；
- **D2**（跨模块/对外契约/抽缝/状态机/锁/算法）：`design.md`「代码设计」（无 `spec.md` 附不变行为基线与验证；明授权改 `AGENTS.md` 旧约束登记 `spec.md`/无则 `design.md`「约束变更说明」）；
- **D3**（系统边界/选型分叉/0→1/新子系统；涉 UI/DB/权限/实时架构）：`design.md`「HLD」+ 领域文档；
- **+ 改造迁移**：必读 [重构迁移规范](references/refactor-migration.md) 并按其 L1–L3 降级与回刷规则执行。

## 2. 规范
- 既有仓明复用边界（复用/扩展/新增）；关键分叉对比 ≥2 方案（`step` 拍板再写全稿，分叉多可提示用户访谈命令；`auto` 拍板记 `status.md`/`plan.md`；纯内部性能热点留 `implement` 按 [性能热点规范](../cgf-coding-implementation/references/performance.md)（未装按基准）实测择优）。
- 反过度设计：不为单一实现建接口/工厂（隔离硬件/锁定第三方/外部 I/O/单例的最小接缝除外，须注理由）；通用能力优先成熟库（合规可安装登记）；禁改锁定第三方。
- 明可变状态唯一所有者与流转。**消化工程/工具链 `待确认`；`auto` 下若 `spec.md` 留未决业务 `待确认`，亦须保守拍板记 `status.md`「自动决策与假设」**。C/C++ D2 明所有权/线程/锁（见 [C/C++ 项目约定](../cgf-coding-implementation/references/cpp-conventions.md)，未装按 `AGENTS.md` 与并发规范）。0→1/重组目录读 [仓库布局规范](references/repo-layout.md)。用简短签名、表、Mermaid，禁伪代码；自检与基线无冲突。

## 3. 各层要点
- **领域/并发**：UI→[交互与 UI](references/interaction-ui.md)；DB→[数据库](references/database.md)；安全→[安全](references/security.md)；实时/异步/高并发（D2/D3 命中即读）→[实时与并发](references/realtime-concurrency.md)。
- **D2 契约**：边界、签名、数据结构、状态/时序、错误语义、锁/所有权；多端契约确认前暂放 `doc/changes/<id>/contracts/`，确认后迁根 `contracts/` 并删副本。**测试护栏**：带 `no_prod_code_edit` 且强耦合不可测时**禁规划改产品码抽缝片**，直走 §4 `BLOCKED`；允许抽缝必分两片（第 1 片纯抽缝保默认行为，第 2 片补单测并**在 `plan.md` 与 `status.md` 显式登记 `isolate_known_bugs`**）。
- **D1 `plan.md`**：顶标任务性质、护栏、基线命令（记起点 commit，无 Git/commit 写 `无`）。垂直切片（先主后异，含明定用户/CLI 用法文档）；0→1/缺入口首片做**行走骨架**（构建、最小联通含本地 DB 与 `.env.example`/`.gitignore`、测试/命令），鉴权紧随 fail-closed。每片必填：`前置依赖`、`交付能力`、`涉及文件/模块`、`关键契约/约束`、`验收测试点`、`状态`（`未开始/进行中/待验收/已完成/阻塞`）、`验收证据`；附并行标注与链接。

## 4. 出口与上抛（独立即停）
S→M 包指：`复现测试/起点 commit/未清改码/既有 recon 结论/Round·k/3·m/6/评审摘要`。
- **`ESCALATE(specify, <原因>)`**：根因在外部契约时输出（不标 `已完成`；有 `status.md` 置 `specify:进行中`，其后全部下游含 `design` 置 `未开始`），独立调用附 `cgf-coding-requirements-analysis` 与 S→M 包后停机。
- **`BLOCKED`**：`no_prod_code_edit` 下不可测或必依条件缺失，标 `design:阻塞` 附解锁方案停机。
- **常规完成**：返修仅改受影响契约/片（不成立评审记反驳入 `review.md`）；建/更 `status.md` 标 `design:已完成`（未跑前置 `context (recon/init):跳过`、跳过需求 `specify:跳过`；独立调用显式 `auto` 时新建 `运行模式` 仍记 `step` 并注本阶段免问），校正 `Verify`/护栏。原 S 级升级承接 S→M 包（`status.md` 记复现测试/起点 commit/未清改码/`Round·k/3·m/6`，`recon` 落 `context.md` 标 `context (recon):已完成`，评审摘要作 `Round 1..N` 迁 `review.md`，未清改码标首片回退/替换）。汇报后**即停**。
