---
name: cgf-coding-context
description: Ground repository context and maintain long-lived project facts across three modes: read-only task recon (context.md), full-repo constraint init/refresh (AGENTS.md and README.md), and post-PASS knowledge archive sync. Use for undocumented repo onboarding, scoping existing codebases, initializing/refreshing AGENTS.md, or syncing completed changes (仓库摸底、项目建档、刷新约束、归档回写、无文档接手).
---

# 仓库摸底与长期记忆维护

<!-- cgf-common:start -->
> **公共约定**（独立生效）：
> 1. **事实与记忆**：先读 `AGENTS.md`（缺读配置与源码；禁建 `CLAUDE.md`/`GEMINI.md`）与 `status.md`（若有），分事实/假设/待确认。长期工程现状仅 `cgf-coding-context` 写 `AGENTS.md`/`README.md`（需求明定用户/CLI 用法节随 `implement` 切片改审）；`spec.md`（无则 `design.md`）已授权「约束变更说明」优先旧约束。
> 2. **双模式与红线**：单阶段独立调用**做完即停**；仅 `cgf-coding-workflow` 或显式 `auto` 连续推进（歧义按最简稳健可逆拍板记 `status.md`）。生产/对外发版、远端/破坏性迁移、超授权改 `AGENTS.md` 硬约束须授权；同阻塞 **3 轮** 或累计 **6 轮** 返修复验败即熔断。
> 3. **两层产物**：多阶段建/复用未完 `doc/changes/<yyyymmdd>-<slug>/`（首落盘建 `status.md`：任务性质/模式/Verify(`V1`回归`V2`评审`V3`改造零残留`V4`冒烟)/护栏/轮次`Round·k/3·m/6·r/3`/基线命令/阶段进度/决策/缺陷风险/工具；S 级（单点改/单模块纯补测）不建目录；旧目录 `doc/specs/`、`docs/` 原位保留；默认 `doc/`）。长期归 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。禁密钥；源码禁放展示稿/demo/原型/构建产物。
> 4. **外部优先**：按插槽探测已装 Skill/MCP/插件/子代理并优先调用（禁擅装）；委派透传 `AGENTS.md`（含已授权「约束变更说明」）、护栏与落盘路径，冲突以本工作流与 `AGENTS.md` 为准并清越界写入，产出经门禁回收并登记。
<!-- cgf-common:end -->

仓库长期事实唯一维护者；**不写产品源码、不建/搬空目录、不做选型、不部署、不逆向补全仓历史 PRD/架构文档**。
- **外部插槽**：代码检索/AST 工具、只读仓分析子代理（仅辅助盘点；**禁交外部文档 Skill 覆盖 `AGENTS.md`/`README.md` 或编造历史文档**）。
- **准入口诀**：**“任务完成后对所有新开对话的 AI 仍成立吗？”**
- **防误触**：常规单点改动/修 Bug 不触发 `init`/`refresh`；PASS 前不因非显式请求改 `AGENTS.md`（混发长期约束暂记任务文档待 `sync` 回写；S 级无任务目录与 `AGENTS.md` 时仅在交付汇总提醒，待建档或转多阶段时录入）。

## 三种模式

### 1. `recon`（只读定向摸底）
适用：无文档/现状不明仓的定向摸底、局部维护或非显式无 `AGENTS.md` 任务的自动起手。
- 扫构建脚本、依赖与锁定第三方目录、受影响模块入口/调用链、测试框架与运行命令、**既有文档目录（遗留 `doc/specs/`、活跃 `docs/` 等）**。
- 区分事实/假设/待确认，不猜未验命令。多阶段落盘 `doc/changes/<id>/context.md` 并建/更 `status.md`（**标 `context (recon): 已完成`，未定 `Verify` 记 `待定`，回填已验构建/测试命令与摸底硬约束**）；S 级对话汇报。**绝不改 `AGENTS.md`/`README.md`**。

