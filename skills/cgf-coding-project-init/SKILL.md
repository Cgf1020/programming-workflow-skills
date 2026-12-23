---
name: cgf-coding-project-init
description: Initialize or refresh stable, long-lived project constraints in root AGENTS.md and README.md. ONLY use when explicitly asked to initialize, audit, or refresh project constraints (项目初始化、固定条件初始化、刷新 AGENTS.md). Never auto-trigger on normal coding tasks.
disable-model-invocation: true
---

# 项目固定条件初始化 / 刷新

<!-- cgf-common:start -->
> **公共约定**（单 Skill 独立生效）：
> 1. **约束与模式**：先读 `AGENTS.md`（不另建 `CLAUDE.md`/`GEMINI.md`），区分事实/假设/待确认。默认**协作模式**（关键分叉用原生选择工具确认）；用户要求“全自动交付/不用问我直接做完”时为**托管模式**（不中途提问，按“顺应既有工程+最简稳健可逆”拍板并记入「自动决策与假设」）。
> 2. **分级与闭环**：S 单点直做（不建任务目录）；M 多文件/多切片/仓内接口 → `design` 出 `plan.md` → 闭环；L 为 0→1、需求模糊、对外或跨端契约、改造重构或架构分叉 → `requirements` → `design` → 闭环。闭环 = `implementation` ↔ `testing-and-review` → PASS 归档回写。超档即升级。
> 3. **产物位置**：M/L 或实际发布落盘到 `doc/changes/<yyyymmdd>-<feature>/`（同特性尚无 `plan.md`、未全完成或后续发布时复用；历史旧目录如 `doc/code_plan/` 原位保留不搬，新任务默认走 `doc/changes/`，除非 `AGENTS.md`/用户另行指定）；长期现状只在 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。文档禁含密钥。
> 4. **红线与工具**：生产发布、对外发版、远端/破坏性迁移、超出本次授权范围删改 `AGENTS.md` 既有硬约束，均须用户明确授权；同一阻塞问题经 **3 轮修复复验** 仍失败（或单任务总返修超 6 轮）即熔断停机并汇报。当前环境已有匹配的专项 Skill / MCP / 工具时优先调用（不擅自安装），冲突以本工作流边界、门禁与产物约定为准。
<!-- cgf-common:end -->

## 职责

仅在用户显式要求初始化或刷新时运行：从仓库既有事实与用户确认的长期约束中提炼长期稳态工程硬条件，写入 `AGENTS.md` 与 `README.md`。不建源码目录骨架、不搬目录、不做架构/框架选型、不写产品代码、不部署。

- **初始化模式**：首次盘点；若 `AGENTS.md` 已含 `项目固定条件初始化：已完成` 且用户未要求重做，自动转刷新模式。
- **刷新模式**：只核对并增量更新已落地的目录现状、硬约束、依赖边界与已验证命令，不重做全量盘点。

## 准入规则

唯一标准：**“这次任务完成后，这条内容对所有新开对话的 AI 依然成立吗？”**

| 写入（不适用则省略） | 不写（以及去向） |
| --- | --- |
| 运行目标/硬件、语言标准、工具链、构建变体与长期工程红线（改造过渡期同步注明待改造代码现状） | 本次功能需求、具体改造步骤与兼容验收条文 → `spec.md` |
| 依赖**边界规则**（来源、锁定策略、禁用项、离线限制） | 构建脚本中已维护的逐条库版本与文件明细 |
| 对外形态红线（最多一句，如“对外仅提供 C ABI 动态库”） | 具体接口/回调映射、参数值域、兼容验收 → `spec.md` / `design.md` |
| **已落地**的目录现状与约定 | 未执行的目标目录蓝图、模块拆分、删改清单 → `design.md` / `plan.md` |
| 运行/安全/合规/性能底线（如运行期工作目录约束） | 源码注释已有的局部约定（只写出处）；通用外部 Skill 正文 |

- **证据优先**：只采信仓库配置与文档中仍适用的事实，不把本机临时环境当项目约束。
- **缺项处理**：查不到但实质影响开发的项一次问清；托管模式或未答复项标 `待确认`，不猜测填充（下游阶段按运行模式消化）。
- **夹带任务目标**：只提炼长期稳态工程约束与仓库当前现状写入 `AGENTS.md`（存在待改造旧代码时注明过渡期现状，避免下游误判与改造目标冲突）；其余任务目标，协作模式完成后提示转 `cgf-coding-requirements-analysis`，托管模式则直接连续转入 `cgf-coding-requirements-analysis`。

## 产出

- **`AGENTS.md`**：增量更新「项目固定条件」章节，保留无关原文，不重复维护同一信息；完成且 `README.md` 同步后写入 `项目固定条件初始化：已完成`。
- **`README.md`**：核对或补充环境准备、依赖安装、构建/运行命令（未实跑标 `待验证`）及关键文档链接。
