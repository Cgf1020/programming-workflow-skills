---
name: cgf-coding-requirements-analysis
description: Define external black-box contracts: forward specs (PRD/SRS/prototype) and refactor compatibility baselines (preserved behaviors, old-to-new mapping, acceptance criteria) in spec.md (需求分析、需求澄清、PRD/SRS、原型、改造兼容基线).
---

# 需求与兼容基线分析

<!-- cgf-common:start -->
> **公共约定**（独立生效）：
> 1. **记忆**：先读 `AGENTS.md`（缺读配置源码；禁建 `CLAUDE.md`/`GEMINI.md`）与 `status.md`，分事实/假设/待确认。长期现状仅 `cgf-coding-context` 写 `AGENTS.md`/`README.md`（明定用户/CLI 用法节随 `implement` 改审）；`spec.md`（无则 `design.md`）已授权「约束变更说明」优先旧约束。
> 2. **双模式/红线**：单阶段独立调用即停（`auto` 仅本阶段免问记档，不跳下游）；跨阶段连跑仅 `cgf-coding-workflow` 的 `auto`（`step` 每阶段停）。生产/发版、远端/破坏性迁移、超授权改 `AGENTS.md` 须授权；返修复验同阻塞 `≥3/3` 或累计 `≥6/6` 熔断。
> 3. **产物**：多阶段建/复用 `doc/changes/<yyyymmdd>-<slug>/`（首落盘建 `status.md`：性质/模式/`V1–V4`/护栏/轮次`Round·k/3·m/6·r/3`/基线起点/进度/决策/风险/工具；S 级单点/纯补测不建目录；旧 `doc/specs/`、`docs/` 原位留）。长期归 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。禁密钥；源码禁放展示稿/demo/原型/产物。
> 4. **能力优先**：匹配已装 Skill/MCP/插件/子代理或宿主原生能力（问答/检索/LSP/联网/浏览器/子代理等）优先调用（禁擅装；用户快捷命令仅 `step` 提示；`auto` 跳过提问/访谈）。委派必透传运行模式（`auto` 禁提问）、`AGENTS.md`（含已授权变更说明）、护栏与路径；禁外部元 Skill 劫持路由/跳门禁/擅自提交推送，冲突以本流与 `AGENTS.md` 为准并清越界写入，产出核验登记。
<!-- cgf-common:end -->

黑盒视角产可验证契约；**不写内部选型、算法、模块拆分与复用**（交 `design`），硬约束入「约束」。
- **外部边界**：守黑盒、禁逆向补历史 PRD；原型仅落 `doc/changes/<id>/prototype.html`。

## 1. 核查与双视图
- 读 `context.md`（若有）、`AGENTS.md` 与受影响代码，仅提外部行为边界；既有文档只核冲突缺漏；零文档仓仅分析本次范围。变更复用原目录，确认前不覆写原基线。S 级升级建 `doc/changes/<id>/` 与 `status.md`，承接 S→M 包（复现测试/起点 commit/未清改码/`recon` 结论/`Round·k/3·m/6`/评审摘要——`recon` 落 `context.md` 标 `context (recon):已完成`、评审摘要迁 `review.md`）。
- **正向视图**（新建/模糊）：目标、场景、流程、规则、异常权限、非功能、非目标、对外接口形态（语义与兼容）、可验证验收条件（多端标 `[Server]`/`[Web]`）。
- **改造兼容基线**（等价改造/换交付形态/重组/迁移**必增三节**）：① **保持不变外部行为**；② **变化对外形态**（旧→新映射/兼容）；③ **兼容验收方式**（特征测/黄金输出/回放或 L1–L3 降级，由 `design` 定级回刷）。
- **约束变更说明**：用户明要求改 `AGENTS.md` 旧硬约束登记于此；仅自主推断冲突时停问。

## 2. 澄清与辅助
- **`step`**：无访谈/问答工具时 1–2 句复述、每次 1 根问题、独立细节 2–4 题合并（分叉多提示用户侧访谈命令）；仅消化业务/黑盒 `待确认`。
- **`auto`**：免问保守拍板，同步记 `spec.md` 与 `status.md`「自动决策与假设」。
- **调研**附链接日期入 `spec.md`（大篇幅独立 `research.md`）。**原型**仅文字难对齐时落 `prototype.html`（页首标“需求讨论稿”与模拟行为）。

## 3. 产出与出口（独立即停）
落 **`spec.md`**（及合规/合同按需 `spec-srs.md`），建/更 `status.md` 标 `specify:已完成`（未跑前置标 `context (recon/init):跳过`；独立调用显式 `auto` 时新建 `运行模式` 仍记 `step` 并在决策注本阶段免问），校正 `Verify`/护栏并登记产物、待确认/自动决策与工具。汇报后**即停**不跳下游。
