---
name: cgf-coding-implementation
description: Write high-quality, maintainable code for features, bug fixes, refactors, and review fixes. Use when implementing code, fixing bugs, refactoring, or addressing review feedback; runs targeted self-verification standalone or hands off to cgf-coding-testing-and-review in a full closed loop (编写代码、功能实现、修Bug、重构、评审返修).
---

# 编程实现

先加载并遵循 `cgf-coding-workflow-core`（不支持嵌套激活时读取 [全局工作流](../cgf-coding-workflow-core/SKILL.md)）。

## 职责与执行方式

- **职责边界**：把明确目标或 `doc/code_plan/` 任务切片转化为高质量生产代码与配套测试；不自动触发发布与部署（交由 `cgf-coding-deployment-and-ops`）。
- **适用外部能力（全局 §5）**：特定语言/框架、前端 UI、数据库/ORM、平台 SDK、调试重构类 Skill 或工具。

## 1. 大方向与明确规范

- **大方向**：贴合项目既有工程惯例，严格围绕当前目标或切片做最小必要改动，不顺手做无关重构或未经确认的功能扩张（UI 实现须忠于 `doc/design/` 视觉方案；无设计文档时遵守 `cgf-coding-design-phase` 的 UI 方向规范）。实施中若发现命中 `cgf-coding-code-design` 进入门槛（跨模块/公共契约变更、复杂状态或并发所有权、需拆 ≥2 个独立切片），先转入 `cgf-coding-code-design`。
- **代码质量硬规范**：
  - 跨语言通用底线见 [编码质量红线](references/coding-standards.md)；
  - **C/C++ 项目必须额外遵守** [C/C++ 项目约定](references/cpp-conventions.md)；
  - 其他语言细节以根目录 `AGENTS.md`、项目 linter/formatter 配置及邻近代码为准。
- **分场景执行规范**：
  - **新功能 / 切片**：同步更新受影响的调用方、配置及自动化测试（覆盖主路径与关键边界/失败路径）。
  - **Bug 修复**：先复现或定位可验证的失败路径，优先补充回归测试再修根因。
  - **评审 / 测试 / 构建冒烟返修**：逐条核对 `cgf-coding-testing-and-review`（内环）或 `cgf-coding-deployment-and-ops`（外环）报告的失败证据；局部代码/配置/构建脚本缺陷直接修复，涉及模块边界/契约/状态归属的设计缺陷先转 `cgf-coding-code-design`；证据不成立的建议不盲从修改，须写明源码或约束依据。
  - **核心性能热点（按需实测择优）**：
    - **热点判定（防过早优化）**：仅当实现命中高频热路径/紧循环、大规模数据处理（解析/序列化/图像点云/索引检索）、明确低延迟或高吞吐约束、或已定位的性能瓶颈时启用；普通业务逻辑、低频接口与胶水代码直接写清晰可维护的一版，不做多实现。
    - **多方案与实测对比**：保持同一对外接口契约不变，设计 2-3 种有明确权衡差异的候选实现（如算法复杂度、内存布局/零拷贝、缓存或并发策略；支持子代理时可并行生成）；在 Release / 优化编译模式下用贴近真实规模与分布的数据跑 Benchmark（防止编译器死代码消除），同时对比耗时（均/尾延迟）与内存占用；所有候选必须先通过功能与边界测试。
    - **择优收口与清理**：仅保留测试全绿且性能最优的一版合入产品源码（差距微弱时优先保留更简洁可维护的一版），删除临时对比实现与一次性基准脚本（项目有既有 benchmark 目录时可按需保留基准用例），并在交付说明或 `doc/code_plan/` 简要记录实测数据与选型依据；受环境或数据限制无法真实压测时，按复杂度与工程权衡选稳妥版本并如实说明。
- **自测分工与流转规范（全局 §3）**：
  - **单独调用本 Skill**：必须与改动风险相称地运行项目 lint / typecheck / 构建及受影响测试并修复至全绿（零新增报错/告警；受环境限制无法运行的如实说明原因与风险，严禁伪造通过）。
  - **完整闭环 / 全自动托管模式**：跳过开发者自测，编码或返修完成后直接交由 `cgf-coding-testing-and-review` 统一测试与评审。

## 2. 要什么 & 怎么写

- **生产代码、目录落地与测试代码**：写入项目既有源码与测试目录；0→1 新项目尚无源码目录或执行目录重构切片时，按 `doc/code_plan/` / LLD（跳过设计的小项目按 [目录文件布局](../cgf-coding-workflow-core/references/project-artifact-layout.md) 与当前语言生态惯例）**随构建入口与真实代码一起创建所需目录**，不预先建用不到的空目录。
- **任务计划状态更新**：存在 `doc/code_plan/` 时，实施前将当前切片标为 `进行中`，完成后更新为 `已完成`（单独调用填入自测命令与结果证据；完整闭环注明待 `cgf-coding-testing-and-review` 验证）。
- **交付说明**（单独调用直接收尾时）：简洁汇报改动要点、关键修改文件、实际执行的检查命令与结果、剩余限制。
