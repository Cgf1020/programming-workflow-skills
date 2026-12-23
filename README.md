# programming-workflow-skills

个人全栈软件工程编程工作流 Skills 集合，覆盖从项目固定条件初始化、需求分析、领域设计、代码设计与切片、编程实现、独立测试与评审闭环到构建部署与运行验证的完整交付链路。

本仓库采用**一套 `skills/` 单一事实源资产 + 多平台原生 Manifest** 的目录结构，可同时被 **Gemini CLI、Antigravity、OpenAI Codex、Cursor、Claude Code、GitHub Copilot** 以及 **`npx skills`** 生态加载。

---

## 包含的 Skills

| Skill | 路径 | 核心职责 |
| --- | --- | --- |
| `cgf-coding-workflow-core` | `skills/cgf-coding-workflow-core/SKILL.md` | 全局工作流原则、双运行模式（协作 / 全自动托管）、双层质量闭环与目录文件布局（单一事实源） |
| `cgf-coding-project-init` | `skills/cgf-coding-project-init/SKILL.md` | 盘点并记录项目长期稳态约束与已落地目录现状到根目录 `AGENTS.md` 与 `README.md`（仅显式触发，不预建目录骨架，不写任务需求与重构计划） |
| `cgf-coding-requirements-analysis` | `skills/cgf-coding-requirements-analysis/SKILL.md` | 澄清目标、场景、范围、规则与验收条件，输出 `.md` 需求文档及按需 `.html` 原型 |
| `cgf-coding-design-phase` | `skills/cgf-coding-design-phase/SKILL.md` | HLD（技术方案与概要架构）、交互、UI 视觉展示、数据库与安全领域设计 |
| `cgf-coding-code-design` | `skills/cgf-coding-code-design/SKILL.md` | 模块契约、LLD（详细设计，按需）、内部状态流与可独立验证的垂直切片，维护 `doc/code_plan/` |
| `cgf-coding-implementation` | `skills/cgf-coding-implementation/SKILL.md` | 高质量编码、开发者自测、Bug 修复与评审返修 |
| `cgf-coding-testing-and-review` | `skills/cgf-coding-testing-and-review/SKILL.md` | 独立测试验证、深度代码评审与 `PASS / FAIL` 质量闸门判定 |
| `cgf-coding-deployment-and-ops` | `skills/cgf-coding-deployment-and-ops/SKILL.md` | 构建打包、环境密钥核对、迁移、部署与运行态冒烟验证 |

> 若通过 `npx skills add` 仅按需挑选部分阶段 Skill 安装，请务必同时勾选 `cgf-coding-workflow-core`，否则无法读取全局规范与目录布局定义。

完整流程说明也可直接打开根目录的 `使用说明.html` 查看。

> **项目指令文件**：所有 Agent 统一读取项目根目录 `AGENTS.md`，不另建 `CLAUDE.md` 或 `GEMINI.md`。

> **工作流定位与能力复用**：本套 Skills 只规定**阶段路由、大方向、明确的硬规范，以及要交付什么、怎么写、存哪里**；各阶段具体工作（需求澄清与调研、交互/UI/架构/数据库/安全设计、代码结构规划、特定技术栈编码、测试审查、构建部署等），当前 Agent 有自带或已安装的同类 Skill / 工具就优先调用，没有就由模型在大方向与规范下自主发挥，最终统一按约定格式与路径落盘（见 `cgf-coding-workflow-core` §5）。不会擅自安装新 Skill。

> **双运行模式（支持一句话全程托管自动交付）**：默认采用**协作模式**（关键产品/技术分叉停下来问你）；当你明确指示“**全程自动交付 / 不用问我直接做完**”时，切换为**全自动托管模式**——未明分叉自主选最简稳健方案并记录 `自动决策与假设`，自动串联 `需求 → 按需领域设计（含覆盖自检） → 编码内环 → 本地构建打包与运行冒烟外环` 直至全绿（同一卡点连续 3 轮失败自动熔断停机；生产发布与破坏性迁移等高危操作始终保留人工审批拦截）。

> **已有代码改造 / 重构迁移类项目怎么用**（如去框架、转动态库、重组目录）：将**长期固定条件**与**本次改造目标**拆开推进——① 先跑 `cgf-coding-project-init` 只记录长期工程红线与当前目录现状到 `AGENTS.md`（不写接口映射、重构蓝图与文件删改清单）；② 再把改造目标交由 `cgf-coding-requirements-analysis` → `cgf-coding-design-phase` / `cgf-coding-code-design` 产出需求、对外接口设计、目标目录划分与 `doc/code_plan/` 删改迁移切片；③ 闭环重构落地后，再轻量刷新 `AGENTS.md` 的最终目录约定与 `README.md` 构建命令。完整分步说明与提问示例见 `使用说明.html`。

---

## 安装与加载方式

