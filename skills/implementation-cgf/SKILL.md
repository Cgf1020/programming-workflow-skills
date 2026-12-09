---
name: implementation-cgf
description: Write high-quality, maintainable code for features, bug fixes, refactors, and review fixes. Use when implementing code, fixing bugs, refactoring, or addressing review feedback; runs targeted self-verification standalone or hands off to testing-and-review-cgf in a full closed loop (编写代码、功能实现、修Bug、重构、评审返修).
---

# 编程实现

先加载并遵循 `workflow-core-cgf`（不支持嵌套激活时读取 [全局工作流](../workflow-core-cgf/SKILL.md)）。

## 职责与边界

编码质量闭环的执行核心：把明确目标或任务切片转化为生产代码；单独调用时完成开发者自测，完整闭环中测试交由 `testing-and-review-cgf`（见全局工作流 §3）。

- **编码规范**：遵循 [编码质量红线](references/coding-standards.md)；C/C++ 项目额外遵循 [C/C++ 项目约定](references/cpp-conventions.md)，其他语言以项目指令文件、linter/formatter 配置和邻近代码为准。

## 1. 上下文与计划

1. 只读取与本次改动相关的需求、领域设计和 `doc/code_plan/`；无上游文档时依据用户目标与源码事实推进。
2. **已有 `doc/code_plan/`**：按切片顺序推进，开始标 `进行中`，完成后更新状态（单独调用附自测证据；完整闭环标明待 `testing-and-review-cgf` 验证）。
3. **单一局部小改动**（单函数修复、配置/文案调整）：对话中简短说明修改点后直接写，不建计划；改动演变为跨模块或复杂状态变更时，先转 `code-design-cgf`。

## 2. 按场景编码

- **新功能 / 切片**：按既定契约与切片边界实现最小必要范围，同步更新受影响的调用方、Schema、配置，并编写对应测试代码。
- **Bug 修复**：先复现或定位可验证的失败路径，优先补能复现原 Bug 的回归测试，再修根因。
- **审查/测试返修**：
  1. 逐条核对 `testing-and-review-cgf` 报告的缺陷与证据；
  2. 局部实现缺陷直接修复（单独返修时先跑针对性自测，完整闭环直接交回复验）；
  3. 涉及模块边界/接口契约/状态所有权的设计缺陷，先转 `code-design-cgf` 修订后再实施；
  4. 证据不成立或不采纳的建议，写明源码或约束依据，不盲目改。

## 3. 开发者自测（仅单独调用时）

与改动风险相称地执行：

1. 运行项目已有的 lint / typecheck / 构建，零新增报错与告警；
2. 新增行为补测试（主路径 + 关键边界/失败路径），Bug 修复验证原失败路径与回归面；
3. 运行受影响的测试套件；失败就修复重跑直至全部通过。受环境限制无法运行的检查，说明原因与剩余风险，不伪造通过。

## 4. 收尾

- **完整闭环**：编码完成后交给 `testing-and-review-cgf`；评审提出问题按第 2 节返修后再次交回复验。
- **小改动直接收尾**：用户未要求独立评审时，自测全绿后汇报改动内容、关键文件、实际执行的检查命令及结果、剩余限制。
- 构建发布、迁移或部署交由 `deployment-and-ops-cgf`，本 Skill 不自动触发部署。
