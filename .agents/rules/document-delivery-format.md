# 文档交付格式铁律

## 核心原则

```
生成文档时：先生成 Word（.docx），需要时再生成其他格式。
面向用户默认只汇报 Word 路径。
```

Markdown 是仓库内**撰写与导出用的中间格式**，不是默认交付物。Excel、PDF 等仅在用户明确要求或场景必需（且用户已同意）时生成。

---

## 标准流程（所有文档类技能）

```
1. 按模板撰写内容（通常写入 .md 源文件）
2. 含流程图/架构图/时序图等：须 PNG 已渲染，并在 md 中用 ![图题](路径) 嵌入（见 document-diagram-embedding.md）
3. 审查 / 自检通过
4. 【必做】立即导出 Word（export-word.py）；含图时日志须 `Found N local image(s)` 且 **`Embedded N image(s) into docx`**（见 docx-embed-images.py）
5. 【必做】向用户汇报 .docx 完整路径
6. 【可选】用户要 xlsx / 仅 md / PDF 时再生成对应格式
```

**禁止：** 只写 md 不导出 Word 就向用户宣称「文档已完成」。  
**禁止：** 默认同时导出 md + xlsx + docx 并全部抛给用户（除非用户要求多格式）。  
**禁止：** 导出 Word 后删除 `.md` 源文件（下次修订会丢失）。  
**禁止：** 版本升级后仍把旧版 `.docx` 留给用户（用户会打开过期文件）；导出成功后删除上一版 Word。

---

## 格式分工

| 格式 | 何时生成 | 是否默认交付给用户 |
|------|----------|------------------|
| **Word（.docx）** | 每次文档完成时**立即** | ✅ 是 |
| Markdown（.md） | 撰写与 Word 导出源；**必须保留在仓库** | ❌ 否（用户索要再给） |
| Excel（.xlsx） | 用户要表格版 / 明确说「导出 Excel」 | ❌ 否 |
| PDF 等 | 用户明确要求 | ❌ 否 |

---

## 各技能默认 Word 模板

| 技能 | export-word 模板名 |
|------|-------------------|
| req-doc（PRD/SRS） | `req-doc` 或 `formal` |
| project-solution-design（顶层设计） | `formal` |
| feature-list（功能清单） | **例外：默认 xlsx**，不用 Word |
| feasibility-report | `feasibility-report` |
| pm-test-cases | `test-cases` |
| pm-operation-manual | `operation-manual` |
| brainstorming（设计方案） | `formal` |
| hld-design / lld-design | `formal` |

命令示例：

```bash
python3 .agents/skills/common/export-word.py <md路径> <模板名>
```

输出：与 md 同目录、同主文件名、扩展名为 `.docx`。

---

## 功能清单特殊说明（例外）

功能清单**只交付 `.xlsx`**，不保留同目录 `.md` / `.docx`。

- 用临时 md/JSON 组织数据后，调用 `styled-xlsx-export` 写出 xlsx。
- 导出成功后**删除**临时 md（若曾写入功能清单目录）。
- 面向用户只汇报 `.xlsx` 路径。
- Word / md 仅在用户**明确要求**时再生成。

---

## 面向用户的汇报话术

✅ 正确：

> 文档已生成：`docs/.../xxx.docx`

❌ 避免（除非用户要 md）：

> 已写入 `xxx.md`，如需 Word 请告知

---

## 与 AGENTS.md 的关系

本规则与 `AGENTS.md`「文档交付：默认只交付 Word」一致；所有 `.agents/skills/` 下文档类技能须引用本流程。
