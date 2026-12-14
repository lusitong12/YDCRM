# 产品原型

与 CRM **运行页面一致**的原型，由脚本从 Mock 系统自动生成。

## 交付文件

| 文件 | 打开方式 | 图层 |
|------|----------|------|
| `2026-09-15-源达CRM-V1.2.3.2-作业模块-可编辑.sketch` | **Sketch**（Mac） | **可编辑矢量**（logo/头像为位图） |
| `2026-09-15-源达CRM-V1.2.3.2-作业模块.sketch` | Sketch | 整页位图 Artboard（备用） |
| `2026-09-15-…-作业模块-系统截图原型/index.html` | 浏览器 | 截图预览（备用） |

推荐设计协作使用 **可编辑版** `.sketch`。

## 重新生成

```bash
npm run dev                      # 终端 1
npm run prototype:sketch-editable # 可编辑 Sketch（html2sketch）
```

位图备用流程：

```bash
npm run prototype:capture        # 截取 CRM 页面
npm run prototype:sketch         # PNG → 位图 .sketch
```
