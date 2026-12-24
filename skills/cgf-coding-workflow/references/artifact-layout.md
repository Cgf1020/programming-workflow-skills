# 文档布局与任务状态模板

只规定工作流文档放哪里；源码目录组织见 `cgf-coding-design` 的仓库布局规范。用不到的目录与文件不建。

## 1. 优先级与旧项目兼容

1. 用户明确指定的位置或 `AGENTS.md` 明确指定的文档路径；
2. 既有项目的历史目录（如旧版 `doc/specs/`、`doc/requirements/`、`doc/code_plan/`、`doc/deployment_and_ops/`、`docs/`）**原地保留不搬迁**；除非 `AGENTS.md` 或用户指定继续写入旧目录，否则新任务与新长期文档均默认写入下方 `doc/`（含 `doc/changes/<yyyymmdd>-<kebab-case-feature>/`）；
3. 以下默认布局。

## 2. 两层模型：长期现状 vs 本次变更

```text
<project-root>/
├── AGENTS.md                        # 长期：工程硬约束、已落地目录现状（Monorepo 可按需在 apps/<app>/ 放局部 AGENTS.md）
├── README.md                        # 长期：上手指南、已验证构建/运行命令、关键文档链接
├── doc/
│   ├── architecture.md              # 长期（按需）：当前系统架构现状
│   ├── design/<domain>.md           # 长期（按需）：database.md / security.md / interaction.md / ui.md 等现状
│   └── changes/<yyyymmdd>-<kebab-case-feature>/ # 本次变更：一个多阶段任务一个目录（保留作历史）
│       ├── status.md                # 【状态入口】任务性质 · 模式 · 护栏 · Verify 勾选 · 阶段进度 · 决策 · 轮次
│       ├── context.md               # 定向摸底结论（context recon，按需）
│       ├── spec.md                  # 需求 / 改造兼容基线与验收（requirements-analysis）
│       ├── spec-srs.md              # 严格合同/合规验收基线（按需）
│       ├── prototype.html           # 可点击交互原型（需求/交互阶段演进复用，按需）
│       ├── research.md              # 篇幅较大的调研（按需）
│       ├── contracts/               # 跨端契约确认前暂存（确认后迁至根 contracts/ 并删副本）
│       ├── design.md                # 本次 HLD / LLD 及轻量领域章节（design）
│       ├── interaction.md           # 篇幅较大时独立交互设计（按需）
│       ├── ui.html / ui.md          # UI 视觉展示稿或基调说明（与交互独立，按需）
│       ├── database.md              # 数据库设计与迁移策略（涉及建模/表变更时独立成文）
│       ├── security.md              # 复杂安全设计（按需）
│       ├── plan.md                  # 切片 + 状态 + 验收证据（design/implementation）
│       ├── review.md                # 测试、评审与交付级冒烟报告（testing-and-review，多轮追加）
│       └── release.md               # 远端部署 / 迁移 / 发布记录（deployment-and-ops）
└── contracts/                       # 跨端机器契约 OpenAPI / Proto / Schema（多端单一事实源，按需）
```

## 3. `status.md` 轻量模板（多阶段任务唯一状态入口）

多阶段任务由首个落盘阶段创建（S 级单点改动或单模块纯补测不建目录），后续阶段与新会话续做先读 `status.md` 承接上下文；支持随时在 `step` 与 `auto` 间切换。

```markdown
# 任务状态：<简短标题>

- **任务性质**：`<简述，如：新功能 / 等价改造 / 内部接口调整 / 缺陷修复 / 补写测试等>`
- **运行模式**：`step`（逐阶段必停） / `auto`（全自动交付）
- **Verify 勾选**：`V1` `V2` [`V3`] [`V4`]
- **核心护栏**：`<按任务实际约束填写，如禁改产品代码、锁定第三方目录、需行为等价基线等；无则写“无”>`
- **闭环轮次**：已审 `Round 0` · 同阻塞 `0/3` · 累计返修 `0/6`（远端部署独立 `0/3`）
- **基线命令与起点**：`<构建与测试命令，或待摸底/待骨架落地>` · 起点 commit `<任务首改前 HEAD SHA，无 Git 写“无”>`
- **已有复现测试**：`<中途升级接入时登记；无则写“无”>`

## 阶段进度
| 阶段 | 状态（未开始/进行中/待验收/已完成/阻塞/跳过） | 关键产物 | 备注 |
| --- | --- | --- | --- |
| context (recon/init) | ... | `context.md` / `AGENTS.md` | `init+recon` 并用时分列两行 |
| specify | ... | `spec.md` | |
| design | ... | `design.md` / `plan.md` | |
| implement | ... | 代码 + `plan.md` | |
| verify | ... | `review.md` | |
| context (sync) | ... | `AGENTS.md` / `README.md` | |
| release（可选） | ... | `release.md` | |

## 自动决策与假设
- （`auto` 模式拍板项或 L1–L3 降级决策；无则写“无”）

## 既有缺陷 / 剩余风险
- （补测隔离的真 Bug、环境受限未测项等；无则写“无”）

## 使用的 Skills / 外部工具
- （执行过程中逐项登记）
```

## 4. 目录复用与红线

- **任务目录命名与复用**：`<yyyymmdd>-<kebab-case-feature>` 由首个落盘阶段创建；后续阶段或新会话续做先在 `doc/changes/` 中查找**同一特性且未全完成**（`status.md`、历史 `plan.md`，或仅有 `spec.md`/`context.md`）的目录复用；对已开发完成特性执行远端部署/迁移时，直接复用原任务目录写入 `release.md`。
- **多端单一事实源**：单应用或多端（后端 / Web / App / 桌面端）都只在仓库根（或父工作区根）保留一份 `doc/` 与 `contracts/`，不在各端复制；端差异用分端章节或 `[Server]` / `[Web]` / `[Mobile]` 标签表达。多仓库时在主仓或独立 docs 仓维护唯一真源，并在各仓 `AGENTS.md` 标明位置。
- **严禁放错**：`doc/` 禁含真实密钥、Token、密码或未脱敏生产配置；`AGENTS.md` 禁放任务需求、接口映射、未落地目录蓝图、删改清单与个人对话偏好；产品源码目录禁放展示稿、原型与构建产物。
