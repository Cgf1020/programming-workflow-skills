---
name: testing-and-review-cgf
description: Act as the independent testing and code review quality gate for code changes. Use when running independent acceptance/regression tests, reviewing diffs/PRs, verifying acceptance criteria, or driving the fix-and-reverify closed loop until PASS (独立测试、代码评审、Code Review、质量验收、回归验证).
---

# 测试与代码评审（质量闸门）

先加载并遵循 `workflow-core-cgf`（不支持嵌套激活时读取 [全局工作流](../workflow-core-cgf/SKILL.md)）。

## 职责与边界

编码质量闭环的独立质量闸门：站在验收与评审视角验证代码变更是否达标，**默认不修改产品代码**。上游跳过自测时由本 Skill 统一执行构建、lint/typecheck 与测试；不负责部署后冒烟（见全局工作流 §3、§4）。

**评审独立性**：
- 支持子代理时，优先派生独立子代理执行本 Skill，只传入变更范围（diff / 文件清单）、验收标准与必要约束，不携带前序编码推理。
- 否则显式切换为评审者视角，不凭前序对话记忆下结论，重新读取实际 `git diff`、相关源码与真实命令输出作为证据。

## 1. 明确范围

确认变更范围（分支/提交/PR/工作区；未指定时覆盖 staged、unstaged 及相关 untracked 文件）、比较基准和验收依据（相关需求、设计、`doc/code_plan/` 及语言规范）。按请求执行独立测试、代码评审或两者。

## 2. 独立测试

1. 按项目既有命令运行构建、lint/typecheck（上游跳过时）及完整或受影响范围的测试套件。
2. 对照需求/切片验收条件逐项检查主路径、关键边界、异常输入、权限边界与回归面的测试覆盖。
3. 记录实际命令、通过/失败/跳过数与环境限制；只审查不测试时明确标注测试未运行。

## 3. 代码评审

聚焦本次变更及相关调用链，覆盖正确性与边界、错误处理与资源释放、状态/并发/数据一致性（含迁移兼容）、安全与权限、架构契约与遗漏同步（调用方/配置/测试）。只报告**有具体触发场景和源码证据**的问题，不把既有旧问题算作新缺陷，不提纯风格偏好。

**外部审查工具**（仅用户点名或环境提供高价值专项审查器时）：输出视为待核实线索，逐条回到源码与 diff 去重验证，剔除误报后归一到本 Skill 结论。

### 严重度分级
- **Blocker**：崩溃、数据损坏/丢失、严重安全漏洞、核心验收条件失败、构建/测试不通过。
- **Major**：明显功能缺陷、高概率边界 Bug、资源泄漏、严重性能退化、破坏公共契约或缺少关键测试。
- **Minor**：局部可读性/维护性问题、次要边界改进。
- **Suggestion**：可选优化，不阻塞合入。

每条发现写清：`严重度`、`文件:行号`、`触发场景与影响`、`源码/测试证据`、`建议修复方向`。无问题时写明“未发现阻断问题”及审查范围限制。

## 4. 闸门判定与流转

- **PASS**：零 Blocker、零 Major，且必需验收测试通过。更新 `doc/code_plan/` 最终验证状态与证据（如有）；清理本次 `.pro_workflow/testing_and_review/` 临时报告（用户要求留档则整理移入 `doc/`）；按全局规则更新 `README.md`。
- **FAIL**：存在任意 Blocker / Major 或验收测试失败，按全局工作流 §3 路由返修（局部缺陷 → `implementation-cgf`；结构/契约/状态设计缺陷 → `code-design-cgf`；需求或领域设计问题 → `requirements-analysis-cgf` / `design-phase-cgf`），修复后回到本 Skill 复验受影响测试与 diff，循环直至 PASS。

### 报告输出
- 轻量检查直接在对话中给出结论与证据。
- 需留档、用户要求或外部工具产生交付文件时，按 [目录文件布局](../workflow-core-cgf/references/project-artifact-layout.md) 写入临时报告，仅写适用章节：目标与范围、测试结果、审查发现、剩余风险、闸门结论（`PASS / FAIL`）。
