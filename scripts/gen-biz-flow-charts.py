#!/usr/bin/env python3
"""Generate CRM business operation-flow draw.io XML (vertical steps, biz-facing)."""

from __future__ import annotations

import html
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "docs" / "images" / "src"

CHARTS: list[dict] = [
    {
        "key": "auto-todo-handle-biz",
        "title": "自动生成待办与销售处理待办",
        "steps": [
            ("① 引擎配置-行为库", "新建人工行为并启用（含电话完成条件）"),
            ("② 引擎配置-事件配置", "新建事件并启用"),
            ("③ 引擎管理-SOP引擎", "新建 SOP 并启用"),
            ("④ SOP环节设置", "编排环节节点，在环节中配置触发/执行时间"),
            ("⑤ 系统自动", "按环节时间与条件自动生成待办（无需手工点生成）"),
            ("⑥ 销售拨打电话", "在待办任务/客户详情中外呼，完成待办需销售打电话"),
            ("⑦ 系统判定完成", "电话满足完成条件后，待办自动视为完成"),
        ],
        "notes": [
            (250, "配置未启用不会生成待办"),
            (760, "处理待办=打电话；电话达标即完成，无需手工点完成"),
        ],
    },
    {
        # 分支图：手写 XML docs/images/src/intent-layer-wecom-sync-biz.xml（SOP→阶段→意向分层→双线）
        "key": "intent-layer-wecom-sync-biz",
        "title": "意向分层标签同步与展示",
        "custom_xml": True,
        "steps": [],
        "notes": [],
    },
    {
        # 三线分支图：手写 XML docs/images/src/wecom-qrcode-push-biz.xml
        "key": "wecom-qrcode-push-biz",
        "title": "自动给客户发送员工企微二维码",
        "custom_xml": True,
        "steps": [],
        "notes": [],
    },
    {
        # 双线分支图：手写 XML docs/images/src/layer-user-behavior-stats-biz.xml
        "key": "layer-user-behavior-stats-biz",
        "title": "不同分层用户统计及用户行为",
        "custom_xml": True,
        "steps": [],
        "notes": [],
    },
    {
        # 三线分支图：手写 XML docs/images/src/kexiang-alert-handle-biz.xml
        "key": "kexiang-alert-handle-biz",
        "title": "客响超时提醒与处理",
        "custom_xml": True,
        "steps": [],
        "notes": [],
    },
    {
        "key": "order-account-follow-biz",
        "title": "订单成交后开户跟进",
        "steps": [
            ("① 订单成交且开单前未开户", "仅「开单前未开户」的客户进入开户池，用于开户跟进"),
            ("② 新工作台-销售工作台-我的开户池", "展示历史需开户数据：待开户 + 开单前未开户但现已开户"),
            ("③ 筛选与开户跟进", "按阶段/原因等筛选，对待开户客户继续跟进"),
            ("④ 开户客户详情", "记录开户阶段、PTrade、说明"),
            ("⑤ 状态更新", "跟进至已开户后仍保留在池中（历史数据可见）"),
        ],
        "notes": [
            (200, "入池条件：开单前未开户"),
            (350, "我的开户池含待开户与已开户历史，不只看待开户"),
        ],
    },
    {
        "key": "daily-customer-follow-biz",
        "title": "每日客户跟进情况",
        "steps": [
            ("① 业务统计-客户跟进数据统计", "进入跟进统计页"),
            ("② 选择日期与组织范围", "按天/部门/员工筛选"),
            ("③ 查看跟进覆盖与完成", "核对应跟进、已跟进、未跟进"),
            ("④ 下钻明细（如有）", "定位未跟进客户并回到工作台处理"),
            ("⑤ 导出/汇报（可选）", "导出当日跟进结果用于复盘"),
        ],
        "notes": [
            (220, "建议每日固定时段查看"),
        ],
    },
    {
        "key": "concept-sales-data-biz",
        "title": "理念期销售数据",
        "steps": [
            ("① 业务统计-理念工作执行数据统计", "进入理念期统计"),
            ("② 筛选期次/部门/员工", "锁定要看的理念期范围"),
            ("③ 查看执行指标", "核对接量、跟进、转化等理念期指标"),
            ("④ 异常项跟进", "对落后指标回到销售工作台处理"),
            ("⑤ 导出复盘（可选）", "导出理念期数据做阶段复盘"),
        ],
        "notes": [],
    },
    {
        "key": "sell-sales-data-biz",
        "title": "售卖期销售数据",
        "steps": [
            ("① 业务统计-售卖工作执行数据统计", "进入售卖期统计"),
            ("② 筛选期次/部门/员工", "锁定售卖期范围"),
            ("③ 查看售卖执行与成交", "核对跟进、约课、成交等指标"),
            ("④ 异常项跟进", "对落后指标回到销售工作台处理"),
            ("⑤ 导出复盘（可选）", "导出售卖期数据做阶段复盘"),
        ],
        "notes": [],
    },
    {
        "key": "urge-customer-view-biz",
        "title": "催到课客户查看",
        "steps": [
            ("① 业务统计-催到课客户明细", "进入客户维度催到课列表"),
            ("② 按期次/课次/状态筛选", "定位需催课客户"),
            ("③ 查看客户催课与到课结果", "核对是否已催、是否到课"),
            ("④ 回到工作台继续催课", "对未到课客户继续跟进"),
        ],
        "notes": [
            (280, "本页按客户查看，不按课次汇总"),
        ],
    },
    {
        "key": "urge-session-view-biz",
        "title": "催到课销售/课次维度查看",
        "steps": [
            ("① 业务统计-催到课课次明细", "进入销售/课次维度统计"),
            ("② 选择销售或课次视角", "按需要切换汇总维度"),
            ("③ 查看催课执行率与到课率", "对比各销售/各课次表现"),
            ("④ 定位薄弱课次或销售", "回到催到课客户明细继续跟进"),
        ],
        "notes": [
            (280, "先看汇总，再下钻到客户"),
        ],
    },
    {
        "key": "upgrade-wechat-stats-biz",
        "title": "升级再分配加微统计",
        "steps": [
            ("① 电销资源管理-升级资源再分配规则", "确认再分配规则已启用（管理员）"),
            ("② 业务统计-升级再分配加微数据统计", "进入加微统计页"),
            ("③ 筛选时间/期次/部门", "锁定统计范围"),
            ("④ 查看分配量与加微达成", "核对再分配后加微结果"),
            ("⑤ 异常回查", "对未加微客户回到客户池继续跟进"),
        ],
        "notes": [
            (200, "规则变更会影响后续分配口径"),
        ],
    },
]