### 方式一：通过 `npx skills` 通用安装（推荐按需选取或跨工具分发）

适用于支持开放 Agent Skills 规范的所有客户端（Gemini CLI、Codex、Cursor、Claude Code、Copilot 等）：

```bash
# 从 GitHub 交互式安装全部或指定 Skill
npx skills@latest add Cgf1020/programming-workflow-skills

# 直接指定目标客户端（加 -g 可安装到全局用户目录）
npx skills add Cgf1020/programming-workflow-skills -a gemini-cli -a codex -a cursor

# 在本地直接从当前仓库目录安装（无需先推到 GitHub）
npx skills add ./ -a gemini-cli -a codex -a cursor
```

### 方式二：各平台原生插件 / 扩展整包安装

#### 1. Gemini CLI
仓库根目录已提供 `gemini-extension.json`，可直接作为 Gemini CLI Extension 安装：

```bash
# 从 GitHub 安装
gemini extensions install https://github.com/Cgf1020/programming-workflow-skills

# 或从本地路径安装
gemini extensions install D:/work_dir/myself/code/programming-workflow-skills-main
```

> **让 Gemini CLI 自动加载 `AGENTS.md`**：可在 `~/.gemini/settings.json`（或项目 `.gemini/settings.json`）中配置（未配置时 Skill 也会主动读取 `AGENTS.md`）：
> ```json
> {
>   "context": {
>     "fileName": ["AGENTS.md", "GEMINI.md"]
>   }
> }
> ```

#### 2. Antigravity
仓库根目录已提供 `plugin.json`。将本仓库克隆或软链接到 Antigravity 全局插件目录即可整包启用：

```powershell
# Windows PowerShell（推荐克隆或建立目录联接）
New-Item -ItemType Junction -Path "$env:USERPROFILE\.gemini\config\plugins\programming-workflow-skills" -Target "D:\work_dir\myself\code\programming-workflow-skills-main"
```

```bash
# macOS / Linux
ln -s /path/to/programming-workflow-skills ~/.gemini/config/plugins/programming-workflow-skills
```

#### 3. OpenAI Codex
推荐通过 `npx skills` 安装到项目或全局 `.agents/skills/`（Codex 原生自动发现，最稳妥）：

```bash
# 安装到当前项目 .agents/skills/
npx skills add Cgf1020/programming-workflow-skills -a codex

# 全局安装到 ~/.agents/skills/
npx skills add Cgf1020/programming-workflow-skills -a codex -g

# 本地仓库直接安装
npx skills add ./ -a codex -g
```

> 仓库同时提供了 `.codex-plugin/plugin.json` 与 `.agents/plugins/marketplace.json` 插件清单（且 `cgf-coding-project-init` 已附带 `agents/openai.yaml` 禁止隐式触发）。若使用 Codex 原生插件市场安装，请以当前版本 Codex CLI 的实际插件子命令为准。

#### 4. Cursor
推荐使用 `npx skills` 安装到 `.cursor/skills/`，或作为 Cursor 原生插件加载：

```bash
# 安装到当前项目 .cursor/skills/
npx skills add Cgf1020/programming-workflow-skills -a cursor

# 全局安装到 ~/.cursor/skills/
npx skills add Cgf1020/programming-workflow-skills -a cursor -g

# 本地仓库直接安装
npx skills add ./ -a cursor -g
```

> 仓库已提供 `.cursor-plugin/plugin.json` 与 `.cursor-plugin/marketplace.json`：也可在 Cursor 插件市场中将该仓库作为自定义插件源添加，或克隆/软链接到 Cursor 本地插件目录（如 `~/.cursor/plugins/local/programming-workflow-skills`，具体路径以当前 Cursor 版本为准）。

#### 5. Claude Code / GitHub Copilot
仓库已同步提供 `.claude-plugin/plugin.json` 与 `.claude-plugin/marketplace.json`：

```bash
# Claude Code
claude plugin marketplace add Cgf1020/programming-workflow-skills
claude plugin install programming-workflow-skills@programming-workflow

# GitHub Copilot CLI
copilot plugin marketplace add Cgf1020/programming-workflow-skills
copilot plugin install programming-workflow-skills@programming-workflow
```

---

## 日常维护与校验

全局工作流规范与目录约定**全仓库仅维护一份**，无需任何同步脚本：
- [skills/cgf-coding-workflow-core/SKILL.md](skills/cgf-coding-workflow-core/SKILL.md)
- [skills/cgf-coding-workflow-core/references/project-artifact-layout.md](skills/cgf-coding-workflow-core/references/project-artifact-layout.md)

修改规则或增删 Skill 后，推送前运行校验脚本检查 `cgf-coding-workflow-core` 唯一性、YAML frontmatter（含 1024 字符上限）、`cgf-coding-project-init` Codex 显式触发配置、相对链接、8 份平台清单格式与版本号一致性：

```bash
node scripts/validate.mjs
```
