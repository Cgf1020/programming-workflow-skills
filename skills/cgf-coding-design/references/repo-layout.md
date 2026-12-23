# 仓库布局规范

只在 0→1 规划源码目录或改造任务重组目录时读取；项目已有成熟结构时沿用，不为套模板搬迁。

## 1. 原则

- 源码与测试**遵守当前语言/框架生态惯例**（如 CMake `include/` + `src/` + `tests/`、Python `src/<pkg>/`、Go `cmd/` + `internal/`）；
- 按架构职责与变化原因（业务域及通信/存储/硬件适配等基础设施边界）划分目录；多文件协作或有明确扩展点时独立成目录，单文件可承载的小模块不建套娃目录；**禁止将无关逻辑堆入 `utils/`、`common/`、`managers/` 杂物箱**；
- 目录随首份真实代码落地，不预建空目录。

## 2. 默认形态

- **单应用 / 单库**：根目录放 `README.md`、`AGENTS.md`、构建入口、`doc/`，以及按生态惯例组织的源码、测试；按需加 `scripts/`、脱敏 `config/`；C/C++ 库按需加 `cmake/`（toolchain/包配置）、`examples/`（最小消费者示例）与锁定的 `third_party/`。
- **多端 / 全栈 Monorepo**：

```text
<project-root>/
├── README.md / AGENTS.md / <workspace-config>
├── doc/                    # 根仓唯一文档目录（含 doc/changes/ 与长期文档）
├── contracts/              # （按需）跨端机器契约唯一事实源
├── apps/<app>/             # 各端或服务，按各语言习惯组织（可按需放局部 AGENTS.md，就近生效）
├── packages/<lib>/         # （按需）共享库、共享类型、生成客户端
└── infra/ scripts/ config/ # （按需）部署编排、辅助脚本、脱敏配置模板
```

## 3. 目录红线

| 目录 | 放什么 | 严禁 |
| --- | --- | --- |
| 源码 / `apps/` / `packages/` | 产品代码、共享代码 | 构建产物、展示稿/原型、临时脚本、文档副本 |
| `third_party/`（锁定时） | 锁定第三方源码或预编译库 | 擅自改造、格式化或搬迁（仅调构建接入） |
| `contracts/` | OpenAPI / Proto / Schema 机器契约 | 手写草稿、密钥 |
| 测试目录 / `examples/` | 自动化测试、夹具、最小集成示例 | 生产入口代码 |
| `scripts/` | 开发/构建/迁移/生成脚本 | 核心产品业务逻辑 |
| `config/` / `infra/` | 配置模板、部署编排、非敏感默认值 | 真实密钥、Token、密码 |
