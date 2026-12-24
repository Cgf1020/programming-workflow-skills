# 文档布局与任务状态模板

只规定工作流文档位置；源码目录见 `cgf-coding-design` 仓库布局规范。用不到的目录与文件不建。

## 1. 优先级与旧项目兼容

1. 用户或 `AGENTS.md` 明确指定的文档路径；
2. 既有历史目录（`doc/specs/`、`doc/requirements/`、`doc/code_plan/`、`doc/deployment_and_ops/`、`docs/` 等）**原位保留不搬迁**；除非明确指定沿用，否则新任务与新长期文档均默认写 `doc/`；
3. 以下默认布局。

## 2. 两层模型：长期现状 vs 本次变更

```text
<project-root>/
├── AGENTS.md                        # 长期：工程硬约束、已落地目录（Monorepo 按需局部 AGENTS.md）
├── README.md                        # 长期：上手指南、已验证命令、文档链接
├── doc/
│   ├── architecture.md              # 长期（按需）：系统架构现状
│   ├── design/<domain>.md           # 长期（按需）：database / security / interaction / ui 等现状
│   └── changes/<yyyymmdd>-<kebab-case-feature>/ # 本次多阶段任务目录（保留作历史）
│       ├── status.md                # 【状态入口】性质 · 模式 · V1–V4 · 护栏 · 轮次 · 进度 · 决策
│       ├── context.md               # 定向摸底（context recon，按需）
│       ├── spec.md                  # 需求 / 改造兼容基线（按需 spec-srs.md / research.md）
│       ├── prototype.html           # 需求/交互可点击原型（按需）
│       ├── contracts/               # 跨端契约暂存（确认后迁根 contracts/ 并删副本）
│       ├── design.md                # 本次 HLD / LLD 及轻量领域章节
│       ├── interaction.md           # 独立交互设计（按需）
│       ├── ui.html / ui.md          # 独立 UI 视觉展示稿或基调说明（按需）
│       ├── database.md              # 库设计与迁移策略（建模/表变更时独立成文）
│       ├── security.md              # 复杂安全设计（按需）
│       ├── plan.md                  # 切片 + 状态（未开始/进行中/待验收/已完成/阻塞）+ 验收证据
│       ├── review.md                # 测试、评审与冒烟报告（多轮追加）
│       └── release.md               # 远端部署 / 迁移 / 发布记录
└── contracts/                       # 跨端机器契约 OpenAPI / Proto / Schema（按需）
```

## 3. `status.md` 轻量模板（多阶段任务唯一状态入口）

多阶段由首落盘阶段创建（S 级不建），新会话续做及 `step ↔ auto` 切换均先读 `status.md`。

```markdown
# 任务状态：<简短标题>

- **任务性质**：`<新功能 / 等价改造 / 内部接口调整 / 缺陷修复 / 补写测试等>`
- **运行模式**：`step` / `auto`（仅 `cgf-coding-workflow` 置 `auto`；独立阶段显式 `auto` 仍记 `step` 并注本阶段免问）
- **Verify 勾选**：`待定` 或 `V1` `V2` [`V3`] [`V4`]
- **核心护栏**：`<如 no_prod_code_edit / isolate_known_bugs / 锁定第三方禁改；无写“无”>`
- **闭环轮次**：已审 `Round 0` · 同阻塞 `0/3` · 累计返修 `0/6`（远端部署独立 `0/3`）
- **基线命令与起点**：`<构建与测试命令，或待摸底/待骨架落地>` · 起点 commit `<首改前 HEAD SHA；无 Git 或尚无 commit 写“无”>`
- **已有复现测试 / 未清改码**：`<中途升级接入时登记；无写“无”>`

## 阶段进度
| 阶段 | 状态（未开始/进行中/待验收/已完成/阻塞/跳过） | 关键产物 | 备注 |
| --- | --- | --- | --- |
| context (recon/init) | ... | `context.md` / `AGENTS.md` | `init+recon` 并用分两行：`context (init)` / `context (recon)` |
| specify | ... | `spec.md` | |
| design | ... | `design.md` / `plan.md` | `plan.md` 切片枚举：未开始/进行中/待验收/已完成/阻塞 |
| implement | ... | 代码 + `plan.md` | |
| verify | ... | `review.md` | |
| context (sync) | ... | `AGENTS.md` / `README.md` | |
| release（可选） | ... | `release.md` | |

## 自动决策与假设
- （`auto` 拍板或 L1–L3 降级决策；无写“无”）

## 既有缺陷 / 剩余风险
- （隔离的真 Bug、环境受限未测项等；无写“无”）

## 使用的 Skills / 外部与原生工具
- （执行过程中逐项登记）
```

## 4. 目录复用与红线

- **目录命名与复用**：`<yyyymmdd>-<kebab-case-feature>`；续做先在 `doc/changes/` 查找同特性未完目录（含 `status.md` 或既有 `context.md`/`spec.md`/`design.md`/`plan.md`）复用；已完特性远端发布直接复用原目录写 `release.md`。
- **多端单一事实源**：仅在仓库根（或父工作区根）留一份 `doc/` 与 `contracts/`，端差异用 `[Server]`/`[Web]`/`[Mobile]` 标注；多仓时在主仓/独立 docs 仓维护唯一真源并在各仓 `AGENTS.md` 指明。
- **禁放错**：`AGENTS.md` 禁放任务需求、接口映射、未落地蓝图、删改清单与个人对话偏好；`doc/` 禁含密钥，源码禁放展示稿/原型/构建产物。
