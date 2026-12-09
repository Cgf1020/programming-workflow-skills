---
name: project-init-cgf
description: Initialize and record stable project constraints into root AGENTS.md and README.md. ONLY use when the user explicitly asks to initialize, audit, or refresh project constraints (项目初始化、固定条件初始化、更新 AGENTS.md 约束). Never auto-trigger on normal coding tasks.
disable-model-invocation: true
---

# 项目固定条件初始化

先加载并遵循 `workflow-core-cgf`（不支持嵌套激活时读取 [全局工作流](../workflow-core-cgf/SKILL.md)）。

## 职责与边界

仅在用户明确要求初始化或重整项目固定条件时运行。只探查、确认并记录相对稳定的项目约束，**不选架构/框架/库、不写产品代码、不部署**。根目录 `AGENTS.md` 已含标记 `项目固定条件初始化：已完成` 时，除非用户明确要求重做，否则跳过。

## 1. 盘点既有材料

确认项目根目录后，只读取存在的相关文件：
- `AGENTS.md`、`README.md`
- 构建与包管理配置（如 `package.json`、`pyproject.toml`、`go.mod`、`Cargo.toml`、`CMakeLists.txt`、锁文件）
- 环境/部署/硬件资料（如 Dockerfile、CI 配置、板卡/外设/调试器说明）

复用有证据且仍适用的信息并标明来源；不把本机临时环境当成项目约束。

## 2. 盘点固定条件与收集缺项

只记录会影响后续开发的稳定约束，不适用项省略：
- **运行目标与形态**：Web/服务端/桌面/CLI/库/嵌入式等，目标 OS、运行时版本或硬件/板卡/外设。
- **语言与工具链**：语言及标准版本（如 TypeScript 5、Python 3.12、C++17）、编译器/构建工具、已确认的构建/测试/运行命令。
- **依赖与环境**：包管理方式、关键依赖约束、离线或内网限制。
- **其他硬约束**：性能/资源上限、部署目标、合规或兼容红线。

无法从文件查明且影响后续开发的关键缺项**一次性向用户询问**（简述影响）；未确认项标为 `待确认`，不猜测填充。

## 3. 增量更新项目文档

保留原文档无关内容，增量编辑，同一信息不在多份文件重复维护：
- **`AGENTS.md`**（所有 Agent 共用的唯一约束文件，不另建 `CLAUDE.md` / `GEMINI.md`）：新增或更新“项目固定条件”章节，记录语言标准、工具链、运行目标、依赖方式与硬约束。
- **`README.md`**（面向人的使用入口）：环境准备、依赖安装、已验证的构建/运行命令（未实际跑通的标 `待验证`）、初始化状态和关键文档链接。

## 4. 完成标记

资料盘点完成、缺项已询问或标为 `待确认`、确认信息已写入 `AGENTS.md` 与 `README.md` 后，才在 `AGENTS.md` 中写入精确标记：

`项目固定条件初始化：已完成`
