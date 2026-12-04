# programming-workflow-skills

个人全栈软件工程编程工作流 Skills 集合，覆盖从项目固定条件初始化、需求分析、领域设计、代码设计与切片、编程实现、独立测试与评审闭环到构建部署与运行验证的完整交付链路。

本仓库采用**一套 `skills/` 自包含资产 + 多平台原生 Manifest** 的目录结构，可同时被 **Gemini CLI、Antigravity、OpenAI Codex、Cursor、Claude Code、GitHub Copilot** 以及 **`npx skills`** 生态加载。

---

## 包含的 Skills

| Skill | 路径 | 核心职责 |
| --- | --- | --- |
| `project-init` | `skills/project-init/SKILL.md` | 盘点并记录项目稳定约束到根目录 `AGENTS.md` 与 `README.md`（仅显式触发） |
| `requirements-analysis` | `skills/requirements-analysis/SKILL.md` | 澄清目标、场景、范围、规则与验收条件，输出 `.md` 需求文档及按需 `.html` 原型 |
| `design-phase` | `skills/design-phase/SKILL.md` | 交互、UI 视觉展示、系统宏观架构、数据库与安全领域设计 |
| `code-design` | `skills/code-design/SKILL.md` | 模块结构、接口契约、内部状态流与可独立验证的垂直切片，维护 `doc/code_plan/` |
| `implementation` | `skills/implementation/SKILL.md` | 高质量编码、开发者自测、Bug 修复与评审返修 |
| `testing-and-review` | `skills/testing-and-review/SKILL.md` | 独立测试验证、深度代码评审与 `PASS / FAIL` 质量闸门判定 |
| `deployment-and-ops` | `skills/deployment-and-ops/SKILL.md` | 构建打包、环境密钥核对、迁移、部署与运行态冒烟验证 |

完整流程说明也可直接打开根目录的 `使用说明.html` 查看。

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
仓库已提供 `.codex-plugin/plugin.json` 与 `.agents/plugins/marketplace.json`：

```bash
codex plugin marketplace add Cgf1020/programming-workflow-skills
codex plugin add programming-workflow-skills@programming-workflow
```

> 本地调试时，也可直接通过 `npx skills add ./ -a codex` 将 `skills/` 安装到项目或全局 `.agents/skills/`。

#### 4. Cursor
仓库已提供 `.cursor-plugin/plugin.json` 与 `.cursor-plugin/marketplace.json`：

- 在 Cursor 中将该仓库作为自定义插件源添加，或通过 `npx skills add Cgf1020/programming-workflow-skills -a cursor` 安装到 `.cursor/skills/`（全局可加 `-g`）。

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

## 日常维护与同步规范

`common_references/` 是全局工作流规范的**单一事实源**：
- [common_references/workflow.md](common_references/workflow.md)
- [common_references/project-artifact-layout.md](common_references/project-artifact-layout.md)

为了确保单装任意一个 Skill 时也不会出现跨目录断链，每个 `skills/<name>/references/` 下都保留了一份同步副本。**修改公共规范时请遵循以下步骤**：

1. 只编辑 `common_references/` 下的源文件，不要直接手改各 Skill 目录里的副本。
2. 运行同步脚本将变更分发到所有 7 个 Skill（不会覆盖各 Skill 独有的专项参考文档）：
   ```bash
   node scripts/sync-common.mjs
   ```
3. 提交或发布前运行校验脚本，检查同步一致性、YAML frontmatter、相对链接以及 8 份平台清单格式：
   ```bash
   node scripts/sync-common.mjs --check
   ```
