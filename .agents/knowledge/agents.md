---
updated: 2026-06-08
version: 1.1
scope: global
description: Agent 协作架构说明，各技能内部子 Agent 的角色与调度关系
---
# Agent 协作架构

各技能内部通过子 Agent 协作完成复杂任务，主流程不干预内部调度。

## req-doc 技能

默认产出 **产品需求文档（PRD）**；用户明确要求时产出 SRS。

```
req-analyzer    → 从设计文档/代码提取功能摘要（传入 DOC_TYPE）
req-writer      → prd：2.3.x 规则说明结构；srs：3.5.x section-format
req-reviewer    → 按 DOC_TYPE 审查（语言/结构/四类信息或五维度）
template-analyzer → 从 Word 提炼可复用模板
```

## feasibility-report 技能

```
feasibility-analyzer  → 分析项目文档，输出结构化摘要
feasibility-writer    → 撰写可研报告章节
feasibility-reviewer  → 审查报告质量
```

## page-generator 技能

```
page-spec-loader  → 检测技术栈，加载组件库规范
page-reviewer     → 四维度验收（需求完整性/规范遵守/代码质量/交互完整性）
code-reviewer     → 代码质量与安全审查（与 page-reviewer 并行）
```

## annotation 技能

```
annotation-prd-analyzer       → 读取需求文档，生成标注清单
annotation-code-locator       → 读取页面代码，定位 DOM 节点，输出注入清单
```

## 子 Agent 定义文件位置

`.agents/agents/` 目录下，每个 Agent 一个 `.md` 文件，包含角色定义、工具权限、输出格式。
