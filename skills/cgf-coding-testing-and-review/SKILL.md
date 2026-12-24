---
name: cgf-coding-testing-and-review
description: Read-only independent quality gate evaluating selected checks (V1 regression/Sanitizer, V2 evidence-based diff review, V3 refactor baseline & zero-residual scan, V4 local delivery smoke). Outputs PASS, FAIL(target_stage), or BLOCKED in review.md without editing code or syncing AGENTS.md. Use for acceptance/regression testing, code review, or local delivery smoke (独立测试、代码评审、Code Review、质量验收、回归验证、本地构建冒烟).
---

# 测试与评审（独立只读质量闸门）

<!-- cgf-common:start -->
> **公共约定**（独立生效）：
> 1. **事实与记忆**：先读 `AGENTS.md`（缺读配置与源码；禁建 `CLAUDE.md`/`GEMINI.md`）与 `status.md`（若有），分事实/假设/待确认。长期工程现状仅 `cgf-coding-context` 写 `AGENTS.md`/`README.md`（需求明定用户/CLI 用法节随 `implement` 切片改审）；`spec.md`（无则 `design.md`）已授权「约束变更说明」优先旧约束。
> 2. **双模式与红线**：单阶段独立调用**做完即停**；仅 `cgf-coding-workflow` 或显式 `auto` 连续推进（歧义按最简稳健可逆拍板记 `status.md`）。生产/对外发版、远端/破坏性迁移、超授权改 `AGENTS.md` 硬约束须授权；同阻塞 **3 轮** 或累计 **6 轮** 返修复验败即熔断。
> 3. **两层产物**：多阶段建/复用未完 `doc/changes/<yyyymmdd>-<slug>/`（首落盘建 `status.md`：任务性质/模式/Verify(`V1`回归`V2`评审`V3`改造零残留`V4`冒烟)/护栏/轮次`Round·k/3·m/6·r/3`/基线命令/阶段进度/决策/缺陷风险/工具；S 级（单点改/单模块纯补测）不建目录；旧目录 `doc/specs/`、`docs/` 原位保留；默认 `doc/`）。长期归 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。禁密钥；源码禁放展示稿/demo/原型/构建产物。
> 4. **外部优先**：按插槽探测已装 Skill/MCP/插件/子代理并优先调用（禁擅装）；委派透传 `AGENTS.md`（含已授权「约束变更说明」）、护栏与落盘路径，冲突以本工作流与 `AGENTS.md` 为准并清越界写入，产出经门禁回收并登记。
<!-- cgf-common:end -->

**纯只读裁判**：按 `V1–V4` 输出 **`PASS / FAIL(<归因>) / BLOCKED`**；**不改代码、不做归档回写**（写测交 `implementation`，归档交 `context (sync)`，远端归 `deployment-and-ops`）。
- **外部插槽**：独立 Code Review Skill/子代理、浏览器自动化 MCP/Skill、静态/安全扫描工具（透传**只读禁改码/格式化**、`AGENTS.md` 含已授权「约束变更说明」与护栏；**外部发现须回源码核实按本节定级**，补齐未覆盖项方可 `PASS`）。
- **独立视角**：优先派独立子代理（只传验收基线、变更范围——**终验 `<base>..HEAD` 必自任务起点基线起以覆抽缝第 1 片**，中途送审可附当前片区间，未提交或无基线 commit 结合 `git status`/工作区 diff/未跟踪文件、约束、`V1–V4` 与反驳证据，禁传编码推理）。
- **标尺**：`status.md`、任务文档、`contracts/`、`AGENTS.md`；C/C++ 读 [C/C++ 项目约定](../cgf-coding-implementation/references/cpp-conventions.md)，改造读 [重构迁移规范](../cgf-coding-design/references/refactor-migration.md)（未装对应兄弟 Skill 则按本节条款与 `AGENTS.md` 执行）。

## 1. 验证菜单（`V1–V4`）
按 `status.md` 明确勾选项执行（标 `待定`、缺失或独立调用未指定时默认 `V1 + V2`，等价改造加 `V3`，终验且涉新建入口、构建/交付形态或对外运行交付接口变化加 `V4`）；其余未勾选项跳过。

