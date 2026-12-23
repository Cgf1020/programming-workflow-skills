---
name: cgf-coding-workflow-core
description: Shared global rules, phase routing, dual-mode execution (interactive vs unattended end-to-end auto-delivery), dual closed-loops, and project artifact layout for the programming-workflow skill suite. Use before or alongside any cgf-coding-* workflow phase skill, or when running full end-to-end delivery (工作流总纲、全自动托管交付、阶段路由、双层质量闭环、文档目录规范).
---

# 编程工作流（全局公约与路由）

本文件是整套 `cgf-coding-*` Skills 的单一事实源。

## 1. 通用原则与运行模式

1. **先读项目约束**：任务开始前先读根目录 `AGENTS.md`（已自动加载则直接遵循，不存在则记录）。统一以 `AGENTS.md` 为唯一约束文件，不另建 `CLAUDE.md`、`GEMINI.md`。
2. **区分事实与推断**：明确区分已核实事实、用户需求、假设、建议与待确认项。
3. **双运行模式**：
   - **协作模式（默认）**：仅当缺失信息会改变产品方向、架构选型、数据兼容性或造成不可逆后果时停下来提问（低影响细节标假设继续）。有限方案拍板优先用当前 Agent 原生选择工具（如 `AskUserQuestion`、`ask_question`），选项互斥并标推荐项，有依赖时上游→下游逐题确认；无原生工具用编号列表。
   - **全自动托管模式**（用户明确要求“全程不管 / 全自动交付 / 不用问我直接做完 / 端到端自动完成”时激活）：
     - **自主拍板**：关闭中途访谈与分叉提问；未明分叉按“顺应既有代码库与 `AGENTS.md` + 最简、稳健、可逆”原则自主选定，在阶段文档单列 `自动决策与假设` 后直接推进。
     - **唯一停机红线**：① 未获明确授权的高危/不可逆操作（生产发布、对外发版、远端/破坏性数据库迁移、篡改 `AGENTS.md` 硬约束）；② 缺少必需外部密钥、凭据或环境权限导致本地无法继续；③ 触发 §3 的**连续 3 轮失败熔断**。
4. **按规模裁剪**：阶段与产物按复杂度按需启用，不生成空文档或无用抽象。
5. **README 更新**：仅当改变用户可见行为、构建/运行/部署方式或长期维护信息时更新根目录 `README.md`；只记变更、状态和持久文档链接，不复制报告，不写密钥。

## 2. 阶段路由

| Skill | 入口与职责 |
| --- | --- |
| `cgf-coding-project-init` | **仅显式触发**：初始化或重整项目长期稳态固定条件，写入 `AGENTS.md` 与 `README.md`（不预建目录骨架） |
| `cgf-coding-requirements-analysis` | 需求模糊、变更或全自动交付起点：澄清目标、场景、规则与验收条件 |
| `cgf-coding-design-phase` | 需产品/系统级决策时：HLD（技术方案与概要架构）、交互、UI 视觉、数据库与安全领域设计 |
| `cgf-coding-code-design` | 跨模块、复杂状态、高风险变更或代码结构级返修：模块契约、LLD（按需）、状态流与垂直切片 |
| `cgf-coding-implementation` | 编写、修改、重构代码，修 Bug 及处理评审/冒烟返修 |
| `cgf-coding-testing-and-review` | 独立测试、深度代码评审与 `PASS / FAIL` 内环质量闸门（**默认不改产品代码**） |
| `cgf-coding-deployment-and-ops` | 构建打包、环境密钥核对、迁移、部署与运行态冒烟验证（外环闸门） |

## 3. 端到端交付与双层质量闭环

```text
需求 (cgf-coding-requirements-analysis) → 领域设计 (cgf-coding-design-phase，按需 + 需求覆盖自检)
  ↓
【内环：编码质量闭环】
  1. 拆分切片 (cgf-coding-code-design；未命中其进入门槛时，由 cgf-coding-implementation 简述后直写)
  2. 编码实现 (cgf-coding-implementation)
  3. 独立测试与评审 (cgf-coding-testing-and-review)
     ├── FAIL（局部缺陷）→ 回第 2 步修复 → 回第 3 步复验
     ├── FAIL（模块/契约/状态缺陷）→ 回第 1 步修订 → 第 2 步实施 → 回第 3 步复验
     └── PASS → 仅编码任务结束；全自动托管/端到端交付进第 4 步 ↓
【外环：构建与运行冒烟闭环】
  4. 构建打包与运行冒烟 (cgf-coding-deployment-and-ops)
     ├── 失败 → 按根因回第 2 或第 1 步修复 → 经第 3 步复验后重跑第 4 步
     └── 全绿 → 更新计划与 README，输出交付汇总（产物路径、自动决策假设、验证证据）→ 完成
```