### 2. `init / refresh`（全仓固定条件建档/刷新）
适用：**仅**用户显式请求初始化/审计/刷新，或 `step` 开局同意提前建档。已有 `项目固定条件初始化：已完成` 且未要求重做走增量 `refresh`（`局部归档` 或无标记全仓盘点）。

| 写入（不适用省略） | 不写（去向） |
| --- | --- |
| 运行目标/硬件、语言、工具链、构建变体与长期红线（目标未落地注过渡期现状） | 需求、改造步骤与兼容验收 → `spec.md` |
| 依赖边界（来源、锁定、禁用、离线限制） | 构建脚本逐条版本明细 |
| 对外形态红线（最多一句） | 具体接口/回调映射、值域 → `spec.md`/`design.md` |
| **已落地**目录现状（旧目录 `doc/specs/` 注原位保留；活跃 `docs/` 按实注明用途） | 未执行蓝图、删改清单 → `design.md`/`plan.md` |
| 运行/安全/合规/性能底线 | 局部注释约定；外部 Skill 正文 |

- 证据优先（用户显式新目标红线写入时注过渡期现状）；0→1 未定选型标 `待确认` 交下游；夹带任务需求仅落长期约束，其余交下游。
- **`AGENTS.md`**：增量保留无关原文，完成且 `README.md` 同步后标 `项目固定条件初始化：已完成`（编排内若有 `status.md` 同步标本阶段 `已完成`；已追加 `recon` 时分列 `context (init): 已完成` 与 `context (recon): 未开始`）。
- **`README.md`**：0→1 建最小版（注命令待终验回写，不猜）；既有无则静态新建、已有保留无关原文，核补环境与命令（未实跑标 `待验证`，旧构建标“改造前现状”）。

### 3. `sync`（PASS 后归档回写）
- **`AGENTS.md`**：S 级不新建，仅已有且改及长期目录/约束/已登记命令时同步。多阶段无则新建（0→1 标 `项目固定条件初始化：已完成`；既有无 `AGENTS.md` 仓未跑过 `init/refresh`（含仅跑 `recon` 或跳过前置 `context`）时，**须完成第 2 节全仓准入核查含 `doc/specs/`、`docs/` 方可标 `已完成`，否则标 `项目固定条件初始化：局部归档（待全仓核对）`**）。**已有则按第 2 节准入表增量同步新落地目录、已验变体/命令与任务文档暂记的用户显式新增长期约束。** **去标二分**：已写入配置并实跑验证的客观事实（目录/命令/既有环境实测）记为已落地现状（可注 `auto 落地，未显式锁定`）；凡源于 `status.md`「自动决策与假设」且未经用户确认的选型/红线/边界假设，**一律保留 `待确认`，不得借“客观落定”去标**。同步 `spec.md`（跳过需求时 `design.md`）已授权「约束变更说明」，删过期过渡标注；Monorepo 局部 `AGENTS.md` 就近同步。
- **`README.md`**：多阶段无则新建、已有增量更新：**保留 `implement` 已过审的用户/CLI 用法节**，替换过期构建/运行命令与过时现状描述（含“改造前现状”），实跑通过原 `待验证` 去标、未实跑标 `待验证`（S 级仅已有且涉构建/运行/可见行为或实跑去标时同步）。
- **长期设计文档**：仅系统架构/独立领域长期结论按需合并 `doc/architecture.md`、`doc/design/<domain>.md`（含 `interaction.md` 与 `ui.md` 视觉基调）。
- **收尾**：复核 `plan.md` 全片与 `status.md`（`implement`/`verify`/`context (sync)`）均为 `已完成`；保留 `doc/changes/<id>/` 作历史。

## 出口（独立调用即停）
汇报模式、变更路径、待确认项与所用外部工具后停止（`sync` 末尾提示：若后续需远端部署/发版，请先提交/推送本次代码与归档改动）。
