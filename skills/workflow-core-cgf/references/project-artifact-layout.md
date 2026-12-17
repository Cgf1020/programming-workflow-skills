# 目录文件布局

本指南规定工作流产物位置、多端唯一真源规则，以及无既有约定时的仓库目录默认划分。按需使用，不创建用不到的空目录。

## 1. 优先级

1. **项目既有约定优先**：先遵循 `AGENTS.md`、`README.md`、`CONTRIBUTING.md`、构建配置及现有 `docs/` 与源码结构，不为符合模板搬动成熟项目。
2. **用户指定优先**：用户明确指定位置或格式时遵循用户指定。
3. **默认布局兜底**：仅当项目没有适用约定时，采用以下默认布局。

## 2. 产物目录与单一事实源

文件名使用简短 `kebab-case` 特性名（已有命名规范从其规定）。**文档默认使用 `.md`**，仅可点击交互原型或纯视觉展示稿可使用独立 `.html`。

- **多端单一事实源**：无论单应用还是多端项目（后端 / Web / App / 桌面端），`doc/`、`contracts/` 与 `.pro_workflow/` **只在仓库根（或父工作区根）保留一份**，严禁在各端目录下复制多份需求或设计文档；端差异在同一文档内以端差异矩阵、分端章节或 `[Server]` / `[Web]` / `[Mobile]` 标签验收条目表达。

| 产物类型 | 默认路径 | 格式与拆分约定 | 生命周期 |
| --- | --- | --- | --- |
| 轻量规格 / MRD / PRD / SRS | 轻量规格 `doc/specs/<feature>.md`；PRD/MRD `doc/requirements/<feature>.md`；SRS `doc/requirements/<feature>-srs.md` | 需求文件（规格/PRD）与 SRS 同时交付时必须分别成文，不互相合并 | 持久 |
| HTML 交互原型 | `doc/requirements/prototypes/<feature>.html`（多端按需拆 `<feature>-web.html` 等） | 独立 `.html`，由同一需求文档链接关联，不嵌入需求正文 | 持久 |
| 市场/竞品调研报告 | 默认写入需求文档“调研结论”章节；篇幅较大时 `doc/requirements/research/<feature>.md` | `.md`，附来源链接与访问日期、区分事实与推断，由需求文档链接 | 持久 |
| 领域设计（架构/交互/UI/数据库/安全） | `doc/design/` | 默认 `.md`。页面需求中**交互文档**与 **UI 展示文档**（可为嵌入截图/设计稿的 `.md` 或独立 `.html`）必须分别成文；涉及数据库时**数据库设计文档**必须单独成文 | 持久 |
| 跨端接口契约（多端按需） | `contracts/`（如 `openapi/`、`proto/`） | OpenAPI / Protobuf / JSON Schema 等机器契约，后端与客户端共同对齐此处 | 持久 |
| 代码详细设计 | `doc/design/<feature>-code-design.md` | 按需生成 `.md`，非每次代码任务的必交付物 | 持久 |
| 代码实现方案与任务清单 | `doc/code_plan/<feature>.md`（版本加 `<version>/`；大型多端特性可建 `doc/code_plan/<feature>/` 分端清单） | `.md`，记录任务切片、跨端依赖、状态与验收证据，实施中持续更新并保留 | 持久 |
| 测试与代码审查报告 | `.pro_workflow/testing_and_review/<feature>.md`（版本加 `<version>/`） | `.md`，外部审查结果归一到此；首次写入前确认 `.gitignore` 已忽略 `.pro_workflow/` | 临时（闭环后清理） |
| 构建、部署与运行记录 | `doc/deployment_and_ops/<feature>.md`（版本加 `<version>/`） | `.md`，按需留档，严禁包含密钥 | 持久 |

## 3. 仓库默认组织形态

各程序或子包的源码与测试目录**直接遵守当前语言/框架生态惯例**，不强行套用固定命名（无强约定的模块化代码建议按 `<domain>/` 与 `<adapter>/` 隔离）。

- **单应用 / 单库**：根目录放置 `README.md`、`AGENTS.md`、构建入口、`doc/`、`.pro_workflow/`，以及对应语言生态的源码、测试、按需 `scripts/` 与脱敏 `config/`。
- **多端 / 全栈 Monorepo（多程序默认推荐）**：

```text
<project-root>/
├── README.md / AGENTS.md / <workspace-config>
├── doc/                      # 全局唯一需求、设计、计划与运维文档
├── .pro_workflow/            # 全局唯一临时测试与审查报告（.gitignore）
├── contracts/                # （按需）跨端接口契约单一事实源
├── apps/<app>/               # 各独立端或服务（如 server/、web/、mobile/），内部按各语言原生习惯组织，可按需放局部 AGENTS.md
├── packages/<lib>/           # （按需）多端共享库、共享类型或生成客户端
└── infra/ scripts/ config/   # （按需）部署编排、辅助脚本、脱敏配置模板
```

- **多仓库（Multi-repo）兜底**：确须分拆多个 Git 仓时，本地以同一个父工作区目录挂载所有关联仓，在工作区根（或指定唯一主仓/独立 docs 仓）维护唯一 `doc/` 与 `contracts/`，并在各仓 `AGENTS.md` 指明真源位置。

## 4. 目录红线

| 目录 | 放什么 | 严禁放什么 |
| --- | --- | --- |
| 产品源码 / `apps/` / `packages/` | 产品源码、多端共享代码 | 构建产物、临时调试脚本、重复的 `doc/requirements/` |
| `contracts/` | 跨端接口机器契约（OpenAPI / Proto / Schema） | 手写临时草稿、硬编码密钥 |
| 测试目录 | 自动化测试代码与夹具 | 生产入口代码 |
| `scripts/` | 开发/构建/迁移/代码生成脚本 | 核心产品业务逻辑 |
| `config/` / `infra/` | 运行时配置模板、部署编排与非敏感默认值 | 真实密钥、Token、密码 |
| `doc/` | 全局唯一持久需求、设计、计划与运维记录 | 密钥、未脱敏生产配置、临时审查草稿 |
| `.pro_workflow/` | 临时测试与审查工作报告 | 持久需求与设计基线 |
| `third_party/` | 必须随包分发的外部依赖 | 可由包管理器正常获取的重复副本 |
