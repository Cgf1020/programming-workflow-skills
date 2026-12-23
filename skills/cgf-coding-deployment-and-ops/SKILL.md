---
name: cgf-coding-deployment-and-ops
description: Deploy beyond the local machine with explicit authorization: remote/staging/prod deployment, database migrations, release publishing, env/secret checks, commit-artifact verification, and live smoke/health/log checks. Use for deployments, migrations, releases, or live checks (发布部署、数据库迁移、对外发版、环境密钥核对、线上冒烟). Local build/smoke belongs to cgf-coding-testing-and-review.
---

# 部署、迁移与运行验证

<!-- cgf-common:start -->
> **公共约定**（单 Skill 独立生效）：
> 1. **约束与模式**：先读 `AGENTS.md`（不另建 `CLAUDE.md`/`GEMINI.md`），区分事实/假设/待确认。默认**协作模式**（关键分叉用原生选择工具确认）；用户要求“全自动交付/不用问我直接做完”时为**托管模式**（不中途提问，按“顺应既有工程+最简稳健可逆”拍板并记入「自动决策与假设」）。
> 2. **分级与闭环**：S 单点直做（不建任务目录）；M 多文件/多切片/仓内接口 → `design` 出 `plan.md` → 闭环；L 为 0→1、需求模糊、对外或跨端契约、改造重构或架构分叉 → `requirements` → `design` → 闭环。闭环 = `implementation` ↔ `testing-and-review` → PASS 归档回写。超档即升级。
> 3. **产物位置**：M/L 或实际发布落盘到 `doc/changes/<yyyymmdd>-<feature>/`（同特性尚无 `plan.md`、未全完成或后续发布时复用；历史旧目录如 `doc/code_plan/` 原位保留不搬，新任务默认走 `doc/changes/`，除非 `AGENTS.md`/用户另行指定）；长期现状只在 `AGENTS.md`/`README.md`/`doc/architecture.md`/`doc/design/`/`contracts/`。文档禁含密钥。
> 4. **红线与工具**：生产发布、对外发版、远端/破坏性迁移、超出本次授权范围删改 `AGENTS.md` 既有硬约束，均须用户明确授权；同一阻塞问题经 **3 轮修复复验** 仍失败（或单任务总返修超 6 轮）即熔断停机并汇报。当前环境已有匹配的专项 Skill / MCP / 工具时优先调用（不擅自安装），冲突以本工作流边界、门禁与产物约定为准。
<!-- cgf-common:end -->

## 职责

仅负责**本机以外**的环境：远端/测试/生产部署、数据库迁移、对外发版与线上冒烟。沿用项目既有发布体系（`README.md`、CI/CD、发布脚本），只执行所需环节，不擅自更换发布体系。对已开发完成特性执行部署或迁移时，**直接复用该特性的原任务目录**（即使 `plan.md` 已全完成）先读 `database.md`、`design.md` 与 `plan.md` 中的迁移顺序与兼容要求，再写入 `release.md`。本地构建、打包与冒烟由 `cgf-coding-testing-and-review` 负责。

## 1. 硬规范

- **前置审阅与授权**：仅部署到用户明确指定并授权的环境。涉及生产发布、对外发版、远端或破坏性迁移等不可逆操作，执行前须列出 `目标环境`、`版本/制品`、`变更内容`、`预期影响`、`回滚或前向恢复方案`（有 `down` 脚本不等于可安全回滚，须结合数据兼容与备份评估），等用户明确同意。
- **提交与制品一致**：发布制品必须严格对应预期 Git commit；**若工作区仍有未提交改动（含归档回写改动），停止发布并提示用户提交/推送（或经明确授权后提交）**，严禁用未提交本地修改冒充已发布版本。外部工具状态须与真实命令输出、健康信号交叉核验。
- **密钥零泄露**：只核对配置/环境变量**名称**与就绪状态，严禁输出、复制或保存真实密钥、Token、密码与含凭据连接串；不擅自轮换生产密钥；缺凭据或权限时停下汇报。
- **故障止损与回流**：部署或冒烟异常立即停止放量并留日志证据，未获授权不做破坏性回滚。代码/配置缺陷交 `cgf-coding-implementation`，Schema/迁移方案缺陷交 `cgf-coding-design`，均须经 `cgf-coding-testing-and-review` 复验；**返修产生新 commit 后，涉及上述不可逆操作（生产发布、对外发版、远端或破坏性迁移）须重新列出 5 项清单并获取二次授权**。同一阻塞问题远端部署最多尝试 3 轮（独立于本地评审轮次计数），超限停机汇报。

## 2. 产出

- **记录**：只读检查直接对话汇报；实际执行迁移或发布时写入 `release.md`（多轮重试在同一文件追加），全程脱敏，只写适用项：`目标环境与版本`、`commit 与制品标识`、`配置与迁移结论`、`实跑命令与结果`、`冒烟/健康/日志证据`、`遗留风险`；单次交付汇报附**本次使用的 skills**。
- **收尾**：存在 `plan.md` 时补充发布结论；部署方式有长期变化时同步更新 `README.md`。
