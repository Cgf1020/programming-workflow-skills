---
name: cgf-coding-deployment-and-ops
description: Deploy beyond the local machine with explicit authorization: remote/staging/prod deployment, database migrations, release publishing, env/secret checks, commit-artifact verification, and live smoke/health/log checks. Use for deployments, migrations, releases, or live checks (发布部署、数据库迁移、对外发版、环境密钥核对、线上冒烟). Local build/smoke belongs to cgf-coding-testing-and-review.
---

# 部署、迁移与运行验证

<!-- cgf-common:start -->
> **公共约定**（独立生效）：
> 1. **事实与记忆**：先读 `AGENTS.md`（缺读配置与源码；禁建 `CLAUDE.md`/`GEMINI.md`）与 `status.md`（若有），分事实/假设/待确认。长期工程现状仅 `cgf-coding-context` 写 `AGENTS.md`/`README.md`（需求明定用户/CLI 用法节随 `implement` 切片改审）；`spec.md`（无则 `design.md`）已授权「约束变更说明」优先旧约束。
> 2. **双模式与红线**：单阶段独立调用**做完即停**；仅 `cgf-coding-workflow` 或显式 `auto` 连续推进（歧义按最简稳健可逆拍板记 `status.md`）。生产/对外发版、远端/破坏性迁移、超授权改 `AGENTS.md` 硬约束须授权；同阻塞 **3 轮** 或累计 **6 轮** 返修复验败即熔断。
> 3. **两层产物**：多阶段建/复用未完 `doc/changes/<yyyymmdd>-<slug>/`（首落盘建 `status.md`：任务性质/模式/Verify(`V1`回归`V2`评审`V3`改造零残留`V4`冒烟)/护栏/轮次`Round·k/3·m/6·r/3`/基线命令/阶段进度/决策/缺陷风险/工具；S 级（单点改/单模块纯补测）不建目录；旧目录 `doc/specs/`、`docs/` 原位保留；默认 `doc/`）。长期归 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。禁密钥；源码禁放展示稿/demo/原型/构建产物。
> 4. **外部优先**：按插槽探测已装 Skill/MCP/插件/子代理并优先调用（禁擅装）；委派透传 `AGENTS.md`（含已授权「约束变更说明」）、护栏与落盘路径，冲突以本工作流与 `AGENTS.md` 为准并清越界写入，产出经门禁回收并登记。
<!-- cgf-common:end -->

仅负责**本机以外**环境（远端/测试/生产部署、数据库迁移、对外发版、线上冒烟），沿用既有发布体系；本地构建/冒烟归 `cgf-coding-testing-and-review`。
- **外部插槽**：云平台/容器/CI-CD/数据库迁移 Skill 或 MCP（透传授权、commit 一致性与脱敏红线；状态须与真实命令及健康信号交叉核验）。
- **目录复用**：复用已完特性的原 `doc/changes/<id>/`（无既有任务目录时按 `<yyyymmdd>-<slug>` 新建仅落 `release.md`，有 `status.md` 时同步），先读 `database.md`/`design.md`/`plan.md` 迁移顺序与兼容要求再写 `release.md`。

## 1. 硬规范
1. **先锁洁净 commit**：发布制品必严格对应预期 Git commit。若工作区有未提交改动（含 `context(sync)` 归档改动），先停下提示提交/推送（或经明确授权提交）并锁定最终 commit SHA。**重试豁免**：同一预期 commit 的非代码类远端重试中，仅存在本阶段写入的 `doc/changes/<id>/{release,status,plan}.md` 未提交记录且不参与构建时，可凭锁定 commit/制品继续重试，待发布结束后一并提交（禁任何代码/配置/构建脚本未提交修改）。
2. **再列 5 项清单获授权**：仅部署到明确指定并授权的环境；生产发布、对外发版、远端/破坏性迁移等不可逆操作前，以**已锁定 commit** 列出 `目标环境`、`版本/制品`、`变更内容`、`预期影响`、`回滚或前向恢复方案`（有 `down` 脚本不等于可安全回滚，结合数据兼容与备份评估），获明确同意后执行。
3. **密钥零泄露**：只核对配置/环境变量**名称**与就绪状态，严禁输出/保存真实密钥、Token、密码与含凭据连接串；不擅轮换生产密钥；缺凭据/权限停机汇报。
4. **故障止损与回流**：异常立即停止放量留日志，未获授权不做破坏性回滚。代码/配置缺陷回 `cgf-coding-implementation`，Schema/迁移方案缺陷回 `cgf-coding-design`，均须经 `cgf-coding-testing-and-review` 复验；**产生新 commit 后须重走洁净锁定 + 5 项清单二次授权**。同阻塞远端重试最多 **3 轮**（独立于本地 3/6 轮计数）。

## 2. 产出与出口（独立调用即停）
只读检查直接对话汇报；实际迁移/发布追加写入脱敏 `release.md`（`目标环境与版本`、`commit 与制品标识`、`配置与迁移结论`、`实跑命令与结果`、`冒烟/健康/日志证据`、`遗留风险`），同步 `status.md`（远端轮次与 `release` 结论），必要时在 `plan.md` 顶部补充发布结论（commit 与环境）。汇报结果与所用工具后**立即停止**；部署方式长期变化提示下一步调 `cgf-coding-context (sync)` 同步 `README.md`（编排内按需调度）。
