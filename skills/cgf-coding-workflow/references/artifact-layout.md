# 文档布局

只规定工作流文档放哪里；源码目录组织见 `cgf-coding-design` 的仓库布局规范。用不到的目录不建。

## 1. 优先级与旧项目兼容

1. 用户明确指定的位置或 `AGENTS.md` 明确指定的文档路径；
2. 既有项目的历史目录（如旧版 `doc/specs/`、`doc/requirements/`、`doc/code_plan/`、`doc/deployment_and_ops/`、`docs/`）**原地保留不搬迁**；除非 `AGENTS.md` 或用户指定继续写入旧目录，否则新任务统一写入下方 `doc/changes/<yyyymmdd>-<feature>/`；
3. 以下默认布局。

## 2. 两层模型：长期现状 vs 本次变更

```text
<project-root>/
├── AGENTS.md                        # 长期：工程硬约束、已落地目录现状（Monorepo 可按需在 apps/<app>/ 放局部 AGENTS.md）
├── README.md                        # 长期：上手指南、已验证构建/运行命令、关键文档链接
├── doc/
│   ├── architecture.md              # 长期（按需）：当前系统架构现状
│   ├── design/<domain>.md           # 长期（按需）：database.md / security.md / ui.md 等现状
│   └── changes/<yyyymmdd>-<feature>/ # 本次变更：一个任务一个目录（保留作历史）
│       ├── spec.md                  # 需求与验收（requirements-analysis）
│       ├── spec-srs.md              # 严格合同/合规验收基线（按需）
│       ├── prototype.html           # 可点击交互原型（需求/交互阶段演进复用，按需）
│       ├── research.md              # 篇幅较大的调研（按需）
│       ├── design.md                # 本次 HLD / LLD 及轻量领域章节（design）
│       ├── interaction.md           # 篇幅较大时独立交互设计（按需）
│       ├── ui.html / ui.md          # UI 视觉展示稿或基调说明（与交互独立，按需）
│       ├── database.md              # 数据库设计与迁移策略（涉及建模/表变更时独立成文）
│       ├── security.md              # 复杂安全设计（按需）
│       ├── plan.md                  # 切片 + 状态 + 验收证据 + 自动决策与假设（续做入口）
│       ├── review.md                # 测试、评审与交付级冒烟报告（完整闭环或要求留档时）
│       └── release.md               # 远端部署 / 迁移 / 发布记录（实际执行时）
└── contracts/                       # 跨端机器契约 OpenAPI / Proto / Schema（多端单一事实源，按需）
```

- **任务目录命名与复用**：`<yyyymmdd>-<kebab-case-feature>` 由首个落盘阶段创建；后续阶段或新会话续做先在 `doc/changes/` 中查找**同一特性且尚无 `plan.md` 或 `plan.md` 未全完成**的目录复用；对已开发完成特性执行远端部署/迁移时，直接复用原任务目录写入 `release.md`。
- **多端单一事实源**：单应用或多端（后端 / Web / App / 桌面端）都只在仓库根（或父工作区根）保留一份 `doc/` 与 `contracts/`，不在各端复制；端差异用分端章节或 `[Server]` / `[Web]` / `[Mobile]` 标签表达。多仓库时在主仓或独立 docs 仓维护唯一真源，并在各仓 `AGENTS.md` 标明位置。
- **严禁放错**：`doc/` 禁含真实密钥、Token、密码或未脱敏生产配置；`AGENTS.md` 禁放任务需求、接口映射、未落地目录蓝图、删改清单与个人对话偏好；产品源码目录禁放展示稿、原型与构建产物。
