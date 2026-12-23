---
name: cgf-coding-workflow
description: Orchestrator for the cgf-coding workflow: S/M/L routing, interactive vs unattended auto-delivery, single implement-verify closed loop, archive write-back, and delivery summary. Use for end-to-end delivery, unattended auto mode ("不用问我直接做完"), or when unsure which phase to start (端到端交付、全自动托管、工作流路由、归档回写).
---

# 编程工作流（编排入口）

<!-- cgf-common:start -->
> **公共约定**（单 Skill 独立生效）：
> 1. **约束与模式**：先读 `AGENTS.md`（不另建 `CLAUDE.md`/`GEMINI.md`），区分事实/假设/待确认。默认**协作模式**（关键分叉用原生选择工具确认）；用户要求“全自动交付/不用问我直接做完”时为**托管模式**（不中途提问，按“顺应既有工程+最简稳健可逆”拍板并记入「自动决策与假设」）。
> 2. **分级与闭环**：S 单点直做（不建任务目录）；M 多文件/多切片/仓内接口 → `design` 出 `plan.md` → 闭环；L 为 0→1、需求模糊、对外或跨端契约、改造重构或架构分叉 → `requirements` → `design` → 闭环。闭环 = `implementation` ↔ `testing-and-review` → PASS 归档回写。超档即升级。
> 3. **产物位置**：M/L 或实际发布落盘到 `doc/changes/<yyyymmdd>-<feature>/`（同特性尚无 `plan.md`、未全完成或后续发布时复用；历史旧目录如 `doc/code_plan/` 原位保留不搬，新任务默认走 `doc/changes/`，除非 `AGENTS.md`/用户另行指定）；长期现状只在 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。文档禁含密钥。
> 4. **红线与工具**：生产发布、对外发版、远端/破坏性迁移、超出本次授权范围删改 `AGENTS.md` 既有硬约束，均须用户明确授权；同一阻塞问题经 **3 轮修复复验** 仍失败（或单任务总返修超 6 轮）即熔断停机并汇报。当前环境已有匹配的专项 Skill / MCP / 工具时优先调用（不擅自安装），冲突以本工作流边界、门禁与产物约定为准。
<!-- cgf-common:end -->

单独调用阶段 Skill 时无需加载本文件；端到端交付、托管模式或不确定入口时，由本文件编排。

## 1. 路由矩阵

| 级别 | 补充判定与路径 |
| --- | --- |
| **S 局部** | 直进 `cgf-coding-implementation`；涉及内存安全、并发、权限/安全或数据完整性等高风险改动，或用户要求时加 `cgf-coding-testing-and-review`。 |
| **M 中等** | 需求清晰，进 `cgf-coding-design`（出 `plan.md`，跨模块接口/锁归属补 LLD）→ 闭环。 |
| **L 大型** | `cgf-coding-requirements-analysis` → `cgf-coding-design` → 闭环 → 归档回写。 |
| **+ 改造标记** | 叠加于去框架、换交付形态（如转动态库）、重组目录、大范围迁移：需求写兼容基线，设计读重构迁移规范，闭环每片对照基线。 |

- `cgf-coding-project-init` 仅由用户显式触发，不参与自动路由。若用户在托管模式下把“初始化 + 任务目标”混在一起发，把长期约束先记入 `spec.md`「约束」，待 PASS 后由归档回写统一新建或刷新 `AGENTS.md`。
- 拿不准级别时取高一档；中途升级保留已完成的有效产物，只补缺的阶段。

## 2. 单闭环与确认节点

```text
requirements-analysis（L）→ design（M / L）
  ↓
1. implementation：按 plan.md 逐片（或安全并行）编码 + 最小自测，切片标「待验收」
2. testing-and-review：全片完成（或关键里程碑中途送审）后执行测试 + Diff 评审（终验且为端到端/托管/用户要求时追加交付级本地冒烟）
   ├── PASS（中途送审，仍有剩余未送审切片）→ 已审切片标「已完成」→ 回 1 继续剩余切片
   ├── PASS（全片终验）→ 3
   ├── FAIL 局部缺陷        → 回 1（受影响切片回退「进行中」）
   ├── FAIL 设计/契约/领域   → 回 design 只改受影响部分 → 回 1
   ├── FAIL 需求/验收基线    → 回 requirements-analysis 只改受影响部分 → 下游
   └── BLOCKED（外部环境/凭据不可控且必测）→ 受阻切片标「阻塞」直接停机汇报
3. 归档回写（切片标「已完成」）→ 交付汇总
4. （仅用户明确授权且工作区已按约定提交）deployment-and-ops：远端部署 / 迁移 / 对外发布
```

- **协作模式暂停点**：L 级 `spec.md` 落盘后、设计重大分叉处、D3 级设计全稿、用户要求审计划的 M 级 `plan.md`、以及中途范围升级（S→M/L）时等待确认；托管模式全部自动连续推进。
- **结果复用**：代码、配置与环境未变时，下游复用已有真实命令输出；变更后只重跑受影响检查。
- **熔断收尾**：触达公共约定 #4 熔断条件时，将受阻切片标为 `阻塞`（记明阻塞点与已尝试轮次），保留现场汇报。

## 3. 并行与子代理

- 契约就绪且文件/状态写入无重叠的切片、只读探查、分维度调研/评审可并行委派子代理；核心决策与 `doc/` 落盘由主代理统一收口。
- `cgf-coding-testing-and-review` 优先交给独立子代理（只传验收基线、变更范围（已按片本地 commit 时附基线 commit 范围 `<base>..HEAD`）、约束、验证级别（中途送审 / 全片终验）及反驳证据，不传编码推理）；子代理只输出评审报告，由主代理落盘 `review.md`、更新 `plan.md` 并执行归档。

## 4. 归档回写（PASS 后执行，S 级只做适用项）

准入口诀：**“这次任务完成后，这条内容对所有新开对话的 AI 依然成立吗？”**

- **`AGENTS.md`**：尚无文件时按准入口诀新建（写明运行目标、语言/构建、依赖边界、已落地目录与硬约束，并写入 `项目固定条件初始化：已完成`）；已有文件时增量补充已落地事实，并同步更新**本次用户已授权改造范围内**的旧约束（如去 ROS、新目录）。多端 Monorepo 有局部 `apps/<app>/AGENTS.md` 时就近同步。
- **`README.md`**：用户可见行为、构建/运行/部署方式变化时增量更新，命令须已实跑通过，否则标 `待验证`。
- **长期设计文档**：将本次 `design.md` 及独立领域文档（`database.md`、`security.md`、`interaction.md`、`ui.html`/`ui.md` 视觉基调）中长期有效的结论，以“当前现状”口吻合并进 `doc/architecture.md` 与 `doc/design/<domain>.md`。
- **任务目录**：`plan.md` 全部切片标 `已完成` 并附终验依据；`doc/changes/<id>/` 保留作历史。

## 5. 交付汇总

简洁列出：产物路径、完成切片、验证命令与结果（含环境受限未测项）、「自动决策与假设」（汇总 `spec.md` 与 `plan.md`）、剩余风险与待办，以及**本次使用的 skills**。

> 首次建立 `doc/` 目录结构或需查阅文件归属时，读 [文档布局](references/artifact-layout.md)。
