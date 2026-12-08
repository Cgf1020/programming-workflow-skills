---
name: workflow-core-cgf
description: Shared global rules, phase routing, coding quality closed-loop, verification boundaries, and project artifact layout for the programming-workflow skill suite. Use before or alongside any -cgf workflow phase skill, or when deciding which workflow phase to run (工作流总纲、阶段路由、编码质量闭环、文档目录规范).
---

# 编程工作流（全局公约与路由）

本文件是整套 `programming-workflow` Skills 的单一事实源，规定通用原则、阶段路由、编码闭环、验证分工与文档规则。各 Skill 开头直接遵循本文件，不再重复赘述。

## 1. 通用原则（所有 Skill 共同遵守）

1. **先读项目约束**：任何任务开始前，先读取目标项目根目录的 `AGENTS.md`（不存在则记录；若项目同时存在 `GEMINI.md`，以 `AGENTS.md` 为约束单一事实源）。若建议会改变或违反已确认约束，必须先说明差异、影响和推荐方案，取得用户同意后更新 `AGENTS.md` 再继续。
2. **以事实为依据**：能从代码、配置、构建文件或文档查明的现状，先查证再开口，不重复问用户。明确区分**已核实事实、用户需求、假设、建议和待确认项**；严禁编造文件、API、命令或测试结果。
3. **关键分叉才停下来问**：仅在缺失信息会改变产品方向、架构选型、数据兼容性或产生不可逆后果时暂停提问。需要用户从有限选项中拍板时，优先使用环境提供的交互式选择题工具（如 `ask_question`），给出 2~4 个互斥选项并将推荐项置顶附简短理由（无此类工具时退化为编号文本列表；开放描述或简单是非确认不硬凑选择题）。低影响细节可标记假设后继续推进。
4. **按规模裁剪**：所有阶段和产物均按任务复杂度按需启用，不为了走流程而生成空文档或无用抽象。
5. **README 更新规则**：仅当工作改变用户可见行为、构建/运行/部署方式或项目长期维护信息时更新根目录 `README.md`。简要记录变更、状态和持久文档链接，不复制报告或任务清单，绝不写入密钥。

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

### 端到端路径
```text
需求与验收 (requirements-analysis-cgf) → 领域设计 (design-phase-cgf，按需)
    → 编码闭环 (code-design-cgf ⇄ implementation-cgf ⇄ testing-and-review-cgf)
    → 构建部署与运行验证 (deployment-and-ops-cgf，按需)
```

### 编码质量闭环（核心执行环）
写代码不是单向“写完即止”，而是由 `code-design-cgf`、`implementation-cgf`、`testing-and-review-cgf` 组成的**可执行质量闭环**：

```text
1. 拆分任务（code-design-cgf，或小改动在 implementation-cgf 内做简短计划）
   ↓
2. 编写代码（implementation-cgf；单独编码时做针对性自测，用户指定走完整闭环时可跳过自测直接进入第 3 步）
   ↓
3. 独立测试与代码评审（testing-and-review-cgf：统一执行构建/lint/测试，核对验收条件、回归面与缺陷清单）
   ↓
   ├── 无阻断缺陷 → 更新计划证据，清理临时报告 → 【闭环结束】
   ├── 局部实现缺陷 → 回到 implementation-cgf 修复 → 回到第 3 步复验
   └── 代码模块结构/契约/状态设计缺陷 → 回到 code-design-cgf 修订受影响设计 → implementation-cgf 实施 → 回到第 3 步复验
```

- **单切片推进**：多切片任务按切片推进，逐步更新 `doc/code_plan/` 状态与证据；用户指定走完整闭环时，`implementation-cgf` 可跳过开发期自测，交由 `testing-and-review-cgf` 统一验证。
- **整体大闭环**：全部切片完成后，进入 `testing-and-review-cgf` 做整体验收测试与代码评审，直到**无阻断缺陷**才宣告编码闭环结束。
- **向上游返工**：若闭环中发现问题根源在上游，直接回到受影响的最早决策层（需求有误回 `requirements-analysis-cgf`，交互/系统宏观架构/数据库/安全边界有误回 `design-phase-cgf`），只更新受影响部分后再继续。

## 4. 三层验证职责划分（避免重复与遗漏）

| 阶段 | 验证职责 | 典型手段 |
| --- | --- | --- |
| `implementation-cgf` | **开发者自测（完整闭环可跳过）**：单独编码交付时证明编译通过、风格合规、核心路径无明显回归；用户指定走完整闭环时可跳过，交由 `testing-and-review-cgf` 统一执行 | 针对性单测/集成测试、typecheck、lint、本地构建 |
| `testing-and-review-cgf` | **独立质量闸门**：站在验收与审查视角统一执行构建/静态检查/测试（尤其在上游跳过自测时），检查需求/设计符合性、回归面与代码缺陷；**默认不改产品代码** | 构建/lint/typecheck、完整测试集/回归测试、diff 深度代码评审、外部审查器 |
| `deployment-and-ops-cgf` | **运行态验证**：确认发布制品对应预期提交、环境与迁移就绪、目标环境真实可用 | 制品校验、冒烟测试、健康端点/日志观察 |

- **结果复用**：代码、配置和环境未变时，下游直接复用已有的真实命令输出，不机械重跑；一旦变更，必须重跑受影响检查。测试通过不能替代部署后运行验证。

## 5. 跨 Agent 协作与交接约定

本套 Skills 面向 Cursor、Gemini CLI、OpenAI Codex、Antigravity、Claude Code 等多客户端通用，不同客户端按以下规则保持一致行为：

- **核心规则加载**：各阶段 Skill 默认依赖本 Skill（`workflow-core-cgf`）。优先通过客户端原生能力激活本 Skill；若客户端不支持技能内嵌套激活，则直接读取相对路径 `../workflow-core-cgf/SKILL.md` 与 `../workflow-core-cgf/references/project-artifact-layout.md`；若受目录访问沙箱限制无法读取同级技能目录，向用户说明并请其先显式加载 `workflow-core-cgf`。
- **阶段交接语义**：文档中“交给 / 回到 `<skill>-cgf`”指在同一会话中按序加载下一个 Skill 的 `SKILL.md` 并继续推进（或在支持子代理的客户端中委派给独立子代理执行），不要求额外启动外部进程。
- **技能名后缀匹配**：部分插件机制会为技能名添加命名空间前缀（如 `programming-workflow-skills:implementation-cgf`），跨技能引用时统一按 `-cgf` 技能名后缀识别。

## 6. 文档与目录约定

所有持久化文档与临时工作产物的路径、命名和目录布局，统一以 [目录文件布局](references/project-artifact-layout.md) 为准。
