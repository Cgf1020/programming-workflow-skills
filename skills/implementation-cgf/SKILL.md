---
name: implementation-cgf
description: Write high-quality, maintainable code for features, bug fixes, refactors, and review fixes. Use when implementing code, fixing bugs, refactoring, or addressing review feedback; runs targeted self-verification standalone or hands off to testing-and-review-cgf in a full closed loop (编写代码、功能实现、修Bug、重构、评审返修).
---

# 编程实现

先加载并遵循 `workflow-core-cgf` Skill（优先激活该 Skill；若客户端不支持嵌套激活，再直接读取 [全局工作流](../workflow-core-cgf/SKILL.md) 与 [目录文件布局](../workflow-core-cgf/references/project-artifact-layout.md)）。

## 职责与边界

本 Skill 是**编码质量闭环的执行核心**：把明确目标或任务切片转化为干净、健壮、可验证的生产代码；单独使用时完成**开发者自测**，在用户指定的完整闭环中可将测试统一交由 `testing-and-review-cgf` 执行。

- **编码质量必读**：编写或修改任何代码时，遵循 [通用编码质量红线](references/coding-standards.md)。
- **语言专项规范**：C/C++ 项目必须额外读取 [C/C++ 项目约定](references/cpp-conventions.md)；其他语言优先遵循项目自身的 `AGENTS.md`、linter/formatter 配置及邻近代码风格，不加载 C++ 规则。

## 1. 读清上下文与任务入口

1. 按需盘点并只读取与本次改动相关的需求（`doc/specs/`、`doc/requirements/`）、领域设计（`doc/design/`）和实施计划（`doc/code_plan/`）；无上游文档时直接依据用户目标与源码事实推进。
2. 只探查与本次变更相关的代码路径、调用方、数据模型、配置与测试，复用项目既有模式与公共工具，不引入个人偏好的无关重构。
3. **计划管理**：
   - 已有 `doc/code_plan/` 计划时，按切片顺序推进，每项开始标 `进行中`，完成后更新状态（单独自测时附实测证据；走完整闭环跳过自测时标明待 `testing-and-review-cgf` 统一验证）。
   - **单一局部小改动**（如单函数修复、配置/文案调整）直接在对话中简短说明修改点后开写，无需强建 `doc/code_plan/`；若改动超出预期、演变为跨模块或复杂状态变更，先转 `code-design-cgf` 拆清契约与切片再写。

## 2. 按场景高质量编码

- **新功能 / 切片实现**：严格按既定契约与切片边界实现最小必要范围，同步更新直接受影响的调用方、Schema、配置或注释，并按需编写对应的单元测试/集成测试代码。
- **Bug 修复**：
  1. 先复现失败或从日志/调用链定位可验证的失败路径；
  2. 区分**根因与表象**，禁止只打补丁掩盖症状；
  3. 优先编写或补充能复现原 Bug 的回归测试，再修复根因并验证。
- **审查/测试返修（闭环执行）**：
  1. 逐条核对 `testing-and-review-cgf` 报告的缺陷与源码/需求证据；
  2. **局部实现缺陷**（逻辑错误、边界遗漏、异常处理、缺少测试等）：直接修复（完整闭环下可直接交回 `testing-and-review-cgf` 复验，单独返修时先跑针对性自测）；
  3. **涉及模块边界/接口契约/状态所有权的设计缺陷**：先转 `code-design-cgf` 修订受影响设计与计划，再回到本 Skill 按新设计实施；
  4. 对证据不成立或不采纳的建议，写明源码或约束依据，不为了清评论盲目改坏代码。

## 3. 开发者自测小闭环（完整闭环可跳过）

- **用户指定走完整闭环时（从设计到最终产品生成，后续直接进入 `testing-and-review-cgf`）**：**本节开发者自测可跳过**，完成编码与测试代码编写后直接交由 `testing-and-review-cgf` 统一执行构建、测试与代码评审，避免重复执行检查。
- **单独调用本 Skill（不进入 `testing-and-review-cgf`）时**：必须执行与改动风险相称的**自动化自测闭环**：
  1. 运行项目已有的 `lint` / `typecheck` / 构建编译，确保零新增报错与告警。
  2. 为新增行为补充单元测试或集成测试（覆盖主路径 + 关键边界/失败路径）；Bug 修复验证原失败路径与回归面。
  3. 运行受影响的针对性测试套件。**任何检查失败就立即在本地修代码重跑，直到全部通过**；若受环境限制无法运行某项检查，明确说明原因与剩余风险，绝不伪造通过。

## 4. 闭环出口与收尾

- **进入独立验收**：处于完整编码闭环中的任务，编码完成（可跳过本地自测）后直接交给 `testing-and-review-cgf` 统一执行测试与代码评审；若评审提出问题，按第 2 节返修后再次交回 `testing-and-review-cgf` 复验。
- **小改动直接收尾**：边界明确的局部小改动且用户未要求独立评审时，在自测全绿后简明汇报：改动内容、关键文件、实际执行的检查命令及结果、剩余限制。
- 涉及构建发布、迁移或部署验证时交由 `deployment-and-ops-cgf`，本 Skill 不自动触发部署。