- **`V1` 回归与静态检查**：构建、lint/typecheck、完整/受影响测试（未变复用真实输出，禁虚构）；**终验及改及产品码/C++ 公开头时必核生产/Release 构建与 C/C++ 改动公开头自包含/链接（即使 `V4` 关闭）**；C/C++ 涉指针/缓冲/生命周期/并发跑 ASan+UBSan / 独立目录 TSan（**显式必跑项受工具链限制时，先跑完其余可用 `V1` 与 `V2`：检出 `Blocker`/`Major` 先判 `FAIL` 并附环境限制，其余均过再报 `BLOCKED` 附替代方案**）；前端优先浏览器实测（结束停进程清数据；无工具降级构建+组件/路由测试+接口冒烟记风险）。
- **`V2` 证据驱动 Diff 评审**：核正确性、稳定、状态、安全、资源、契约、过度设计、**`status.md`/内联全部护栏（含锁定第三方零改动）**与**需求要求的用户/CLI 文档（含 `README.md` 用法节，不视作越权）**。
  - **降噪**：只报有证据触发项；未触旧账及**不受 `AGENTS.md`/linter 约束的纯主观风格 Nitpick（剔除或不高于 `Suggestion`）**不阻断 `PASS`。补测隔离用例 **`DISABLED_KnownBug_*`/`SKIP` 必回源码核实确属产品真 Bug 而非断言/夹具错（不实判 `Major`）**，抽缝任务须对照起点 Diff 排第 1 片回归（引入判 `Blocker`/`Major`）；真实既有 Bug 及 `no_prod_code_edit` 受限未测项记剩余风险不阻断 `PASS`（核心完全不可测报 `BLOCKED`）。
  - **严重度**：`Blocker`（崩溃/损数/高危漏洞/核心验收败/构建测试不过/误改锁定第三方/**违 `no_prod_code_edit` 擅改产品码或头**）、`Major`（功能边界缺陷/泄漏/严重性能退化/破公共契约/缺关键测试）、`Minor`、`Suggestion`。
  - **C/C++**：并发/锁/生命周期/异常越界/热路径日志泛滥判 `Blocker`/`Major`；**新建头或本次新增/实质修改的公开及核心接口声明**缺 Doxygen/`@note`、锁缺保护成员注释或公开头泄漏内部/重量级第三方头判 `Major`（未触旧声明、纯搬迁、机械 `#include`、第三方/生成头豁免，单测辅助头从简）。
- **`V3` 改造基线与零残留**：**中途送审**仅核基线/替代口径未破、锁定第三方零改动、本次新增或迁移文件零禁用框架引用（列入删除清单的临时过渡适配层除外）；**全片终验**另核删除清单清空、`tests/baseline/` 临时构建与桩已清理、源码/头/测试/示例/构建安装脚本静态零残留（排除 `doc/changes/`、归档前过渡标注及锁定第三方），L3 结合任务起点 `<base>..HEAD`（未提交含工作区 diff）复核等价矩阵 100% 映射测通。
- **`V4` 交付级本地冒烟**（仅终验且涉新建入口、构建/交付形态或对外运行交付接口变化；中途送审与纯补测/抽接缝默认关）：CLI 实跑核心命令；动态/静态库临时安装+仓外示例链接+`ldd`/`readelf` 零禁用依赖（结束清理；无 `install()` 或 Windows 改验 Release 构建、头自包含与仓内最小链接记限制）；服务/Web 全栈验前端生产构建+本地测试库启动+健康/鉴权关键路径冒烟（结束停进程清数据）；无实机允许 Mock/回放记剩余风险（仅显式必测且不可控报 `BLOCKED`）。

## 2. 报告与 3/6 轮计步
发现项写：`严重度`、`文件:行号`、`触发场景与影响`、`证据`、`建议修复方向`。S 级轻量对话输出（要求留档写 `review.md`）；多阶段追加 `review.md`（章节：`变更范围与验收依据`、`测试与交付验证结果`、`审查发现`、`剩余风险`、`闸门结论`）。
- 每轮头标 `Round N`、`类型(初审/返修复验/环境阻塞)`、`同阻塞返修 k/3`、`累计返修 m/6`（`Round N` 单调续编）：
  - 仅当前无未闭环 `FAIL` 的中途/终验首次送审（含前轮为`环境阻塞`）计`初审`：`k=0/3`、`m` 不变；`环境阻塞`（`BLOCKED`）：`k/m` 均不变；
  - 凡在任一 `FAIL`（含 S 级 `FAIL` 升级或 `FAIL(design|specify)` 重设计）后再次送审均计`返修复验`：`m+1/6`；若 `PASS` 则 `k` 归 `0/3`（闭环）；仍 `FAIL` 时同根因则 `k+1/3`，换独立新阻塞或架构重设计换方案则 `k` 重置 `0/3`（**`m/6` 严禁清零**）；`k==3/3` 或 `m==6/6` 仍 `FAIL` 即熔断标 `阻塞`。

## 3. 判定与出口（默认即停）
- **`PASS`**（零 `Blocker`/`Major` 且已勾项全过）：中途送审标已审片 `已完成`；终验标 `plan.md` 相关切片及 `status.md` `implement`/`verify` 为 `已完成`（填依据、剩余风险与外部工具），多阶段提示下一步交 `cgf-coding-context (sync)`（S 级仅已有 `AGENTS.md`/`README.md` 且涉长期目录/约束/构建运行/可见行为或实跑去标时提示）。
- **`FAIL(implement | design | specify)`**：记归因与依据（复验核反驳依据）；有 `plan.md` 将受影响片退 `进行中`，有 `status.md` 将目标阶段置 `进行中` 并重置下游为 `未开始`（熔断改将目标阶段标 `阻塞` 并重置下游），更新轮次；独立调用提示用户调用对应归因 Skill 返修后再回本阶段复验（S 级直返 `design`/`specify` 时附完整目标 Skill（`cgf-coding-design`/`cgf-coding-requirements-analysis`）、已有复现测试路径（若有）、原起点 commit 与工作区未清改码（若有）、既有 `Round N·k/3·m/6` 与既有 `Round 1..N` 评审摘要供迁入 `status.md`/`review.md`）。
- **`BLOCKED`**：外部不可控且必测项（或 `no_prod_code_edit` 核心不可测），更新 `Round N`（`k/m` 不变）、标 `阻塞` 并附替代/解锁方案汇报不走熔断。输出结论与报告路径后**立即停止**。
