---
name: cgf-coding-testing-and-review
description: Independent quality gate: full/regression tests, evidence-based diff review (Blocker/Major/Minor), refactor baseline verification, and delivery-level local build/package/smoke, driving the fix loop until PASS. Use for acceptance/regression testing, diff/PR code review, or local delivery validation (独立测试、代码评审、Code Review、质量验收、回归验证、本地构建冒烟).
---

# 测试与评审（质量闸门）

<!-- cgf-common:start -->
> **公共约定**（单 Skill 独立生效）：
> 1. **约束与模式**：先读 `AGENTS.md`（不另建 `CLAUDE.md`/`GEMINI.md`），区分事实/假设/待确认。默认**协作模式**（关键分叉用原生选择工具确认）；用户要求“全自动交付/不用问我直接做完”时为**托管模式**（不中途提问，按“顺应既有工程+最简稳健可逆”拍板并记入「自动决策与假设」）。
> 2. **分级与闭环**：S 单点直做（不建任务目录）；M 多文件/多切片/仓内接口 → `design` 出 `plan.md` → 闭环；L 为 0→1、需求模糊、对外或跨端契约、改造重构或架构分叉 → `requirements` → `design` → 闭环。闭环 = `implementation` ↔ `testing-and-review` → PASS 归档回写。超档即升级。
> 3. **产物位置**：M/L 或实际发布落盘到 `doc/changes/<yyyymmdd>-<feature>/`（同特性尚无 `plan.md`、未全完成或后续发布时复用；历史旧目录如 `doc/code_plan/` 原位保留不搬，新任务默认走 `doc/changes/`，除非 `AGENTS.md`/用户另行指定）；长期现状只在 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。文档禁含密钥。
> 4. **红线与工具**：生产发布、对外发版、远端/破坏性迁移、超出本次授权范围删改 `AGENTS.md` 既有硬约束，均须用户明确授权；同一阻塞问题经 **3 轮修复复验** 仍失败（或单任务总返修超 6 轮）即熔断停机并汇报。当前环境已有匹配的专项 Skill / MCP / 工具时优先调用（不擅自安装），冲突以本工作流边界、门禁与产物约定为准。
<!-- cgf-common:end -->

## 职责

站在独立验收与挑错视角输出 `PASS / FAIL / BLOCKED`；**默认不改产品代码**。本机可完成的验证归本 Skill，本机以外环境归 `cgf-coding-deployment-and-ops`。

- **独立视角**：优先派独立子代理（只传验收基线、变更范围（已按片本地 commit 时附基线 commit 范围 `<base>..HEAD`）、约束、验证级别（中途送审 / 全片终验）及已有反驳证据，不传编码推理；子代理只返回报告，由主代理落盘 `review.md`、更新 `plan.md` 与归档）。同会话执行须重读真实变更与命令输出：已按片本地 commit（工作区干净）时按 `<base>..HEAD` 提交范围（搬迁与逻辑分片时逐 commit 或带 `-M` 重命名检测）核查；无 Git 仓库或无基线 commit（如 0→1 首次交付）时结合 `git status` 直接核查全部新建源码与配置，不以空 `git diff` 判无变更。
- **标尺**：适用的 `spec.md`、`spec-srs.md`、`design.md`、`database.md`、`security.md`、`interaction.md`、`ui.html`/`ui.md`、`contracts/`、`plan.md`、`AGENTS.md`；C/C++ 项目另读 [C/C++ 项目约定](../cgf-coding-implementation/references/cpp-conventions.md)（未安装同级 Skill 时按 `AGENTS.md` 与并发/生命周期安全底线评审）。

## 1. 验证

- **全量/回归测试**：执行构建、lint/typecheck 与完整或受影响测试（代码未变时复用上游真实输出），记录真实命令与通过/失败/跳过数，**严禁虚构通过**。C/C++ 指针/缓冲区/生命周期/并发改动按 `cpp-conventions.md` 加跑 ASan+UBSan / TSan；前端页面改动优先用浏览器实测（无浏览器工具时降级为前端构建 + 组件/路由测试 + 后端接口冒烟，并在剩余风险注明）。
- **改造行为基线**：对照 `spec.md`「保持不变的外部行为清单」与特征测试/黄金输出（或 `design.md` 登记的合法替代验证方案）逐项验证。
- **交付级验证**（`plan.md` 全部切片完成终验的端到端/托管交付，或用户明确要求时执行；中途阶段送审与单次 PR/局部评审跳过）：按项目既有方式（0→1 或改造了构建体系时按 `design.md`/`plan.md` 新方式）执行 Release/优化构建与打包，并做本地冒烟：
  - **CLI**：实跑核心命令；
  - **动态/静态库**：按安装规则安装后，用仓外最小示例编译链接并调用，核查动态依赖（如 `ldd`/`readelf` 确认零禁用依赖）与公开头自包含；
  - **服务/容器**：本地初始化测试库并启动，核查健康与关键接口（含鉴权路径）；冒烟结束后停止临时后台进程、清理一次性测试数据。
  - **环境受限**（如本机 `x86_64` 缺 `aarch64` 运行环境）：尽量跑静态/交叉编译检查，记为「环境受限未实测（待目标机验证）」，不阻断本地 `PASS`；仅当用户明确要求必须实测目标环境时立即报 `阻塞`（不空转 3 轮）。

