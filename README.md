# programming-workflow-skills

个人全栈软件工程编程工作流 Skills 集合（v2.0）：采用 **7 个自包含 Skill**（1 编排入口 + 5 独立阶段 + 1 显式初始化），覆盖从项目固定条件初始化、需求分析、分层设计与切片、编程实现、独立测试评审与交付级本地冒烟、归档回写，到授权远端部署的完整交付链路。

本仓库采用**一套 `skills/` 单一事实源资产 + 多平台原生 Manifest** 的目录结构，可同时被 **Gemini CLI、Antigravity、OpenAI Codex、Cursor、Claude Code、GitHub Copilot** 以及 **`npx skills`** 生态加载。每个阶段 Skill 均自带统一的公共约定，**支持单独使用或按需部分安装**，无需强制预加载编排 Skill。

---

## 包含的 Skills（7 个）

| Skill | 路径 | 核心职责 |
| --- | --- | --- |
| `cgf-coding-workflow` | [skills/cgf-coding-workflow/SKILL.md](skills/cgf-coding-workflow/SKILL.md) | 编排入口：S/M/L 规模路由、协作/全自动托管模式、单闭环（含 3 轮熔断）、归档回写与交付汇总（含本次使用的 skills）；仅端到端/托管/不确定路径时加载 |
| `cgf-coding-project-init` | [skills/cgf-coding-project-init/SKILL.md](skills/cgf-coding-project-init/SKILL.md) | **仅显式触发**：初始化或刷新根目录 `AGENTS.md` 与 `README.md` 中的长期稳态约束与已落地目录现状（不预建目录骨架，不写任务需求与重构计划） |
| `cgf-coding-requirements-analysis` | [skills/cgf-coding-requirements-analysis/SKILL.md](skills/cgf-coding-requirements-analysis/SKILL.md) | 黑盒视角澄清需求、规则与可验证验收条件，支持改造型需求兼容基线，按需产出 `spec.md`、`spec-srs.md` 与 `prototype.html` |
| `cgf-coding-design` | [skills/cgf-coding-design/SKILL.md](skills/cgf-coding-design/SKILL.md) | 分层设计（D1 计划 `plan.md` / D2 代码契约 LLD / D3 HLD 与领域设计）；交互/UI、数据库、安全、实时并发、重构迁移与仓库布局规范按需加载 |
| `cgf-coding-implementation` | [skills/cgf-coding-implementation/SKILL.md](skills/cgf-coding-implementation/SKILL.md) | 高质量编码、Bug 修复、重构切片与评审返修，**始终执行最小自测**（构建 + 受影响测试）；性能热点与 C/C++ 规范按需加载 |
| `cgf-coding-testing-and-review` | [skills/cgf-coding-testing-and-review/SKILL.md](skills/cgf-coding-testing-and-review/SKILL.md) | 独立质量闸门：全量/回归测试、证据驱动 Diff 评审（Blocker/Major/Minor）、改造行为基线核对，以及端到端/托管模式下的交付级本地构建打包与运行冒烟 |
| `cgf-coding-deployment-and-ops` | [skills/cgf-coding-deployment-and-ops/SKILL.md](skills/cgf-coding-deployment-and-ops/SKILL.md) | **仅本机以外环境**：需明确授权的远端/测试/生产部署、数据库迁移、对外发版、密钥核对与线上冒烟验证 |

完整场景指南（含 0→1、改造迁移、半成品续建、代码/接口调整、补单测与零文档接手实战）与两层文档模型，请直接打开根目录 [使用说明.html](使用说明.html)。

---

## 核心设计

- **自包含与按需加载**：每个阶段 Skill 顶部内嵌同一段公共约定（由 `scripts/validate.mjs` 保证一致），不再强依赖前置加载总纲；领域规范与热点优化拆为 `references/` 按需读取。
- **S / M / L 统一分级**：S 级单点改动直进 `implementation`；M 级多文件先出 `plan.md`；L 级（0→1、跨端/公共契约、需求模糊、改造重构）走全链路；叠加「改造标记」时启用行为基线与渐进迁移规范。
- **单闭环 + 归档回写**：实现阶段始终完成最小自测；独立测试、Diff 评审与交付级本地冒烟收敛在一个闭环（同一卡点经 3 轮修复复验仍失败或总返修超 6 轮熔断）；PASS 后自动将已落地的目录、构建命令与长期约束回写 `AGENTS.md`、`README.md` 与长期文档。
- **两层文档模型**：长期现状在 `AGENTS.md`、`README.md`、`doc/architecture.md`、`doc/design/`、`contracts/`；单次任务的 `spec.md`、`design.md`、`plan.md`、`review.md`、`release.md` 统一收在 `doc/changes/<yyyymmdd>-<feature>/`（历史旧目录原位保留不搬迁，新任务默认走 `doc/changes/`，除非 `AGENTS.md` 或用户另有指定）。
- **单一项目指令文件**：所有 Agent 统一读取根目录 `AGENTS.md`，不另建 `CLAUDE.md` 或 `GEMINI.md`。

---

## 安装与加载方式

### 方式一：通过 `npx skills` 通用安装（支持全量或按需挑选）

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

> 仓库同时提供 `.codex-plugin/plugin.json` 与 `.agents/plugins/marketplace.json`（`cgf-coding-project-init` 附带 `agents/openai.yaml` 禁止隐式触发）。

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

> 仓库已提供 `.cursor-plugin/plugin.json` 与 `.cursor-plugin/marketplace.json`，也可在 Cursor 插件市场中将该仓库作为自定义插件源添加。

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

修改规则、公共约定或增删参考文件后，推送前运行校验脚本检查 7 个 Skill 完整性、公共约定块完全一致、无遗留旧引用、YAML frontmatter（含 1024 字符上限）、`cgf-coding-project-init` 显式触发配置、相对链接、以及 8 份平台清单格式与版本号一致性：

```bash
node scripts/validate.mjs
```
