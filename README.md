# programming-workflow-skills

个人全栈软件工程编程工作流 Skills 集合（v3.0）：采用 **三层正交解耦架构**（**1 个纯编排器 + 5 个默认即停原子阶段 + 1 个可选远端发布闸门**），通过**四维动态阶段装配**适配任意软件工程任务，支持**逐阶段人为执行（`step`）与全自动全流程（`auto`）双模式及热切换**，并坚持**已安装外部能力优先调用**。

本仓库采用**一套 `skills/` 单一事实源资产 + 多平台原生 Manifest** 的目录结构，可同时被 **Gemini CLI、Antigravity、OpenAI Codex、Cursor、Claude Code、GitHub Copilot** 以及 **`npx skills`** 生态加载。每个阶段 Skill 均自带统一的公共约定，**独立调用默认完成本阶段即停**，支持单独使用或按需部分安装。

---

## 包含的 Skills（7 个）

| Skill | 路径 | 核心职责 |
| --- | --- | --- |
| `cgf-coding-workflow` | [skills/cgf-coding-workflow/SKILL.md](skills/cgf-coding-workflow/SKILL.md) | **纯编排器**：按上下文清晰度、外部契约需求、结构复杂度与改动性质动态装配阶段，`step`/`auto` 双模式与热切换、单闭环（含 `ESCALATE` 与 3/6 轮熔断）、调度 `context (sync)` 与交付汇总 |
| `cgf-coding-context` | [skills/cgf-coding-context/SKILL.md](skills/cgf-coding-context/SKILL.md) | **仓库摸底与长期记忆唯一维护者**，三模式合一：`recon`（只读定向摸底落 `context.md`）、`init/refresh`（全仓建档刷新 `AGENTS.md`/`README.md`）、`sync`（PASS 后归档回写） |
| `cgf-coding-requirements-analysis` | [skills/cgf-coding-requirements-analysis/SKILL.md](skills/cgf-coding-requirements-analysis/SKILL.md) | **双视图外部契约**：正向需求视图（PRD/SRS/原型）与改造兼容基线视图（不变外部行为、旧→新映射、兼容验收口径），产出 `spec.md` |
| `cgf-coding-design` | [skills/cgf-coding-design/SKILL.md](skills/cgf-coding-design/SKILL.md) | **按需分层设计**：D1 `plan.md` / D2 代码契约 LLD / D3 HLD 与领域文档（UI、DB、安全、并发、重构迁移、仓库布局按需加载）；支持跳过 `spec.md` 的纯技术接口调整与抽测试接缝 |
| `cgf-coding-implementation` | [skills/cgf-coding-implementation/SKILL.md](skills/cgf-coding-implementation/SKILL.md) | **唯一改码与写测执行层**：支持单切片、批量与 S 级直通；始终执行最小自测；遇超范围上抛 `ESCALATE`；严守纯补测 `no_prod_code_edit` 与真 Bug 隔离红线 |
| `cgf-coding-testing-and-review` | [skills/cgf-coding-testing-and-review/SKILL.md](skills/cgf-coding-testing-and-review/SKILL.md) | **独立质量闸门（对代码/配置/长期文档只读）**：按勾选菜单执行 `V1` 自动化校验与回归/Sanitizer、`V2` 证据 Diff 评审、`V3` 改造基线与零残留、`V4` 交付级本地冒烟（含浏览器/API 冒烟）；只输出 `PASS / FAIL(归因) / BLOCKED`，不改码、不做归档 |
| `cgf-coding-deployment-and-ops` | [skills/cgf-coding-deployment-and-ops/SKILL.md](skills/cgf-coding-deployment-and-ops/SKILL.md) | **可选外围（仅本机以外环境）**：需明确授权的远端/测试/生产部署、数据库迁移、对外发版、密钥零泄露核对与线上冒烟验证 |

完整使用指南（含四维判定原则、双模式发话举例与 `status.md` 状态模板说明），请直接打开根目录 [使用说明.html](使用说明.html)。

---

## 核心设计（v3.0）