## 2. 评审

围绕本次变更及受影响调用链，排查正确性、稳定性、状态一致性、安全、资源释放、契约遗漏与过度设计。

- **有据降噪**：只报有具体触发场景且有源码/测试证据的问题；外部审查工具结果回源码核实去重；未触及历史旧账不作阻断，不提纯个人风格偏好。
- **严重度**：`Blocker`（崩溃/数据损坏/高危漏洞/核心验收失败/构建测试不过）、`Major`（明显功能或高概率边界缺陷/资源泄漏/严重性能退化/破公共契约/缺关键测试）、`Minor`（局部维护性或次要边界）、`Suggestion`（可选优化）。
  - C/C++：并发/锁/生命周期/资源/异常越界、热路径日志泛滥判 `Blocker`/`Major`；新增或实质修改的公开头（及核心模块接口头）缺必要 Doxygen 或线程安全 `@note`、锁缺保护成员注释判 `Major`（纯目录搬迁与机械 `#include` 调整豁免）；内部模块次要注释或格式问题判 `Minor`。

## 3. 闸门判定

- **PASS**（零 `Blocker`、零 `Major`，且必需验收与**适用的**交付级验证通过）：
  - **中途阶段送审 PASS**（`plan.md` 仍有剩余未送审切片）：仅将已审切片标 `已完成` 并填验收证据，返回 `cgf-coding-implementation` 继续剩余切片（跳过整包交付级验证、归档回写与最终交付汇总）；
  - **终验 / 独立评审 PASS**（无剩余未送审切片）：存在 `plan.md` 时将切片标 `已完成` 并填终验依据；处于闭环/端到端任务时执行**归档回写**（按准入口诀“这次任务完成后，这条内容对所有新开对话的 AI 依然成立吗？”：尚无 `AGENTS.md` 时新建并写入 `项目固定条件初始化：已完成`，已有则增量刷新已落地目录与本次已授权变更的约束，Monorepo 就近同步局部 `apps/<app>/AGENTS.md`；同步 `README.md` 已验证命令；将长期有效设计结论合并进 `doc/architecture.md` 与 `doc/design/<domain>.md`；保留 `doc/changes/<id>/`），并输出**交付汇总**（产物路径、切片、验证结果与受限项、「自动决策与假设」、剩余风险、**本次使用的 skills**）；仅在用户明确授权时转 `cgf-coding-deployment-and-ops`。
- **FAIL**：存在 `plan.md` 时将受影响切片状态回退为 `进行中`，按根因路由返修——局部缺陷交 `cgf-coding-implementation`；设计/契约/领域缺陷交 `cgf-coding-design`；需求/验收基线缺陷交 `cgf-coding-requirements-analysis`。修复后回本 Skill 复验（核实 `review.md` 中的反驳依据，分歧升级主代理或用户）。触达熔断时（存在 `plan.md` 时将受阻切片标 `阻塞`）停机汇报。
- **BLOCKED**：非代码可控的外部环境/凭据缺失（如目标架构不可测且用户明确要求必测）直接停机汇报（存在 `plan.md` 时将受阻切片标 `阻塞`），不走 `FAIL` 返修与熔断空转。

## 4. 报告

每条发现写明：`严重度`、`文件:行号`、`触发场景与影响`、`证据`、`建议修复方向`（无阻断则明写“未发现阻断问题”及验证范围限制）。轻量检查直接对话输出；完整闭环、外部工具产出报告或要求留档时写入 `review.md`（适用章节：`变更范围与验收依据`、`测试与交付验证结果`、`审查发现`、`剩余风险`、`闸门结论`），多轮复验在同一文件按 `Round N` 递增追加（追踪单阻塞 3 轮与单任务总计 6 轮熔断线；远端部署 3 轮单独计次）。
