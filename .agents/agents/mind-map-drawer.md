---
name: mind-map-drawer
description: >
  【已弃用】原 draw.io 脑图绘制子 Agent。默认交付已改为 .xmind，
  请使用 export-outline-to-xmind.py。仅在用户明确要求 PNG/draw.io 时可选启用。
tools:
  - Read
  - Glob
  - Grep
---

# Mind Map Drawer（可选 / 遗留）

默认流程不再调用本 Agent。主流程：

```
outline.md → export-outline-to-xmind.py → .xmind
```

仅当用户明确要求 draw.io 源文件或 PNG 预览时，才读取 [drawio-layout.md](../skills/mind-map/references/drawio-layout.md) 生成 XML，并用 `diagram-generator` 渲染。
