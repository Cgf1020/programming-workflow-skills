---
name: project-init-cgf
description: Initialize and record stable project constraints into root AGENTS.md and README.md. ONLY use when the user explicitly asks to initialize, audit, or refresh project constraints (项目初始化、固定条件初始化、更新 AGENTS.md 约束). Never auto-trigger on normal coding tasks.
disable-model-invocation: true
---

# 项目固定条件初始化

先加载并遵循 `workflow-core-cgf`（不支持嵌套激活时读取 [全局工作流](../workflow-core-cgf/SKILL.md)）。

## 职责与执行方式

- **职责边界**：**仅在用户明确要求初始化或重整项目固定条件时运行**。只盘点、确认并记录稳定影响后续开发的硬条件；**不替项目做新架构/框架选型、不写产品代码、不执行部署**。根目录 `AGENTS.md` 已含 `项目固定条件初始化：已完成` 且用户未要求重做时，直接跳过。
- **执行方式（全局 §5）**：环境中有工作区盘点/仓库初始化类工具或子代理时可借用，没有则由模型自行探查项目现有文档、构建/包管理与环境配置。

## 1. 大方向与明确规范

- **大方向**：从仓库既有事实出发，提炼对人和所有 AI Agent 长期有效的稳定工程约束（运行目标/硬件形态、语言标准与工具链（C/C++ 项目含语言标准、是否禁异常/RTTI 及构建/Sanitizer 命令）、包管理与环境/网络限制、性能或合规红线等，不适用项直接省略）。
- **明确规范**：
  - **证据优先**：只采信仓库已有配置与文档中仍适用的事实，**不把当前机器的临时环境当成项目约束**。
  - **缺项一次问清**：文件查不到但实质影响后续开发的关键缺项，**一次性向用户询问**；未确认项标为 `待确认`，绝不猜测填充。
  - **单一指令文件**：所有 Agent 共用根目录 `AGENTS.md`，**不另建 `CLAUDE.md` / `GEMINI.md`**；保留原文档无关内容做增量更新，同一信息不在多处重复维护。

## 2. 要什么 & 怎么写

- **`AGENTS.md`**（面向人与所有 Agent 的项目约束基线）：新增或更新“项目固定条件”章节，简洁列出已确认的运行目标、语言标准、工具链、依赖管理与硬约束；全部缺项已确认或标为 `待确认` 并同步完 `README.md` 后，写入精确完成标记：`项目固定条件初始化：已完成`。
- **`README.md`**（面向人的上手入口）：增量补充或核对环境准备、依赖安装、已验证的构建/运行命令（未实际跑通的必须标 `待验证`）、初始化状态及关键文档链接。
