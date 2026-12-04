---
name: testing-and-review-cgf
description: Act as the independent testing and code review quality gate for code changes. Verify acceptance criteria, regressions, and code defects, and drive the closed-loop fix-and-reverify cycle until clean.
---

# 测试与代码评审（质量闸门）

先遵循 `workflow-core-cgf` Skill 中的 [全局工作流](../workflow-core-cgf/SKILL.md) 与 [目录文件布局](../workflow-core-cgf/references/project-artifact-layout.md)。

## 职责与边界

本 Skill 是**编码质量闭环的独立质量闸门**：站在验收与评审视角验证代码变更是否达标，**默认不直接修改产品代码**。

- **与 `implementation-cgf` 的测试分工**：单独编码时由 `implementation-cgf` 负责开发期针对性自测；**在用户指定的完整闭环中，`implementation-cgf` 可跳过自测，由本 Skill 统一兜底执行构建、lint/typecheck、完整/回归测试与基于 Diff 的深度代码评审**。若上游已提供且代码/环境未变，直接复用已有真实命令输出，不机械重跑。
- **与 `deployment-and-ops-cgf` 的分工**：本 Skill 验证代码与构建产物正确性，不负责部署后线上冒烟与健康检查。

## 1. 明确范围与加载上下文

确认变更范围（分支/提交/PR/本地工作区；未指定时默认覆盖 staged、unstaged 及相关 untracked 文件）、比较基准和验收依据（按需读取相关需求、设计、`doc/code_plan/` 及语言规范）。按请求需要执行**独立测试**、**代码评审**或**两者并行**。

## 2. 独立测试验证

1. 按项目既有命令（文档/CI/包配置）运行构建、lint/typecheck（若上游跳过）及完整或受影响范围的测试套件（单元、集成、E2E），不凭空编造命令。
2. 对照需求/切片验收条件逐项检查：主路径、关键边界、空值/异常输入、权限/安全边界与潜在回归面是否已有足够测试覆盖。
3. 如实记录实际执行的命令、通过/失败/跳过数、覆盖行为及环境限制；若只要求审查不执行测试，明确标注测试未运行。

## 3. 深度代码评审（缺陷清单）

聚焦本次变更及相关调用链，只报告**有具体触发场景和源码证据**的问题（不把既有旧问题算成新引入缺陷，不提纯个人风格偏好）：

- **正确性与边界**：逻辑错误、off-by-one、空值/未定义处理、类型边界、时区/编码/精度问题。
- **错误处理与资源**：静默吞异常、错误码/提示误导、连接/文件/锁/定时器在异常路径泄漏。
- **状态、并发与数据**：竞态条件、非原子更新、事务缺失、写操作非幂等、数据库迁移破坏兼容性。
- **安全与权限**：注入风险、越权/漏鉴权、敏感信息泄露或写入日志、XSS/CSRF。
- **架构与可维护性**：破坏模块边界或既有契约、过度抽象或死代码、明显 N+1 性能坑、遗漏同步更新的调用方/配置/测试。

**外部审查工具协作**（仅在用户点名或环境提供高价值专项审查器时）：先核实前置条件，将外部输出视为待核实线索，逐条回到源码与 diff 去重验证，剔除误报后归一到本 Skill 结论。

### 严重度分级
- **Blocker（阻断）**：崩溃、数据损坏/丢失、严重安全漏洞、核心验收条件失败、构建/测试不通过。
- **Major（严重）**：明显功能缺陷、高概率边界 Bug、资源泄漏、严重性能退化、破坏公共契约或缺少关键测试。
- **Minor（一般）**：局部可读性/维护性问题、次要边界改进。
- **Suggestion（建议）**：可选优化，不阻塞合入。

每条发现写清：`严重度`、`文件:行号`、`触发场景与影响`、`源码/测试证据`、`建议修复方向`。无问题时明确写“未发现阻断问题”及审查范围限制。

## 4. 质量闸门判定与闭环流转（核心）

### 判定结果
- **PASS（闭环结束）**：零 `Blocker`、零 `Major`，且所有必需验收测试通过。
  - 若任务关联 `doc/code_plan/`，更新最终验证状态与证据。
  - 清理 `.pro_workflow/testing_and_review/` 下的本次临时报告（若用户要求永久留档，整理后移入 `doc/`）。
  - 如变更影响用户可见行为或构建/运行方式，按 [全局工作流](../workflow-core-cgf/SKILL.md) 更新根目录 `README.md`。
- **FAIL（进入返修闭环）**：存在任意 `Blocker` / `Major` 或验收测试失败。
  - **局部实现/测试缺陷** → 交给 `implementation-cgf` 修复 → **回到本 Skill 复验受影响测试与修改 diff**。
  - **代码模块结构/接口契约/状态设计缺陷** → 先交给 `code-design-cgf` 修订受影响设计与计划 → `implementation-cgf` 实施 → **回到本 Skill 复验**。
  - **需求或上游领域设计（交互/系统宏观架构/数据库/安全）有误** → 回退到 `requirements-analysis-cgf` 或 `design-phase-cgf` 修正。
  - 循环执行直至达到 **PASS**。

### 报告输出
- 轻量局部检查直接在对话中给出结论与证据即可。
- 需留档、用户要求报告或外部工具产生交付文件时，写入临时报告 `.pro_workflow/testing_and_review/<feature>.md`（版本项目加 `<version>/`），仅写适用章节：目标与范围、测试结果、审查发现、剩余风险、闸门结论（`PASS / FAIL`）。
