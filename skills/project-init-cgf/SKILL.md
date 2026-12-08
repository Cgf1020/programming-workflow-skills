---
name: project-init-cgf
description: Initialize and record stable project constraints into root AGENTS.md and README.md. ONLY use when the user explicitly asks to initialize, audit, or refresh project constraints (项目初始化、固定条件初始化、更新 AGENTS.md 约束). Never auto-trigger on normal coding tasks.
disable-model-invocation: true
---

# 项目固定条件初始化

先加载并遵循 `workflow-core-cgf` Skill（优先激活该 Skill；若客户端不支持嵌套激活，再直接读取 [全局工作流](../workflow-core-cgf/SKILL.md) 与 [目录文件布局](../workflow-core-cgf/references/project-artifact-layout.md)）。

## 职责与边界

仅在用户明确要求初始化或重新整理项目固定条件时运行。本 Skill 只探查、确认并记录相对稳定的项目约束到 `AGENTS.md` 与 `README.md`，**不选择架构/框架/库、不编写产品代码、不部署项目**。若根目录 `AGENTS.md` 已包含标记 `项目固定条件初始化：已完成`，普通任务直接跳过，除非用户明确要求重做。

## 1. 盘点既有项目材料

确认项目根目录后，只读取与初始化相关的现有文件（存在哪些读哪些）：
- `AGENTS.md`、`README.md`
- 构建与包管理配置（如 `package.json`、`pyproject.toml`、`go.mod`、`Cargo.toml`、`CMakeLists.txt`、锁文件等）
- 环境/部署/硬件资料（如 Dockerfile、CI 配置、板卡/外设/调试器说明，如有）

复用有证据且仍适用的信息并标明来源；不要把本机临时环境当成项目约束。

## 2. 盘点固定条件与收集缺项

仅按项目实际形态记录会影响后续开发的稳定约束，不适用项直接省略：
- **运行目标与形态**：Web/服务端/桌面/CLI/库/嵌入式等，目标 OS、运行时版本或硬件/板卡/外设。
- **语言与工具链**：明确采用的语言及标准版本（如 TypeScript 5、Python 3.12、C++17）、编译器/构建工具、已确认的构建/测试/运行命令。
- **依赖与环境现状**：包管理方式、关键第三方依赖约束、离线或内网限制。
- **其他硬约束**：性能/资源上限、部署目标、合规或兼容红线。

将无法从现有文件查明且影响后续开发的关键缺项**一次性向用户询问**（简述影响）。未确认项标记为 `待确认`，不自行猜测填充。

## 3. 增量更新项目文档

保留原文档中无关内容，采用增量编辑，避免同一信息在两份文件重复维护：
- **根目录 `AGENTS.md`**（面向人和 AI 的工程约束）：新增或更新简洁的“项目固定条件”章节，记录语言标准、工具链、运行目标、依赖方式与其他硬约束。
- **根目录 `README.md`**（面向人的使用入口）：新增或更新环境准备、依赖安装、已验证的构建/运行命令（用户口头提供但未实际跑通的标为`待验证`），以及初始化状态和关键文档链接。
- **可选 Gemini CLI 兼容（`GEMINI.md`）**：若项目需配合 Gemini CLI 使用且尚未在 Gemini 设置中将 `AGENTS.md` 加入 `context.fileName`，可按需在根目录创建仅含 `@AGENTS.md` 的极简 `GEMINI.md`（若已存在 `GEMINI.md`，保留原无关内容并引入 `@AGENTS.md`），避免在两份文件中重复维护约束。

## 4. 完成标记

只有在资料盘点完成、缺项已询问或标为 `待确认`、确认信息已写入 `AGENTS.md` 与 `README.md` 后，才在 `AGENTS.md` 中写入精确标记：

`项目固定条件初始化：已完成`
