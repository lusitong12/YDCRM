#!/usr/bin/env python3
"""新购销售看板 · 业绩指标原型表（双层表头 + 列组底色，与页面一致）"""

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VENDOR = ROOT / ".agents/skills/styled-xlsx-export/scripts/vendor"
sys.path.insert(0, str(VENDOR))

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

OUT = ROOT / "docs/01-产品需求文件/设计方案/2026-10-21-新购销售看板-业绩指标-原型表格.xlsx"

GROUPS = [
    ("综合数据", 6, "EEF2FF"),
    ("新资源", 8, "ECFDF5"),
    ("上周期库存资源", 7, "FFF7ED"),
    ("重复进线", 6, "F5F3FF"),
]

SUB_HEADERS = [
    ["进线量", "开发单量", "开发率", "客单价", "R值", "ROI"],
    ["进线量", "开发单量", "开发率", "客单价", "R值", "ROI", "删除资源", "删除率"],
    ["进线量", "开发单量", "开发率", "客单价", "R值", "ROI", "删除率"],
    ["进线量", "开发单量", "开发率", "客单价", "R值", "ROI"],
]

TRACKING_HEADERS = ["当期删微率", "库存总删除率", "留存率"]

SHEETS = [
    ("部门", "部门", ["部门", "期次名称"]),
    ("组", "组", ["组", "部门", "期次名称"]),
    ("小组", "小组", ["小组", "部门", "组", "期次名称"]),
    ("员工", "员工", ["员工", "部门", "组", "小组", "期次名称"]),
]

thin = Side(style="thin", color="DDDDDD")
BORDER = Border(left=thin, right=thin, top=thin, bottom=thin)
FONT = Font(name="Microsoft YaHei", size=11)
FONT_BOLD = Font(name="Microsoft YaHei", size=11, bold=True)


def run_export_tsv():
    subprocess.run(
        ["npx", "tsx", str(ROOT / "scripts/export-np-dashboard-prototype-tsv.mjs")],
        cwd=ROOT,
        check=True,
    )


def read_tsv_rows(path: Path):
    text = path.read_text(encoding="utf-8").strip().splitlines()
    if not text:
        return []
    header = text[0].split("\t")
    rows = []
    for line in text[1:]:
        cells = line.split("\t")
        if len(cells) < len(header):
            cells += [""] * (len(header) - len(cells))
        rows.append(cells)
    return rows


def metric_count():
    return sum(g[1] for g in GROUPS) + len(TRACKING_HEADERS)


def build_performance_sheet(wb: Workbook, sheet_name: str, file_suffix: str, lead_labels: list[str]):
    tsv_path = ROOT / f"docs/01-产品需求文件/设计方案/2026-10-21-新购销售看板-业绩指标-{file_suffix}.tsv"
    data_rows = read_tsv_rows(tsv_path)
    lead_n = len(lead_labels)
    ws = wb.create_sheet(sheet_name)

    # Row 1: group headers
    for i, label in enumerate(lead_labels, start=1):
        c = ws.cell(row=1, column=i, value=label)
        c.font = FONT_BOLD
        c.alignment = Alignment(horizontal="center", vertical="center")
        c.fill = PatternFill("solid", fgColor="F5F5F5")
        c.border = BORDER
        ws.merge_cells(start_row=1, start_column=i, end_row=2, end_column=i)

    col = lead_n + 1
    for title, span, color in GROUPS:
        ws.merge_cells(start_row=1, start_column=col, end_row=1, end_column=col + span - 1)
        cell = ws.cell(row=1, column=col, value=title)
        cell.font = FONT_BOLD
        cell.alignment = Alignment(horizontal="center", vertical="center")
        cell.fill = PatternFill("solid", fgColor=color)
        cell.border = BORDER
        for sub_col in range(col, col + span):
            ws.cell(row=2, column=sub_col).fill = PatternFill("solid", fgColor=color)
        col += span

    track_start = col
    ws.merge_cells(start_row=1, start_column=track_start, end_row=1, end_column=track_start + 2)
    tcell = ws.cell(row=1, column=track_start, value="跟踪 / 留存")
    tcell.font = FONT_BOLD
    tcell.alignment = Alignment(horizontal="center", vertical="center")
    tcell.fill = PatternFill("solid", fgColor="F5F5F5")
    tcell.border = BORDER

    # Row 2: sub headers
    col = lead_n + 1
    for gi, (_, span, color) in enumerate(GROUPS):
        subs = SUB_HEADERS[gi]
        for j, name in enumerate(subs):
            c = ws.cell(row=2, column=col + j, value=name)
            c.font = FONT_BOLD
            c.alignment = Alignment(horizontal="center", vertical="center")
            c.fill = PatternFill("solid", fgColor=color)
            c.border = BORDER
        col += span

    for j, name in enumerate(TRACKING_HEADERS):
        c = ws.cell(row=2, column=track_start + j, value=name)
        c.font = FONT_BOLD
        c.alignment = Alignment(horizontal="center", vertical="center")
        c.fill = PatternFill("solid", fgColor="F5F5F5")
        c.border = BORDER

    # Data from tsv: lead cols + metrics (skip duplicate flat header in tsv)
    for r_idx, row in enumerate(data_rows, start=3):
        lead_vals = row[:lead_n]
        metrics = row[lead_n : lead_n + metric_count()]
        for i, val in enumerate(lead_vals, start=1):
            c = ws.cell(row=r_idx, column=i, value=val)
            c.font = FONT
            c.alignment = Alignment(horizontal="left" if i == 1 else "center", vertical="center")
            c.border = BORDER
        col = lead_n + 1
        mi = 0
        for _, span, color in GROUPS:
            for _ in range(span):
                val = metrics[mi] if mi < len(metrics) else ""
                c = ws.cell(row=r_idx, column=col, value=val)
                c.font = FONT
                c.alignment = Alignment(horizontal="right", vertical="center")
                c.fill = PatternFill("solid", fgColor=color)
                c.border = BORDER
                col += 1
                mi += 1
        for j in range(len(TRACKING_HEADERS)):
            val = metrics[mi] if mi < len(metrics) else ""
            c = ws.cell(row=r_idx, column=col, value=val)
            c.font = FONT
            c.alignment = Alignment(horizontal="right", vertical="center")
            c.border = BORDER
            col += 1
            mi += 1

    ws.freeze_panes = "A3"
    ws.row_dimensions[1].height = 22
    ws.row_dimensions[2].height = 20
    for c in range(1, lead_n + metric_count() + 1):
        ws.column_dimensions[get_column_letter(c)].width = 11 if c > lead_n else 14


def main():
    run_export_tsv()
    wb = Workbook()
    wb.remove(wb.active)
    for sheet_name, suffix, leads in SHEETS:
        build_performance_sheet(wb, sheet_name, suffix, leads)
    wb.save(OUT)
    print(str(OUT))


if __name__ == "__main__":
    main()
