# 文档插图铁律（流程图 / 架构图 / 时序图等）

## 核心原则

```
凡文档章节要求有「流程图 / 架构图 / 时序图 / ER 图 / 泳道图」等：
交付物中必须嵌入已渲染的图片（PNG/SVG），读者打开 Word/PDF 即可看到图。
禁止只写文件名、路径文字、占位符或「图待补」而不插图。
```

Markdown 源文件用 **标准图片语法** 引用本地 PNG；`export-word.py` 在 API 导出后**自动**调用 `docx-embed-images.py` 将 PNG 写入 `word/media/`（仅 API 导出时只会产生 FigureTable 图题占位框）。

技能内速查块：`.agents/skills/common/WORD-IMAGE-EMBED.md`

---

## 必须这样做

1. **生成图**：`diagram-generator` → XML 存 `docs/images/src/`，渲染 PNG 至 `docs/images/`（或项目约定目录）。
2. **验证图**：渲染后确认 PNG 存在且大小 **> 0**。
3. **写入文档**：在对应章节插入 Markdown 插图（路径相对 md 文件位置）：

```markdown
### 2.4 业务流程图

![合同审批主流程](../../images/flow-contract-approval.png)

**图例说明：** …
```

4. **导出 Word**：调用 `export-word.py`；日志须出现 `Found N local image(s)`，且随后 **`Embedded N image(s) into docx`**（脚本自动调用 `docx-embed-images.py`，因服务端导出仅生成占位框，不会自带位图）。
5. **验收 docx**：解压或打开 Word，须存在 `word/media/*.png`；若只有图题文字框而无位图 → 手动运行 `python3 .agents/skills/common/docx-embed-images.py <md> [<docx>]` 后重新交付。
6. **面向用户**：交付 Word 时默认不强调 md；用户打开 docx 应能看到与 md 一致的嵌入图。

---

## 禁止这样做

| 禁止 | 示例 |
|------|------|
| 只写文件名 | `business-flow.png` |
| 只写路径文字 | `见 docs/images/xxx.png` |
| 无 `![]()` 的占位 | `[插入流程图：login-flow.png]` |
| 未渲染就宣称完成 | 仅有 `.xml` 无 `.png` |
| 导出 Word 无嵌入图 | export 日志 0 images 却交付 docx |
| 用 Mermaid 代码块代替正式插图 | 需求/设计正式交付须 draw.io PNG（diagram-generator 规范） |

---

## 适用技能（须 Read 本规则）

| 技能 | 典型插图章节 |
|------|----------------|
| `brainstorming` | 实现原理图、业务流程图 |
| `req-doc` | 五章/2.4 业务流程图；3.5.x 操作流程图、时序图 |
| `project-solution-design` | 3.4 产品功能流程图 |
| `hld-design` | 总体架构、模块关系、概念 ER、部署图 |
| `lld-design` | 类图、时序图、物理 ER |
| `diagram-generator` | 生成后**必须**回写文档插图 |
| `architecture-diagram` | 产品架构 PNG 写入目标文档 |
| `feasibility-report` | 建设方案/流程类插图（若有） |
| `pm-operation-manual` | 操作步骤截图 `![](images/screenshots/…)` |
| `pm-test-cases` | 文档内示意图（若有） |
| `pm-product-pipeline` | 编排下游文档技能时须传递本规则 |

**凡调用 `export-word.py` / `.sh` / `.ps1` 且 md 含本地 PNG 的技能，均适用本规则。**

---

## Agent 写入约定

- **req-writer / design-writer**：收到 `DIAGRAM_PATHS` 时，每个路径必须写成 `![简短图题](路径)`，图题与章节含义一致；**不得**只把路径放进括号说明里。
- **[图表] 任务**：备注列记录路径；后续 [Agent]/主流程 **Edit md 插入 `![]()`** 后再进入下一任务或导出 Word。

---

## 自检清单（导出 Word 前）

- [ ] 每个「应有图」的小节下都有 `![...](...png)`  
- [ ] 相对路径从 md 文件位置可解析到真实 PNG  
- [ ] `export-word.py` 输出含 `Found N local image(s)` 与 `Embedded N image(s) into docx`  
- [ ] docx 内存在 `word/media/` 下 PNG（或 Word 中可见完整流程图，非仅图题边框）  
- [ ] 打开 `.docx` 目视确认图片可见（非红叉、非仅 alt 文字框）
