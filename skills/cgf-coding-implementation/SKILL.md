---
name: cgf-coding-implementation
description: Write maintainable code for features, bug fixes, refactors, migration slices, and review fixes, always with proportional self-verification (build + affected tests). Use when implementing code, fixing bugs, executing plan slices, refactoring, or addressing review feedback (编写代码、功能实现、修Bug、重构、评审返修).
---

# 编程实现

<!-- cgf-common:start -->
> **公共约定**（单 Skill 独立生效）：
> 1. **约束与模式**：先读 `AGENTS.md`（不另建 `CLAUDE.md`/`GEMINI.md`），区分事实/假设/待确认。默认**协作模式**（关键分叉用原生选择工具确认）；用户要求“全自动交付/不用问我直接做完”时为**托管模式**（不中途提问，按“顺应既有工程+最简稳健可逆”拍板并记入「自动决策与假设」）。
> 2. **分级与闭环**：S 单点直做（不建任务目录）；M 多文件/多切片/仓内接口 → `design` 出 `plan.md` → 闭环；L 为 0→1、需求模糊、对外或跨端契约、改造重构或架构分叉 → `requirements` → `design` → 闭环。闭环 = `implementation` ↔ `testing-and-review` → PASS 归档回写。超档即升级。
> 3. **产物位置**：M/L 或实际发布落盘到 `doc/changes/<yyyymmdd>-<feature>/`（同特性尚无 `plan.md`、未全完成或后续发布时复用；历史旧目录如 `doc/code_plan/` 原位保留不搬，新任务默认走 `doc/changes/`，除非 `AGENTS.md`/用户另行指定）；长期现状只在 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。文档禁含密钥。
> 4. **红线与工具**：生产发布、对外发版、远端/破坏性迁移、超出本次授权范围删改 `AGENTS.md` 既有硬约束，均须用户明确授权；同一阻塞问题经 **3 轮修复复验** 仍失败（或单任务总返修超 6 轮）即熔断停机并汇报。当前环境已有匹配的专项 Skill / MCP / 工具时优先调用（不擅自安装），冲突以本工作流边界、门禁与产物约定为准。
<!-- cgf-common:end -->

## 职责

把明确目标或 `plan.md` 切片落为高质量生产代码与测试；不触发远端部署。贴合既有工程惯例，做最小必要改动，不顺手做无关重构或功能扩张。

- **中途升级**：实施中若发现超档且尚无上游产物——涉及对外/跨端契约或需求边界变化升 L 级（转 `cgf-coding-requirements-analysis`），涉及仓内跨模块接口、并发锁归属或多切片升 M 级（转 `cgf-coding-design`）。升级前保留有效复现测试，暂缓未确认的试探改码；协作模式先向用户简报范围扩大并确认。

## 1. 代码质量硬规范

- 所有语言：[编码质量红线](references/coding-standards.md)；**C/C++ 项目必读** [C/C++ 项目约定](references/cpp-conventions.md)；其他语言从 `AGENTS.md`、项目 linter/formatter 与邻近代码。
- 存在任务设计文档时，编码须对齐适用的 `design.md`、`database.md`、`security.md`、`interaction.md`、`ui.html`/`ui.md` 与 `contracts/`（无 UI 设计稿时遵循 [交互与 UI 规范](../cgf-coding-design/references/interaction-ui.md) 视觉方向，未安装同级 Skill 时做到克制、沿用既有组件库、不套用 AI 模板）。
- 命中性能热点（高频热路径、大规模数据处理、低延迟/高吞吐约束或已定位瓶颈）时读 [性能热点规范](references/performance.md)；普通代码直接写清晰可维护的一版。

## 2. 分场景做法

- **新功能 / 切片**：同步更新调用方、配置与自动化测试（主路径 + 关键边界/失败路径）。0→1 或目录重组切片按 `design.md` 目标目录（无设计时按生态惯例）随构建入口与真实代码建目录。可并行的独立切片可并行实施，但 `plan.md` 仅由主代理统一更新。
- **Bug 修复**：先复现或定位失败路径，优先补回归测试再修根因。
- **重构 / 迁移切片**：改前与改后均跑通行为基线（或 `design.md` 已登记的替代验证方案）；每片保持可构建、可回退（处于特性分支且用户未禁提交时，推荐按片本地 commit 保持 diff 清晰）；删除旧代码仅在计划指定片执行并确认零引用。
- **评审 / 冒烟返修**：逐条核对失败证据——局部代码/配置/构建缺陷直接修；模块/契约/状态或领域设计缺陷转 `cgf-coding-design`；需求基线问题转 `cgf-coding-requirements-analysis`。对证据不成立的建议不盲从，把源码/约束反驳依据记入 `review.md` 供复验核实。

## 3. 最小自测（始终执行）

每片或修复完成必跑与风险相称的 **lint / typecheck / 构建 + 受影响测试**，修到零新增报错与告警；受环境限制无法运行的如实说明，**严禁伪造通过**。C/C++ 涉及指针、缓冲区或并发的 S 级改动（不进 `testing-and-review` 时）在环境支持下按 `cpp-conventions.md` 跑 ASan+UBSan（并发在独立构建目录另跑 TSan）。

## 4. 产出与流转

- **`plan.md`（存在时）**：开始标 `进行中`，自测通过标 `待验收` 并填入自测命令与结果（**不标 `已完成`**，留待 `testing-and-review` PASS 归档）。
- **闭环流转**：存在 `plan.md` 或属 M/L 级任务即处于闭环中——默认按序完成全部切片与最小自测后统一转 `cgf-coding-testing-and-review`（高风险基线片或用户要求时可中途阶段送审）。
- **S 级单独交付**：简洁汇报改动要点、关键文件、实跑命令与结果、剩余限制（托管模式另列「自动决策与假设」），以及**本次使用的 skills**；涉及内存/并发/安全等高风险改动时主动提示或转交 `cgf-coding-testing-and-review`；若改及长期有效目录或构建命令，同步更新 `AGENTS.md`/`README.md`。
