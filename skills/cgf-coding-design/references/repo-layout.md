# 仓库布局规范

仅 0→1 规划源码目录或改造重组目录时读；既有成熟结构直接沿用，不为套模板搬迁。

## 1. 原则
- 源码与测试**遵当前语言/框架生态惯例**（如 CMake `include/`+`src/`+`tests/`、Python `src/<pkg>/`、Go `cmd/`+`internal/`）。
- 按职责与变化原因（业务域、基础设施边界）分目录；单文件可承载不建套娃目录，**禁把无关逻辑堆入 `utils/`/`common/`/`managers/` 杂物箱**。
- 目录随首份真实代码落地，不预建空目录。

## 2. 默认形态
- **单应用/单库**：根放 `README.md`、`AGENTS.md`、构建入口、`doc/` 及生态惯例源码/测试；按需加 `scripts/`、脱敏 `config/`；C/C++ 库按需加 `cmake/`、`examples/`。
- **多端/Monorepo**：

```text
<project-root>/
├── README.md / AGENTS.md / <workspace-config>
├── doc/                    # 根仓唯一文档目录（doc/changes/ 与长期文档）
├── contracts/              # （按需）跨端机器契约唯一真源
├── apps/<app>/             # 各端/服务（可按需放局部 AGENTS.md）
├── packages/<lib>/         # （按需）共享库、类型、生成客户端
└── infra/ scripts/ config/ # （按需）编排、辅助脚本、脱敏模板
```

## 3. 目录红线
| 目录 | 允许 | 严禁 |
| --- | --- | --- |
| 源码 / `apps/` / `packages/` | 产品与共享代码 | 构建产物、展示稿/原型、临时脚本、文档副本 |
| 锁定第三方依赖 | 按生态管理或锁定厂商库 | 擅自改造、格式化或搬迁（仅调构建接入） |
| `contracts/` | OpenAPI / Proto / Schema | 手写草稿、密钥 |
| 测试 / `examples/` | 自动化测试、夹具、最小示例 | 生产入口代码 |
| `scripts/` | 开发/构建/迁移/生成脚本 | 核心产品业务逻辑 |
| `config/` / `infra/` | 模板、编排、非敏感默认值 | 真实密钥、Token、密码 |
