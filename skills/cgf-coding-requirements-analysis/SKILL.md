---
name: cgf-coding-requirements-analysis
description: Define external black-box contracts in two views: forward feature specs (PRD/SRS/prototype) and refactor compatibility baselines (preserved behaviors, old-to-new mapping, acceptance criteria). Use when requirements are unclear/changing, starting 0-to-1 or a refactor, or writing spec.md (需求分析、需求澄清、需求文档、PRD/SRS、原型、改造兼容基线).
---

# 需求与兼容基线分析

<!-- cgf-common:start -->
> **公共约定**（独立生效）：
> 1. **事实与记忆**：先读 `AGENTS.md`（缺读配置与源码；禁建 `CLAUDE.md`/`GEMINI.md`）与 `status.md`（若有），分事实/假设/待确认。长期工程现状仅 `cgf-coding-context` 写 `AGENTS.md`/`README.md`（需求明定用户/CLI 用法节随 `implement` 切片改审）；`spec.md`（无则 `design.md`）已授权「约束变更说明」优先旧约束。
> 2. **双模式与红线**：单阶段独立调用**做完即停**；仅 `cgf-coding-workflow` 或显式 `auto` 连续推进（歧义按最简稳健可逆拍板记 `status.md`）。生产/对外发版、远端/破坏性迁移、超授权改 `AGENTS.md` 硬约束须授权；同阻塞 **3 轮** 或累计 **6 轮** 返修复验败即熔断。
> 3. **两层产物**：多阶段建/复用未完 `doc/changes/<yyyymmdd>-<slug>/`（首落盘建 `status.md`：任务性质/模式/Verify(`V1`回归`V2`评审`V3`改造零残留`V4`冒烟)/护栏/轮次`Round·k/3·m/6·r/3`/基线命令/阶段进度/决策/缺陷风险/工具；S 级（单点改/单模块纯补测）不建目录；旧目录 `doc/specs/`、`docs/` 原位保留；默认 `doc/`）。长期归 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。禁密钥；源码禁放展示稿/demo/原型/构建产物。
> 4. **外部优先**：按插槽探测已装 Skill/MCP/插件/子代理并优先调用（禁擅装）；委派透传 `AGENTS.md`（含已授权「约束变更说明」）、护栏与落盘路径，冲突以本工作流与 `AGENTS.md` 为准并清越界写入，产出经门禁回收并登记。
<!-- cgf-common:end -->

外部黑盒视角产可验证契约；**不写内部技术选型、算法路线、模块拆分与类复用**（交 `design`），用户硬约束入「约束」。
- **外部插槽**：定向调研检索 Skill/MCP、原型生成 Skill（仅调研和讨论稿；**禁逆向补全仓历史 PRD**）。

## 1. 核查与双视图
- 读 `context.md`（若有）、`AGENTS.md` 与受影响代码，只提取外部行为与边界；既有文档只核冲突缺漏；零文档旧仓只分析本次范围。变更/打回复用原目录（**原 S 级升级接入时新建 `doc/changes/<id>/` 与 `status.md`，登记已有复现测试与既有 `Round N·k/3·m/6`，并将既有 S 级评审摘要作 `Round 1..N` 迁入 `review.md`；若有未清试探改码/原起点 commit 一并记入 `status.md` 供 `design` 首片处理**），协作确认前不覆写原基线。
- **正向需求视图**（新建/模糊需求）：目标、场景、外部流程、规则、异常权限、非功能、范围/非目标、对外接口形态（API/头/回调/协议语义与兼容）、可验证验收条件（多端标 `[Server]`/`[Web]`）。
- **改造/兼容基线视图**（去框架/换交付形态/重组目录/大迁移**必增三节**）：① **保持不变的外部行为清单**；② **变化的对外形态**（旧→新映射与兼容策略）；③ **兼容验收方式**（特征测试、黄金输出、回放或 L1–L3 降级口径，具体级别交 `design` 确定并回刷）。
- **约束变更说明**：用户明确要求改 `AGENTS.md` 旧硬约束时登记于 `spec.md`「约束变更说明」；仅**自主推断**冲突时停问。

## 2. 澄清与辅助
- **`step`/协作**：1–2 句复述；按决策树每次问 1 根问题，独立细节 2–4 题合并；只消化业务/黑盒 `待确认`。
- **`auto`**：跳过访谈，结合仓库事实拍板并同步记入 `spec.md` 与 `status.md`「自动决策与假设」。
- **调研**：定向检索附来源链接与日期，默认入 `spec.md`（篇幅大独立 `research.md`）。**原型**：仅文字难对齐时落盘 `doc/changes/<id>/prototype.html`（页首标“需求讨论稿”及模拟行为，**禁入源码目录**）。

## 3. 产出与出口（独立调用即停）
- **`spec.md`**（必选）及按需独立 **`spec-srs.md`**（仅合规/合同要求）。
- **创建或更新 `status.md`**：标记 `specify: 已完成`（未跑前置 `context` 标 `跳过`），按任务性质补齐/校正 `Verify` 勾选与护栏，登记关键产物、待确认/自动决策与外部工具。
- 汇报路径、待确认项与所用外部工具后**立即停止**，不擅跳转下游。
