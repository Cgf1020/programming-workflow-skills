---
name: code-design-cgf
description: Turn a feature, cross-module change, or design-level review finding into clean code-level contracts and executable vertical slices before implementation. Use when planning a multi-file/cross-module feature, complex state flow, refactor, or fixing design-level review issues (代码设计、模块拆分、接口契约、任务切片、开发计划).
---

# 代码设计与任务拆分

先加载并遵循 `workflow-core-cgf` Skill（优先激活该 Skill；若客户端不支持嵌套激活，再直接读取 [全局工作流](../workflow-core-cgf/SKILL.md) 与 [目录文件布局](../workflow-core-cgf/references/project-artifact-layout.md)）。

## 职责与边界

本 Skill 是**编码质量闭环的入口与代码结构级返修点**：在既定系统宏观架构下，把需求/领域设计或工程任务转化为清晰的**代码模块结构、接口契约、内部状态流、测试接缝与可独立验证的任务切片**。

- **不编写产品代码**（实施交给 `implementation-cgf`）。
- **小改动豁免**：单一局部改动（如单函数 Bug 修复、简单配置/文案调整、边界不变的小改动）无需调用本 Skill，直接由 `implementation-cgf` 做简短内部判断后编码。

## 1. 盘点上下文与代码现状

1. 按 [目录文件布局](../workflow-core-cgf/references/project-artifact-layout.md) 盘点相关需求（`doc/specs/`、`doc/requirements/`）、领域设计（`doc/design/`）和既有计划（`doc/code_plan/`），**只读取与本任务直接相关的文档**；缺少上游文档不阻塞工作，直接依据用户目标与源码事实设计。
2. 探查相关源码、类型/接口、构建配置、依赖和测试惯例，确保设计贴合既有工程风格。

## 2. 实战设计原则（防写烂代码）

只应用与当前任务相关的判断，不为形式强套概念：
- **深模块（Deep Modules）**：模块对外提供简洁、稳定的小接口，在内部隐藏复杂性；拒绝“薄转发层”和无意义的过度拆分。
- **双方案比较（Design It Twice）**：仅当存在影响长期接口、状态归属或演进成本的真实分叉时，构思 2 种实质不同的方案并比较复杂度、可测性与维护成本，给出推荐；普通改动无需制造对比。
- **反过度设计**：直接实现已清晰稳定时，绝不为假想的未来扩展预建接口、工厂或抽象层；优先组合与显式依赖注入，避免深继承与隐式全局状态。
- **单一状态源**：明确每份关键状态的唯一所有者与合法转换路径；需要时用状态转换表写清并发、幂等、异常与回滚/补偿路径。
- **测试接缝（Test Seams）**：核心逻辑与外部 I/O（数据库、网络、时钟、第三方 API）在自然边界处隔离，让核心逻辑无需启动整套外部环境即可单测。

## 3. 代码级契约与垂直切片

只展开任务真正需要的部分，用**短类型/函数签名、职责表、状态表和流程图**表达契约，不写大段易过时的逐行伪代码：
- **模块与契约**：模块职责边界、依赖方向、核心数据结构/类型签名、公开接口（HTTP API 说明鉴权/输入输出/错误码/幂等；库/CLI 说明导出符号/命令参数/退出码/兼容性）。
- **垂直切片拆分**：包含多个可交付行为时，拆分为按依赖排序、**端到端可独立验证**的切片（优先建立最小可跑通主路径，再叠加边界/权限/异常），避免只按技术层拆成无法验收的孤立任务。
- **每个切片必须写明**：前置依赖、交付能力、涉及文件/模块、关键约束、以及**具体的验收测试点**（供 `implementation-cgf` 自测与 `testing-and-review-cgf` 验收）。

## 4. 产物与闭环衔接

- **持久任务计划**：中型及以上或需多步推进的任务，在实施前将任务切片写入 `doc/code_plan/<feature>.md`（版本项目用 `doc/code_plan/<version>/<feature>.md`），每项含状态（`未开始 / 进行中 / 阻塞 / 已完成 / 跳过`）与验收证据栏。
- **代码详细设计**：仅当模块契约、复杂状态或关键抽象值得长期沉淀时，按需保存到 `doc/design/<feature>-code-design.md`。
- **设计级返修（闭环回流）**：当 `testing-and-review-cgf` 或 `implementation-cgf` 反馈的问题涉及模块边界、接口契约、状态所有权、并发/幂等或切片顺序时，核对源码与约束后**只修订受影响的设计与 `doc/code_plan/`**，不重做无关部分；若确认仅是局部实现问题，说明依据并交回 `implementation-cgf` 直接修复。
- **正向出口**：设计与任务切片就绪后，交给 `implementation-cgf` 逐片实施（走完整闭环时可跳过开发期自测，由 `testing-and-review-cgf` 统一测试与评审）。