- **三层正交解耦**：原子阶段只做本职并通过磁盘产物交接（默认**做完本阶段即停**）；纯编排器按四维判定动态装配阶段并管理闭环熔断；任务护栏与 `V1–V4` 验证项集中在 `status.md` 透传全流程，不在 Skills 中固化具体场景枚举。
- **四维动态阶段装配**：
  1. **上下文是否已知**（显式要求/`step` 开局同意 → `context(init/refresh)`；既有无文档或局部现状不明 → 只读 `context(recon)`；0→1 非显式或已明 → 跳过）；
  2. **外部行为或兼容基线是否待对齐**（模糊/新建/对外形态变化 → `requirements-analysis`；已明 → 跳过）；
  3. **改动结构是否复杂或有风险半径**（跨模块/契约/状态机/抽接缝 → `design` → 闭环 → `context(sync)`；单点小改或纯补测 → 快车道直进 `implementation`）；
  4. **验证项与任务护栏**（按实际任务勾选 `V1–V4` 并登记护栏如 `no_prod_code_edit`、锁定第三方禁改等）。
- **双模式与随时热切换**：
  - **`step`（默认 · 逐阶段人为执行）**：每完成一个阶段（或单个切片）及每条状态流转（含 `verify PASS/FAIL`、`ESCALATE`）强制停机交权，人审完/改完产物再推进；单调任意阶段 Skill 也默认即停（显式 `auto` 仅本阶段免问拍板，不擅跳下游）。
  - **`auto`（全自动交付）**：由 `cgf-coding-workflow` 的 `auto` 模式驱动（“全自动交付 / 不用问我直接做完”），跳过中途提问并向委派工具透传 `auto` 模式，按已装配阶段推进（多阶段至 `verify PASS` 后自动 `context (sync)` 归档汇报；快车道按需触发 `verify`/`sync`；生产/不可逆红线、`BLOCKED`、`no_prod_code_edit` 不可测与 `≥3/6` 轮熔断仍停机）。
  - **`step ↔ auto` 热切换**：因为所有状态集中落在 `doc/changes/<id>/status.md`，任意停顿点或新会话均可无缝切换模式继续执行。
- **外部与原生能力优先（开放匹配 + 仅定红线）**：不限封闭白名单枚举——任一子任务匹配已安装的专项 Skill / MCP / 插件 / 子代理或宿主原生能力（含交互问答、检索/LSP、联网、浏览器/多模态、原生子代理等），均必须优先调用（仅用户可触发的快捷命令仅 `step` 提示；`auto` 跳过提问/访谈；禁擅自安装），委派必透传 `运行模式`（`auto` 禁提问）、`AGENTS.md`（含已授权「约束变更说明」）、任务护栏与落盘路径，禁外部元 Skill 接管路由、跳门禁或擅自提交推送，冲突以本工作流与 `AGENTS.md` 为准并清越界写入，产出回阶段门禁核验回收并在交付汇总登记。
- **两层文档模型 + `status.md`**：长期现状只在 `AGENTS.md`、`README.md`、`doc/architecture.md`、`doc/design/`、`contracts/`（长期工程现状仅由 `cgf-coding-context` 写入，需求明确的用户/CLI 用法节在 `implement` 切片修改并经 `verify` 评审）；多阶段任务统一收在 `doc/changes/<yyyymmdd>-<kebab-case-feature>/`（以 `status.md` 为唯一任务状态入口，单点改动或单模块纯补测不建目录；历史旧目录原位保留不搬）。
- **单一项目指令文件**：所有 Agent 统一读取根目录 `AGENTS.md`，不另建 `CLAUDE.md` 或 `GEMINI.md`。

---

## 安装与加载方式

### 方式一：通过 `npx skills` 通用安装（支持全量或按需挑选）

适用于支持开放 Agent Skills 规范的所有客户端（Gemini CLI、Codex、Cursor、Claude Code、Copilot 等）：

```bash
# 从 GitHub 交互式安装全部或指定 Skill（C/C++ 项目建议同时安装 cgf-coding-implementation 以含完整约定）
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

> 仓库同时提供 `.codex-plugin/plugin.json` 与 `.agents/plugins/marketplace.json`。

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

修改规则、公共约定或增删参考文件后，推送前运行校验脚本检查 7 个 Skill 完整性、公共约定块完全一致、无遗留旧引用、YAML frontmatter（含 1024 字符上限）、`cgf-coding-context` 未禁用自动调用、相对链接以及 8 份平台清单格式与版本号一致性：

```bash
node scripts/validate.mjs
```
