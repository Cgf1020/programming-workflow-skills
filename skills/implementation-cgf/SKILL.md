---
name: implementation-cgf
description: Write high-quality, maintainable code for features, bug fixes, refactors, and review fixes. Use when implementing code, fixing bugs, refactoring, or addressing review feedback; runs targeted self-verification standalone or hands off to testing-and-review-cgf in a full closed loop (编写代码、功能实现、修Bug、重构、评审返修).
---

# 编程实现

先加载并遵循 `workflow-core-cgf`（不支持嵌套激活时读取 [全局工作流](../workflow-core-cgf/SKILL.md)）。

## 职责与执行方式

- **职责边界**：把明确目标或 `doc/code_plan/` 任务切片转化为高质量生产代码与配套测试；不自动触发发布与部署（交由 `deployment-and-ops-cgf`）。
- **执行方式（全局 §5）**：涉及特定语言、框架、前端 UI、数据库/ORM、平台 SDK 或调试重构时，若环境中有对应的专项编码/最佳实践 Skill 或工具，优先调用；**没有则由模型按项目既有代码风格自主发挥**。所有代码均须严守以下规范。

## 1. 大方向与明确规范

- **大方向**：贴合项目既有工程惯例，严格围绕当前目标或切片做最小必要改动，不顺手做无关重构或未经确认的功能扩张（UI 实现须忠于 `doc/design/` 视觉方案；无设计文档时遵守 `design-phase-cgf` 的 UI 方向规范）。单一局部小改动若演变为跨模块或复杂状态变更，先转 `code-design-cgf`。
- **代码质量硬规范**：
  - 跨语言通用底线见 [编码质量红线](references/coding-standards.md)；
  - **C/C++ 项目必须额外遵守** [C/C++ 项目约定](references/cpp-conventions.md)；
  - 其他语言细节以根目录 `AGENTS.md`、项目 linter/formatter 配置及邻近代码为准。
- **分场景执行规范**：
  - **新功能 / 切片**：同步更新受影响的调用方、配置及自动化测试（覆盖主路径与关键边界/失败路径）。
  - **Bug 修复**：先复现或定位可验证的失败路径，优先补充回归测试再修根因。
  - **评审 / 测试 / 构建冒烟返修**：逐条核对 `testing-and-review-cgf`（内环）或 `deployment-and-ops-cgf`（外环）报告的失败证据；局部代码/配置/构建脚本缺陷直接修复，涉及模块边界/契约/状态归属的设计缺陷先转 `code-design-cgf`；证据不成立的建议不盲从修改，须写明源码或约束依据。
- **自测分工与流转规范（全局 §3）**：
  - **单独调用本 Skill**：必须与改动风险相称地运行项目 lint / typecheck / 构建及受影响测试并修复至全绿（零新增报错/告警；受环境限制无法运行的如实说明原因与风险，严禁伪造通过）。
  - **完整闭环 / 全自动托管模式**：跳过开发者自测，编码或返修完成后直接交由 `testing-and-review-cgf` 统一测试与评审。

## 2. 要什么 & 怎么写

- **生产代码与测试代码**：写入项目既有源码与测试目录（无既有约定时遵循 [目录文件布局](../workflow-core-cgf/references/project-artifact-layout.md)）。
- **任务计划状态更新**：存在 `doc/code_plan/` 时，实施前将当前切片标为 `进行中`，完成后更新为 `已完成`（单独调用填入自测命令与结果证据；完整闭环注明待 `testing-and-review-cgf` 验证）。
- **交付说明**（单独调用直接收尾时）：简洁汇报改动要点、关键修改文件、实际执行的检查命令与结果、剩余限制。
