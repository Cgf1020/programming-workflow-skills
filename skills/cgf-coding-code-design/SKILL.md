---
name: cgf-coding-code-design
description: Turn a feature, cross-module change, or design-level review finding into clean code-level contracts (LLD) and executable vertical slices before implementation. Use when planning a multi-file/cross-module feature, complex state flow, refactor, or fixing design-level review issues (代码设计、LLD、详细设计、模块拆分、接口契约、任务切片、开发计划).
---

# 代码设计与任务拆分

先加载并遵循 `cgf-coding-workflow-core`（不支持嵌套激活时读取 [全局工作流](../cgf-coding-workflow-core/SKILL.md)）。

## 职责与执行方式

- **职责边界**：编码质量闭环的入口与结构级返修点——在既定需求与系统架构下，完成**代码模块边界、接口契约、关键状态流与可独立验收的任务切片**。**不写产品源码**。
- **进入与跳过门槛**：命中任一条件即进入本 Skill——① 涉及跨模块/多端接口或公共契约变更；② 涉及复杂状态机、并发同步、线程上下文或对象所有权归属；③ 需拆分为 ≥2 个可独立验收的垂直切片（含多子代理并行）；④ 协作模式下用户希望先审方案/计划再编码；⑤ 评审或构建冒烟回流的结构级缺陷。均未命中时直接跳过本 Skill 进入 `cgf-coding-implementation`。
- **适用外部能力（全局 §5）**：开发规划、代码架构设计或对应技术栈模式类 Skill、工具或子代理。

## 1. 大方向与明确规范

- **大方向**：顺应项目既有目录、依赖与测试惯例设计模块与契约；追求接口小而清晰、内部封装复杂度（深模块），核心逻辑与外部 I/O 在自然边界隔离以便测试。
- **明确规范**：
  - **结构不过度设计**：只在模块/接口层面做决定——不为只有一种实现的能力规划接口层、工厂或纯转发模块，模块划分以“能独立变化、能独立测试”为准；函数体与代码内部实现细节交给 `cgf-coding-implementation`。
  - **目录与架构边界对齐（含初始/重构目录规划）**：模块按架构职责与变化原因（业务域，以及通信、存储、硬件适配等独立基础设施边界）划分并映射到目录；0→1 新项目尚无源码目录或既有项目需重构目录时，均在此结合技术栈惯例与 [目录文件布局](../cgf-coding-workflow-core/references/project-artifact-layout.md) 规划并确认目标目录结构（写入 `doc/code_plan/` 或 LLD，交由 `cgf-coding-implementation` 随代码落地，本阶段不创建空目录）；多文件协作或存在明确扩展点（如多协议通信层）时独立成目录管理，单文件可承载的小模块不强建套娃目录，禁止将无关逻辑堆入 `utils/`、`common/`、`managers/` 杂物箱。
  - **状态归属与方案比选**：每份关键可变状态明确唯一所有者与合法流转；存在重大结构分叉时对比 2 种方案（协作模式给推荐请用户拍板，全自动托管模式直接选定最简稳健方案并记入 `doc/code_plan/` 的 `自动决策与假设`）。C/C++ 项目在模块/接口设计阶段同步明确核心类的对象所有权、线程上下文与锁归属（参见 [C/C++ 项目约定](../cgf-coding-implementation/references/cpp-conventions.md)）。
  - **垂直切片硬约束**：任务必须拆为**按依赖排序、端到端可独立验证的垂直能力切片**（先打通最小主路径，再叠边界/权限/异常），**严禁按纯技术层横切成无法独立验收的孤立步骤**。
  - **返修边界**：处理内环评审或外环构建/冒烟回流的结构级返修时，核对源码后只修订受影响的契约与计划；若核实仅为局部实现缺陷，写明依据交回 `cgf-coding-implementation`。

## 2. 要什么 & 怎么写

路径与命名遵循 [目录文件布局](../cgf-coding-workflow-core/references/project-artifact-layout.md)：

- **表达规范**：契约与状态流统一用**简短类型/函数签名、模块职责表、状态转换表和流程图**表达，**禁止写大段逐行伪代码**。
- **实施计划与任务清单**（中型及以上或多步推进任务必选，落盘 `doc/code_plan/<feature>.md`；大型多端特性可拆为 `doc/code_plan/<feature>/` 分端清单）：
  - 每个切片明确写出：`前置依赖`、`交付能力`、`涉及文件/模块`、`关键契约或约束`、`具体验收测试点`；
  - 每项带 `状态`（`未开始 / 进行中 / 阻塞 / 已完成 / 跳过`）与 `验收证据` 栏，供后续实施与评审闭环持续更新。
- **跨端接口契约**（多端按需，落盘 `contracts/`，如 `openapi/`、`proto/`）：使用 OpenAPI / Protobuf / JSON Schema 等机器契约，作为后端与各客户端共同对齐的单一事实源。
- **LLD（代码详细设计，按需独立，落盘 `doc/design/<feature>-lld.md`）**：进入本 Skill 后，涉及跨模块/多端契约、复杂状态机、并发/锁/所有权或核心数据结构与算法且值得长期沉淀时独立成文（仅简单切片拆分仍精炼包含在 `doc/code_plan/` 中）。内容写清：模块边界与职责、对外接口/类型签名与契约、关键数据结构与状态转换表/时序图、错误语义与边界策略、并发/锁与对象所有权、上游 HLD 链接；已生成独立 LLD 时，LLD 为稳定设计的单一事实源，`doc/code_plan/` 仅通过链接引用并维护切片依赖、状态与验收证据，不双向复制正文。
- **流转出口**：设计与切片就绪后，交由 `cgf-coding-implementation` 按切片顺序实施。