- **自测分工**：单独调用 `cgf-coding-implementation` 必须做开发者自测；走完整闭环或全自动托管模式时跳过自测，由 `cgf-coding-testing-and-review` 统一跑构建、lint/typecheck、测试与评审。
- **切片推进（支持安全并行）**：有依赖的切片按序推进；支持子代理且确认无文件与状态写入重叠的独立切片（如契约就绪后的独立端/模块），可并行委派多个子代理在隔离工作区或不重叠文件范围内实施，由主代理统一更新 `doc/code_plan/` 状态与证据；全部切片完成后做整体验收，通过再进外环。
- **向上游返工**：发现根因在上游时回到最早受影响层（需求 → `cgf-coding-requirements-analysis`，领域设计 → `cgf-coding-design-phase`），仅修订受影响部分后继续闭环。
- **连续 3 轮失败熔断**：同一阻塞问题在内环或外环**连续返修 3 轮仍失败**时立即停机，保留进度与 `doc/code_plan/` 状态，向用户汇报失败现象、已尝试方法与卡点。

## 4. 验证边界与结果复用

- **三层不互相替代**：`cgf-coding-implementation` 仅在单独调用时自测，`cgf-coding-testing-and-review` 负责代码级独立测试与评审，测试通过**不能替代** `cgf-coding-deployment-and-ops` 的正式构建打包与运行态冒烟验证。
- **结果复用**：代码、配置与环境未变时，下游复用已有真实命令输出，不机械重跑；一旦变更，重跑受影响检查。

## 5. 执行机制（定“方向、规范与产物”，专项能力或模型定“怎么做”）

- **优先调已有能力，无则自由发挥**：各阶段执行前先检查当前环境是否已有同类 Skill、插件、MCP 或子代理（本套 `cgf-coding-*` 除外）；**有则调用最贴合的一个，没有则由模型按大方向与规范自主发挥**。
- **不擅自安装**：只用已就绪能力；缺失高价值工具时可顺带推荐，未经同意不自行安装。
- **约束优先级**：用户明确指令 > 项目 `AGENTS.md` 与既有规范 > 本工作流的阶段边界、硬规范与产物约定 > 外部能力自带的默认流程与模板。
- **常驻注入型外部规则**：即使外部插件/工具通过全局 hook 或默认配置自动注入纪律规则，也须服从上述优先级——不得接管阶段路由与 `PASS / FAIL` 判定；全自动托管模式下不得因外部规则触发额外需求反问（倾向质疑需求时改为记录 `自动决策与假设`）；不得裁减必需测试、不可信边界校验、安全底线或明确要求的性能实测；派生独立审查子代理时仍仅传验收基线与变更范围。
- **结果核实与格式归一**：无论外部能力还是模型自产，均须核实事实与源码依据、剔除越界内容，并严格按本工作流规定的结构、拆分与路径落盘；外部 Skill 仅在影响复现时简要注明名称。

## 6. 跨 Agent 加载、交接与目录布局

- **加载与识别**：各阶段 Skill 依赖本文件（优先原生激活；不支持则读 `../cgf-coding-workflow-core/SKILL.md`；沙箱受限时请用户显式加载）。跨技能引用统一按 `cgf-coding-` 前缀识别，兼容插件命名空间前缀。
- **交接与多子代理并行**：“交给 / 转入 / 回到 `cgf-coding-<skill>`”指同会话加载对应 Skill 继续推进（全自动托管模式下自动连续加载）；支持子代理时，可将独立阶段（尤其是 `cgf-coding-testing-and-review`）或无冲突子任务（多模块只读探查、分维度调研/测试/评审、互不依赖的领域设计与代码切片）并行委派给多个子代理，核心决策、`doc/` 落盘与结果核实由主代理统一收口。
- **文档与目录布局**：持久化文档、临时产物与默认目录划分，统一以 [目录文件布局](references/project-artifact-layout.md) 为准。
