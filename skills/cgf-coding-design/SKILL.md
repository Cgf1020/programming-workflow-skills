---
name: cgf-coding-design
description: Produce fit-for-purpose design: executable vertical-slice plan (plan.md), code-level contracts (LLD), and when needed HLD/architecture with option comparison plus interaction/UI, database, security, realtime-concurrency, or refactor-migration design. Use for M/L planning, 0-to-1, refactors, directory reorganization, architecture decisions, or design-level review fixes (设计、架构、HLD、LLD、模块拆分、接口契约、任务切片、开发计划、重构方案).
---

# 设计与任务拆分

<!-- cgf-common:start -->
> **公共约定**（单 Skill 独立生效）：
> 1. **约束与模式**：先读 `AGENTS.md`（不另建 `CLAUDE.md`/`GEMINI.md`），区分事实/假设/待确认。默认**协作模式**（关键分叉用原生选择工具确认）；用户要求“全自动交付/不用问我直接做完”时为**托管模式**（不中途提问，按“顺应既有工程+最简稳健可逆”拍板并记入「自动决策与假设」）。
> 2. **分级与闭环**：S 单点直做（不建任务目录）；M 多文件/多切片/仓内接口 → `design` 出 `plan.md` → 闭环；L 为 0→1、需求模糊、对外或跨端契约、改造重构或架构分叉 → `requirements` → `design` → 闭环。闭环 = `implementation` ↔ `testing-and-review` → PASS 归档回写。超档即升级。
> 3. **产物位置**：M/L 或实际发布落盘到 `doc/changes/<yyyymmdd>-<feature>/`（同特性尚无 `plan.md`、未全完成或后续发布时复用；历史旧目录如 `doc/code_plan/` 原位保留不搬，新任务默认走 `doc/changes/`，除非 `AGENTS.md`/用户另行指定）；长期现状只在 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。文档禁含密钥。
> 4. **红线与工具**：生产发布、对外发版、远端/破坏性迁移、超出本次授权范围删改 `AGENTS.md` 既有硬约束，均须用户明确授权；同一阻塞问题经 **3 轮修复复验** 仍失败（或单任务总返修超 6 轮）即熔断停机并汇报。当前环境已有匹配的专项 Skill / MCP / 工具时优先调用（不擅自安装），冲突以本工作流边界、门禁与产物约定为准。
<!-- cgf-common:end -->

## 职责

在需求与 `AGENTS.md` 约束下，产出**刚好够用**的设计与切片计划。**不写产品源码，不创建空目录。**

## 1. 定设计深度与对齐上下文

先读 `spec.md`（及 `spec-srs.md`）、`doc/architecture.md`、`doc/design/` 及相关源码、Schema 与配置，明确沿用与演进边界（无需求文档时写明依据与假设）。按需启用对应层：

| 层 | 触发条件 | 产出 |
| --- | --- | --- |
| **D1 计划** | M / L 级必选 | `plan.md` |
| **D2 代码契约 / LLD** | 跨模块或对外契约、复杂状态机、常规并发/锁/对象所有权、核心数据结构与算法 | `design.md`「代码设计」（多端机器契约落 `contracts/`） |
| **D3 系统 / 领域** | 系统边界或技术选型分叉、0→1、新子系统；涉及页面、持久化、权限/敏感数据、实时或异步回调流水线 | `design.md`「HLD」+ 按需领域文档 |
| **+ 改造标记** | 去框架、换交付形态、重组目录、大范围迁移 | 必读 [重构迁移规范](references/refactor-migration.md) |

## 2. 通用规范

- **沿用与方案比选**：默认沿用已确认架构与惯例；遇影响走向的技术选型、架构或结构分叉时，**至少对比 2 套可行方案**（写清权衡、推荐与未采纳理由；确无替代项则如实说明，不硬凑）。协作模式先请用户拍板再写全稿；托管模式直接拍板记入 `plan.md`。
- **反过度设计**：不为单一实现预建接口层、工厂或纯转发模块；无真实多节点/高负载需求不堆分布式、限流、降级套话；追求深模块（小接口封装复杂度），核心逻辑与外部 I/O 在自然边界隔离。
- **状态与目录**：关键可变状态标明唯一所有者与合法流转；C/C++ 项目在 D2 明确对象所有权、线程上下文与锁归属（参见 [C/C++ 项目约定](../cgf-coding-implementation/references/cpp-conventions.md)，未安装同级 Skill 时按 `AGENTS.md` 执行）。0→1 或重组目录时读 [仓库布局规范](references/repo-layout.md)，在 `design.md` 写出目标目录，由 `implementation` 随代码落地。
- **表达**：用简短类型/函数签名、职责表、状态转换表和 Mermaid 图（图文一致），**不写大段逐行伪代码**。

## 3. 各层内容

- **D3 · HLD 与领域**：HLD 写系统边界、子系统协同、选型比选、核心数据/状态流与外部依赖（贴合 CLI/库/单体/分布式真实形态，不越界写代码细节）。仅按命中读取对应领域规范：
  - 页面/视图/交互 → [交互与 UI 规范](references/interaction-ui.md)
  - 持久化或演进存储 → [数据库设计规范](references/database.md)
  - 敏感数据、权限体系、高风险操作或外部暴露面 → [安全设计规范](references/security.md)
  - 实时/时敏、传感器流水线、**后台线程与异步回调**或高并发背压 → [实时与并发规范](references/realtime-concurrency.md)
  - **需求覆盖自检（必做）**：核对 `spec.md` 核心流程、异常/权限与验收条件均已落地且各领域文档无冲突。
- **D2 · 代码契约 / LLD**：模块边界、对外签名与契约、关键数据结构、状态转换/时序、错误语义、并发/锁与所有权。多端机器契约（OpenAPI/Proto/Schema）放根 `contracts/`；协作模式下确认前可暂放任务目录，设计确认后（进入实施前或首片落地时）落位到根 `contracts/` 并移除任务目录临时副本。
- **D1 · `plan.md`（续做入口）**：
  - **垂直切片**：按依赖排序、端到端可独立验证，先主路径再边界异常，**不按纯技术层横切**。0→1 首片为**行走骨架**（覆盖核心端构建、最小联通含本地 DB 初始化与 `.env.example`/`.gitignore`、测试框架跑通，并约定构建/运行/本地冒烟命令）；全局鉴权系统将最小鉴权闭环紧随骨架之后，确保后续切片默认 fail-closed。
  - **每片必填**：`前置依赖`、`交付能力`、`涉及文件/模块`、`关键契约/约束`、`验收测试点`、`状态`（`未开始 / 进行中 / 待验收 / 已完成 / 阻塞 / 跳过`）、`验收证据`；另附「自动决策与假设」（承接或链接 `spec.md` 决策并补充设计决策）与可并行切片标注。
  - `plan.md` 链接所有适用的设计产物（`design.md`、`database.md`、`interaction.md`、`ui.html`/`ui.md`、`security.md`、`contracts/`），不复制正文。

## 4. 返修与出口

- **返修**：核对源码后只修订受影响的契约与计划；若核实为局部实现缺陷交回 `cgf-coding-implementation`；若发现需求基线冲突转 `cgf-coding-requirements-analysis`。
- **出口**：协作模式下，D3 全稿、用户要求审计划的 M 级 `plan.md`、以及中途升级（S→M/L）须等待用户确认；其余 M 级若为单独调用则交付结束，端到端任务直接进 `cgf-coding-implementation`。托管模式直接转 `cgf-coding-implementation`。
