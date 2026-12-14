---
name: testing-and-review-cgf
description: Act as the independent testing and code review quality gate for code changes. Use when running independent acceptance/regression tests, reviewing diffs/PRs, verifying acceptance criteria, or driving the fix-and-reverify closed loop until PASS (独立测试、代码评审、Code Review、质量验收、回归验证).
---

# 测试与代码评审（质量闸门）

先加载并遵循 `workflow-core-cgf`（不支持嵌套激活时读取 [全局工作流](../workflow-core-cgf/SKILL.md)）。

## 职责与执行方式

- **职责边界**：编码质量闭环的独立质量闸门——站在验收与挑错视角完成独立测试与代码评审，给出 `PASS / FAIL` 闸门判定；**默认不修改产品代码**，不负责部署后线上冒烟。
- **执行方式（全局 §5）**：
  - **优先调专项能力，无则模型自由发挥**：环境中有代码审查、安全审计、浏览器自动化/E2E（前端页面改动优先实测真实界面）、测试分析或性能检查类 Skill / 工具 / 子代理时优先调用；没有则由模型自主完成测试与深度 Diff 评审。
  - **独立视角硬要求**：支持子代理时优先派生独立子代理（仅传入变更范围、验收依据与约束，不传前序编码推理）；同会话执行时必须重新读取真实 `git diff`、相关源码与命令输出，绝不凭对话记忆下结论。

## 1. 大方向与明确规范

- **大方向**：以需求/设计基线、`doc/code_plan/` 验收点及项目规范（C/C++ 项目含 [C/C++ 项目约定](../implementation-cgf/references/cpp-conventions.md)）为标尺，验证构建与测试真实通过，并围绕本次变更及受影响调用链排查正确性、稳定性、一致性、安全性与契约遗漏。
- **明确规范**：
  - **真实执行证据**：上游跳过自测时统一跑构建、lint/typecheck 与完整或受影响测试套件；记录真实命令与通过/失败/跳过数，未运行或受环境限制无法运行的必须如实标注，严禁虚构通过；C/C++ 涉及指针、缓冲区、生命周期或并发的改动，环境支持时加跑 ASan/UBSan（并发加 TSan）。
  - **有据降噪评审**：只报告**有具体触发场景和源码/测试证据**的问题（外部审查工具输出须回源码核实去重、剔除误报）；不把未触及的历史旧账算作本次阻断缺陷，不提纯个人风格偏好。
  - **严重度与闸门流转**：
    - 四级严重度：`Blocker`（崩溃/数据损坏/高危安全漏洞/核心验收失败/构建测试不过）、`Major`（明显功能或高概率边界缺陷/资源泄漏/严重性能退化/破公共契约/缺关键测试）、`Minor`（局部维护性或次要边界改进）、`Suggestion`（可选优化）。C/C++ 并发/锁/生命周期/资源/异常越界与热路径日志泛滥判 `Blocker`/`Major`，新增或修改的公开接口缺线程安全 `@note` 判 `Major`，次要注释格式瑕疵判 `Minor`。
    - **PASS**（零 `Blocker`、零 `Major` 且必需验收测试通过）：更新 `doc/code_plan/` 最终证据，清理 `.pro_workflow/testing_and_review/` 本次临时报告（用户要求留档除外），按全局规则更新 `README.md`。若仅运行编码闭环则到此结束；**全自动托管模式（或端到端交付）自动转入 `deployment-and-ops-cgf`** 执行外环构建打包与运行态冒烟验证。
    - **FAIL**：按全局 §3 路由返修（局部缺陷 → `implementation-cgf`；模块/契约/状态设计缺陷 → `code-design-cgf`；需求或领域设计问题 → 上游对应阶段），修复后回本 Skill 复验直至 `PASS`；**同一阻塞问题连续返修 3 轮仍 `FAIL` 时立即触发熔断**，停止循环并汇报阻塞根因、已尝试方案与当前状态。

## 2. 要什么 & 怎么写

- **单条问题必填项**：每条发现写明 `严重度`、`文件:行号`、`触发场景与影响`、`源码/测试证据`、`建议修复方向`；无阻断缺陷时明确写“未发现阻断问题”及本次验证范围限制。
- **报告载体与路径**：
  - 轻量检查直接在对话给出结论与证据；
  - 完整闭环返修、外部工具产生报告或用户要求留档时，按 [目录文件布局](../workflow-core-cgf/references/project-artifact-layout.md) 写入临时报告 `.pro_workflow/testing_and_review/<feature>.md`，只写适用章节：`变更范围与验收依据`、`测试命令与结果`、`审查发现`、`剩余风险`、`闸门结论（PASS / FAIL）`。