def esc(text: str) -> str:
    return html.escape(text, quote=False).replace("\n", "&#xa;")


def build_xml(chart: dict) -> str:
    steps: list[tuple[str, str]] = chart["steps"]
    notes: list[tuple[int, str]] = chart["notes"]
    title = chart["title"]
    key = chart["key"]

    top = 30
    start_y = 85
    step_h = 78
    gap = 40
    step_w = 400
    step_x = 160
    first_step_y = 165

    n = len(steps)
    end_y = first_step_y + n * (step_h + gap) + 20
    page_h = end_y + 120
    page_w = 720

    cells: list[str] = []
    cells.append('        <mxCell id="0"/>')
    cells.append('        <mxCell id="1" parent="0"/>')
    cells.append(
        f'        <mxCell id="spacer" value="" style="fillColor=none;strokeColor=none;opacity=0;" '
        f'vertex="1" parent="1"><mxGeometry x="0" y="0" width="{page_w}" height="{page_h - 40}" as="geometry"/></mxCell>'
    )
    cells.append(
        f'        <mxCell id="title" value="&lt;b&gt;{esc(title)}（步骤①-{chr(9311 + n)}）&lt;/b&gt;" '
        f'style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontSize=16;fontColor=#333333;" '
        f'vertex="1" parent="1"><mxGeometry x="60" y="{top}" width="600" height="36" as="geometry"/></mxCell>'
    )
    # Use simple title without weird circled numbers in title
    cells[-1] = (
        f'        <mxCell id="title" value="&lt;b&gt;{esc(title)}&lt;/b&gt;" '
        f'style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontSize=16;fontColor=#333333;" '
        f'vertex="1" parent="1"><mxGeometry x="60" y="{top}" width="600" height="36" as="geometry"/></mxCell>'
    )

    cells.append(
        '        <mxCell id="n_start" value="开始" '
        'style="ellipse;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontSize=14;fontStyle=1;" '
        f'vertex="1" parent="1"><mxGeometry x="315" y="{start_y}" width="90" height="44" as="geometry"/></mxCell>'
    )

    for i, (head, body) in enumerate(steps, start=1):
        y = first_step_y + (i - 1) * (step_h + gap)
        value = f"&lt;b&gt;{esc(head)}&lt;/b&gt;&lt;br&gt;{esc(body)}"
        cells.append(
            f'        <mxCell id="n_step{i}" value="{value}" '
            'style="rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontSize=12;align=center;verticalAlign=middle;" '
            f'vertex="1" parent="1"><mxGeometry x="{step_x}" y="{y}" width="{step_w}" height="{step_h}" as="geometry"/></mxCell>'
        )

    cells.append(
        '        <mxCell id="n_end" value="结束" '
        'style="ellipse;whiteSpace=wrap;html=1;fillColor=#f8cecc;strokeColor=#b85450;fontSize=14;fontStyle=1;" '
        f'vertex="1" parent="1"><mxGeometry x="315" y="{end_y}" width="90" height="44" as="geometry"/></mxCell>'
    )

    for idx, (ny, text) in enumerate(notes, start=1):
        cells.append(
            f'        <mxCell id="note{idx}" value="&lt;b&gt;注意&lt;/b&gt;&lt;br&gt;{esc(text)}" '
            'style="rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontSize=11;align=center;verticalAlign=middle;" '
            f'vertex="1" parent="1"><mxGeometry x="20" y="{ny}" width="120" height="80" as="geometry"/></mxCell>'
        )

    edge_style = (
        "edgeStyle=orthogonalEdgeStyle;rounded=0;exitX=0.5;exitY=1;exitDx=0;exitDy=0;"
        "entryX=0.5;entryY=0;entryDx=0;entryDy=0;"
    )
    cells.append(
        f'        <mxCell id="e_start" style="{edge_style}" edge="1" source="n_start" target="n_step1" parent="1">'
        "<mxGeometry relative=\"1\" as=\"geometry\"/></mxCell>"
    )
    for i in range(1, n):
        cells.append(
            f'        <mxCell id="e_s{i}" style="{edge_style}" edge="1" source="n_step{i}" target="n_step{i + 1}" parent="1">'
            "<mxGeometry relative=\"1\" as=\"geometry\"/></mxCell>"
        )
    cells.append(
        f'        <mxCell id="e_end" style="{edge_style}" edge="1" source="n_step{n}" target="n_end" parent="1">'
        "<mxGeometry relative=\"1\" as=\"geometry\"/></mxCell>"
    )

    body = "\n".join(cells)
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="draw.io">
  <diagram name="{esc(title)}" id="{key}">
    <mxGraphModel dx="{page_w}" dy="{page_h}" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="{page_w}" pageHeight="{page_h}" math="0" shadow="0">
      <root>
{body}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
"""


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for chart in CHARTS:
        if chart.get("custom_xml"):
            print(f"skip custom {chart['key']}")
            continue
        path = OUT_DIR / f"{chart['key']}.xml"
        path.write_text(build_xml(chart), encoding="utf-8")
        print(f"wrote {path}")


if __name__ == "__main__":
    main()
