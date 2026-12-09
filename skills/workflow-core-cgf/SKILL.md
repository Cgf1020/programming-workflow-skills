---
name: workflow-core-cgf
description: Shared global rules, phase routing, coding quality closed-loop, verification boundaries, and project artifact layout for the programming-workflow skill suite. Use before or alongside any -cgf workflow phase skill, or when deciding which workflow phase to run (工作流总纲、阶段路由、编码质量闭环、文档目录规范).
---

# 编程工作流（全局公约与路由）

本文件是整套 `-cgf` Skills 的单一事实源，规定通用原则、阶段路由、编码闭环、验证分工与文档规则；各阶段 Skill 只写本阶段特有内容。

## 1. 通用原则

1. **先读项目约束**：任何任务开始前，先读取项目根目录 `AGENTS.md`（已自动加载则直接遵循，不存在则记录）。所有 Agent 统一以 `AGENTS.md` 为唯一约束文件，不另建 `CLAUDE.md`、`GEMINI.md`。若建议会改变或违反已确认约束，先说明差异、影响和推荐方案，经用户同意并更新 `AGENTS.md` 后再继续。
2. **区分事实与推断**：输出中明确区分已核实事实、用户需求、假设、建议和待确认项。
3. **关键分叉才停下来问**：仅当缺失信息会改变产品方向、架构选型、数据兼容性或造成不可逆后果时提问，低影响细节标记假设后继续。
   - 需要用户从有限方案中拍板时，**使用当前 Agent 原生的选择交互工具让用户选择**（如 Claude Code `AskUserQuestion`、Antigravity `ask_question`），选项互斥并标明推荐项；无此类工具时用编号列表。开放描述或简单是非确认直接文本提问。
   - 多个分叉存在依赖时按依赖顺序逐题确认：先定上游方向，再定下游子项。
4. **按规模裁剪**：阶段和产物按任务复杂度按需启用，不生成空文档或无用抽象。
5. **README 更新**：仅当改变用户可见行为、构建/运行/部署方式或长期维护信息时更新根目录 `README.md`；只记变更、状态和持久文档链接，不复制报告，不写密钥。

## 2. 阶段与职责

| Skill | 核心职责 | 典型入口 |
| --- | --- | --- |
| `project-init-cgf` | 盘点并记录项目稳定约束到 `AGENTS.md` 与 `README.md` | 初始化或重整项目固定条件 |
| `requirements-analysis-cgf` | 澄清目标、用户场景、范围、规则与验收条件 | 需求模糊、变更或需需求基线 |
| `design-phase-cgf` | 交互、UI 视觉、系统宏观架构、数据库与安全领域设计 | 需要产品/系统级设计决策 |
| `code-design-cgf` | 代码模块结构、接口契约、内部状态流与垂直任务切片 | 跨模块、复杂状态、高风险变更或代码结构级返修 |
| `implementation-cgf` | 高质量编码、针对性自测、Bug 修复与审查返修 | 编写、修改或重构代码 |
| `testing-and-review-cgf` | 独立测试验证、代码评审与质量闸门判定 | 独立测试、代码审查、完整验证报告 |
| `deployment-and-ops-cgf` | 构建打包、环境密钥核对、迁移、部署与运行验证 | 发布、部署、迁移或运行态检查 |

## 3. 端到端交付与编码闭环

```text
需求与验收 (requirements-analysis-cgf) → 领域设计 (design-phase-cgf，按需)
    → 编码闭环 (code-design-cgf ⇄ implementation-cgf ⇄ testing-and-review-cgf)
    → 构建部署与运行验证 (deployment-and-ops-cgf，按需)
```

编码质量闭环（核心执行环）：

```text
1. 拆分任务（code-design-cgf；单一局部小改动由 implementation-cgf 简短说明后直接写）
   ↓
2. 编写代码（implementation-cgf）
   ↓
3. 独立测试与代码评审（testing-and-review-cgf）
   ├── PASS → 更新计划证据，清理临时报告 → 【闭环结束】
   ├── 局部实现缺陷 → implementation-cgf 修复 → 回到第 3 步复验
   └── 模块结构/契约/状态设计缺陷 → code-design-cgf 修订 → implementation-cgf 实施 → 回到第 3 步复验
```

- **自测分工**：单独调用 `implementation-cgf` 时必须做开发者自测；用户指定走完整闭环时，`implementation-cgf` 跳过自测，由 `testing-and-review-cgf` 统一执行构建、lint/typecheck、测试与评审，避免重复。
- **切片推进**：多切片任务逐片推进并更新 `doc/code_plan/` 状态与证据；全部切片完成后做整体验收测试与评审，无阻断缺陷才宣告闭环结束。
- **向上游返工**：根因在上游时回到最早受影响的决策层（需求问题回 `requirements-analysis-cgf`；交互/系统宏观架构/数据库/安全边界问题回 `design-phase-cgf`），只更新受影响部分后继续。

## 4. 三层验证职责划分

| 阶段 | 验证职责 | 典型手段 |
| --- | --- | --- |
| `implementation-cgf` | **开发者自测（仅单独调用时）**：编译通过、风格合规、核心路径无明显回归 | 针对性测试、typecheck、lint、本地构建 |
| `testing-and-review-cgf` | **独立质量闸门**：统一执行构建/静态检查/测试，检查需求/设计符合性、回归面与代码缺陷；**默认不改产品代码** | 构建/lint/typecheck、完整或回归测试、diff 深度评审、外部审查器 |
| `deployment-and-ops-cgf` | **运行态验证**：制品对应预期提交、环境与迁移就绪、目标环境真实可用 | 制品校验、冒烟测试、健康端点/日志观察 |

- **结果复用**：代码、配置和环境未变时，下游复用已有的真实命令输出，不机械重跑；一旦变更，重跑受影响检查。测试通过不能替代部署后运行验证。

## 5. 跨 Agent 加载与交接

- **加载本 Skill**：各阶段 Skill 依赖本 Skill。优先用客户端原生能力激活；不支持嵌套激活时读取 `../workflow-core-cgf/SKILL.md`；沙箱禁止读取同级技能目录时，请用户先显式加载 `workflow-core-cgf`。
- **交接语义**：“交给 / 回到 `<skill>-cgf`”指在同一会话中加载该 Skill 继续推进；支持子代理的客户端也可委派给独立子代理。
- **技能名后缀匹配**：插件机制可能为技能名添加命名空间前缀（如 `programming-workflow-skills:implementation-cgf`），跨技能引用统一按 `-cgf` 技能名识别。

## 6. 文档与目录约定

所有持久化文档与临时工作产物的路径、命名和目录布局，统一以 [目录文件布局](references/project-artifact-layout.md) 为准。
