---
name: code-design-cgf
description: Turn a feature, cross-module change, or design-level review finding into clean code-level contracts and executable vertical slices before implementation. Use when planning a multi-file/cross-module feature, complex state flow, refactor, or fixing design-level review issues (代码设计、模块拆分、接口契约、任务切片、开发计划).
---

# 代码设计与任务拆分

先加载并遵循 `workflow-core-cgf`（不支持嵌套激活时读取 [全局工作流](../workflow-core-cgf/SKILL.md)）。

## 职责与执行方式

- **职责边界**：编码质量闭环的入口与结构级返修点——在既定需求与系统架构下，完成**代码模块边界、接口契约、关键状态流与可独立验收的任务切片**。**不写产品源码**；单一局部小改动直接跳过本 Skill 进 `implementation-cgf`。
- **执行方式（全局 §5）**：环境中有开发规划、代码架构设计或对应技术栈模式类 Skill / 工具时优先调用；**没有则由模型探查现有代码库风格后自主发挥**。产出必须符合以下规范与写法。

## 1. 大方向与明确规范

- **大方向**：顺应项目既有目录、依赖与测试惯例设计模块与契约；追求接口小而清晰、内部封装复杂度（深模块），核心逻辑与外部 I/O 在自然边界隔离以便测试。
- **明确规范**：
  - **结构不过度设计**：只在模块/接口层面做决定——不为只有一种实现的能力规划接口层、工厂或纯转发模块，模块划分以“能独立变化、能独立测试”为准；函数体与代码内部实现细节交给 `implementation-cgf`。
  - **状态归属与方案比选**：每份关键可变状态明确唯一所有者与合法流转；存在重大结构分叉时对比 2 种方案（协作模式给推荐请用户拍板，全自动托管模式直接选定最简稳健方案并记入 `doc/code_plan/` 的 `自动决策与假设`）。C/C++ 项目在模块/接口设计阶段同步明确核心类的对象所有权、线程上下文与锁归属（参见 [C/C++ 项目约定](../implementation-cgf/references/cpp-conventions.md)）。
  - **垂直切片硬约束**：任务必须拆为**按依赖排序、端到端可独立验证的垂直能力切片**（先打通最小主路径，再叠边界/权限/异常），**严禁按纯技术层横切成无法独立验收的孤立步骤**。
  - **返修边界**：处理内环评审或外环构建/冒烟回流的结构级返修时，核对源码后只修订受影响的契约与计划；若核实仅为局部实现缺陷，写明依据交回 `implementation-cgf`。

## 2. 要什么 & 怎么写

路径与命名遵循 [目录文件布局](../workflow-core-cgf/references/project-artifact-layout.md)：

- **表达规范**：契约与状态流统一用**简短类型/函数签名、模块职责表、状态转换表和流程图**表达，**禁止写大段逐行伪代码**。
- **实施计划与任务清单**（中型及以上或多步推进任务必选，落盘 `doc/code_plan/<feature>.md`）：
  - 每个切片明确写出：`前置依赖`、`交付能力`、`涉及文件/模块`、`关键契约或约束`、`具体验收测试点`；
  - 每项带 `状态`（`未开始 / 进行中 / 阻塞 / 已完成 / 跳过`）与 `验收证据` 栏，供后续实施与评审闭环持续更新。
- **代码详细设计文档**（按需，落盘 `doc/design/<feature>-code-design.md`）：仅当模块契约、复杂状态机或核心抽象值得长期沉淀时单独成文；否则直接精炼包含在 `doc/code_plan/` 中。
- **流转出口**：设计与切片就绪后，交由 `implementation-cgf` 按切片顺序实施。
