#!/usr/bin/env python3
"""Minimal Markdown -> DOCX exporter with local images (stdlib only)."""

from __future__ import annotations

import re
import sys
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape
from struct import unpack

NS_W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
NS_R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
NS_A = "http://schemas.openxmlformats.org/drawingml/2006/main"
NS_WP = "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
NS_PIC = "http://schemas.openxmlformats.org/drawingml/2006/picture"


def png_size(path: Path) -> tuple[int, int]:
    with path.open("rb") as f:
        sig = f.read(24)
    if sig[:8] != b"\x89PNG\r\n\x1a\n":
        return 1280, 720
    w, h = unpack(">II", sig[16:24])
    return int(w), int(h)


def run_xml(text: str, bold: bool = False) -> str:
    props = '<w:rFonts w:ascii="微软雅黑" w:hAnsi="微软雅黑" w:eastAsia="微软雅黑"/>'
    if bold:
        props += "<w:b/>"
    props += '<w:sz w:val="22"/><w:szCs w:val="22"/>'
    return f"<w:r><w:rPr>{props}</w:rPr><w:t xml:space=\"preserve\">{escape(text)}</w:t></w:r>"


def p_xml(runs: str, style: str | None = None) -> str:
    ppr = f'<w:pPr><w:pStyle w:val="{style}"/></w:pPr>' if style else ""
    return f"<w:p>{ppr}{runs}</w:p>"


def heading(text: str, level: int) -> str:
    style = {1: "Heading1", 2: "Heading2", 3: "Heading3", 4: "Heading4"}.get(level, "Heading4")
    return p_xml(run_xml(text, bold=True), style)


def para(text: str) -> str:
    return p_xml(run_xml(text))


def bullet(text: str) -> str:
    return (
        '<w:p><w:pPr><w:pStyle w:val="ListParagraph"/>'
        '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr>'
        f"{run_xml(text)}</w:p>"
    )


def image_xml(rid: str, cx: int, cy: int, doc_pr_id: int, name: str) -> str:
    return f"""<w:p>
  <w:pPr><w:jc w:val="center"/></w:pPr>
  <w:r>
    <w:drawing>
      <wp:inline xmlns:wp="{NS_WP}" distT="0" distB="0" distL="0" distR="0">
        <wp:extent cx="{cx}" cy="{cy}"/>
        <wp:docPr id="{doc_pr_id}" name="{escape(name)}"/>
        <a:graphic xmlns:a="{NS_A}">
          <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
            <pic:pic xmlns:pic="{NS_PIC}">
              <pic:nvPicPr>
                <pic:cNvPr id="0" name="{escape(name)}"/>
                <pic:cNvPicPr/>
              </pic:nvPicPr>
              <pic:blipFill>
                <a:blip r:embed="{rid}" xmlns:r="{NS_R}"/>
                <a:stretch><a:fillRect/></a:stretch>
              </pic:blipFill>
              <pic:spPr>
                <a:xfrm>
                  <a:off x="0" y="0"/>
                  <a:ext cx="{cx}" cy="{cy}"/>
                </a:xfrm>
                <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
              </pic:spPr>
            </pic:pic>
          </a:graphicData>
        </a:graphic>
      </wp:inline>
    </w:drawing>
  </w:r>
</w:p>"""


def table_xml(rows: list[list[str]]) -> str:
    if not rows:
        return ""
    cols = max(len(r) for r in rows)
    col_w = 9000 // max(cols, 1)
    grid = "".join(f'<w:gridCol w:w="{col_w}"/>' for _ in range(cols))
    body = []
    for i, row in enumerate(rows):
        cells = []
        for j in range(cols):
            text = row[j] if j < len(row) else ""
            shade = '<w:shd w:val="clear" w:fill="D9E2F3"/>' if i == 0 else ""
            cells.append(
                f'<w:tc><w:tcPr><w:tcW w:w="{col_w}" w:type="dxa"/>{shade}</w:tcPr>'
                f"{p_xml(run_xml(text, bold=(i == 0)))}</w:tc>"
            )
        body.append(f"<w:tr>{''.join(cells)}</w:tr>")
    return f"<w:tbl><w:tblPr><w:tblW w:w=\"5000\" w:type=\"pct\"/><w:tblBorders>" \
           f'<w:top w:val="single" w:sz="4" w:color="999999"/>' \
           f'<w:left w:val="single" w:sz="4" w:color="999999"/>' \
           f'<w:bottom w:val="single" w:sz="4" w:color="999999"/>' \
           f'<w:right w:val="single" w:sz="4" w:color="999999"/>' \
           f'<w:insideH w:val="single" w:sz="4" w:color="999999"/>' \
           f'<w:insideV w:val="single" w:sz="4" w:color="999999"/>' \
           f"</w:tblBorders></w:tblPr><w:tblGrid>{grid}</w:tblGrid>{''.join(body)}</w:tbl>" \
           f"{para('')}"


IMG_RE = re.compile(r"!\[([^\]]*)\]\(([^)]+)\)")
LINK_RE = re.compile(r"\[([^\]]+)\]\([^)]+\)")
BOLD_RE = re.compile(r"\*\*([^*]+)\*\*")
CODE_RE = re.compile(r"`([^`]+)`")


def inline_plain(text: str) -> str:
    text = LINK_RE.sub(r"\1", text)
    text = BOLD_RE.sub(r"\1", text)
    text = CODE_RE.sub(r"\1", text)
    return text.strip()


def convert(md_path: Path, out_path: Path) -> None:
    raw = md_path.read_text(encoding="utf-8")
    if raw.startswith("---"):
        parts = raw.split("---", 2)
        if len(parts) >= 3:
            raw = parts[2].lstrip("\n")

    body_parts: list[str] = []
    rels: list[tuple[str, str]] = []
    media: list[tuple[str, Path]] = []
    img_idx = 0
    doc_pr_id = 1
    lines = raw.splitlines()
    i = 0
    table_buf: list[str] = []

    def flush_table() -> None:
        nonlocal table_buf
        if not table_buf:
            return
        rows = []
        for tl in table_buf:
            if re.match(r"^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?\s*$", tl):
                continue
            cells = [c.strip() for c in tl.strip().strip("|").split("|")]
            rows.append([inline_plain(c) for c in cells])
        body_parts.append(table_xml(rows))
        table_buf = []

    while i < len(lines):
        line = lines[i]
        if line.strip().startswith("|") and "|" in line.strip()[1:]:
            table_buf.append(line)
            i += 1
            continue
        else:
            flush_table()

        if not line.strip() or line.strip() == "---":
            i += 1
            continue

        m_img = IMG_RE.fullmatch(line.strip())
        if m_img:
            alt, src = m_img.group(1), m_img.group(2)
            img_path = (md_path.parent / src).resolve()
            if img_path.is_file():
                img_idx += 1
                rid = f"rIdImg{img_idx}"
                media_name = f"image{img_idx}{img_path.suffix.lower()}"
                rels.append((rid, f"media/{media_name}"))
                media.append((media_name, img_path))
                w, h = png_size(img_path)
                max_w = 5486400  # ~6 inches EMUs
                scale = max_w / max(w, 1)
                cx = int(w * scale)
                cy = int(h * scale)
                body_parts.append(image_xml(rid, cx, cy, doc_pr_id, alt or media_name))
                doc_pr_id += 1
                if alt:
                    body_parts.append(
                        '<w:p><w:pPr><w:jc w:val="center"/></w:pPr>'
                        f"{run_xml(alt)}</w:p>"
                    )
            else:
                body_parts.append(para(f"[图片缺失: {src}]"))
            i += 1
            continue

        if line.startswith("#"):
            level = len(line) - len(line.lstrip("#"))
            text = inline_plain(line.lstrip("#").strip())
            if text == "目录":
                i += 1
                # skip TOC list until blank + next heading-ish content
                while i < len(lines) and (lines[i].startswith("- ") or not lines[i].strip() or lines[i].strip() == "---"):
                    i += 1
                continue
            body_parts.append(heading(text, min(level, 4)))
            i += 1
            continue

        if line.lstrip().startswith(("- ", "* ")):
            body_parts.append(bullet(inline_plain(line.lstrip()[2:])))
            i += 1
            continue

        if re.match(r"^\d+\.\s+", line.lstrip()):
            text = re.sub(r"^\d+\.\s+", "", line.lstrip())
            body_parts.append(bullet(inline_plain(text)))
            i += 1
            continue

        if line.strip().startswith("```"):
            i += 1
            code_lines = []
            while i < len(lines) and not lines[i].strip().startswith("```"):
                code_lines.append(lines[i])
                i += 1
            if i < len(lines):
                i += 1
            body_parts.append(para("\n".join(code_lines)))
            continue

        if line.strip().startswith(">"):
            body_parts.append(para(inline_plain(line.strip().lstrip(">").strip())))
            i += 1
            continue

        # paragraph may contain inline image markdown mid-line — keep text only
        body_parts.append(para(inline_plain(IMG_RE.sub(r"[\1]", line))))
        i += 1

    flush_table()

    document_xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="{NS_W}" xmlns:r="{NS_R}" xmlns:wp="{NS_WP}" xmlns:a="{NS_A}" xmlns:pic="{NS_PIC}">
  <w:body>
    {''.join(body_parts)}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1800" w:bottom="1440" w:left="1800"/>
    </w:sectPr>
  </w:body>
</w:document>"""

    rel_items = [
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>',
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>',
    ]
    for rid, target in rels:
        rel_items.append(
            f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="{target}"/>'
        )
    rels_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        + "".join(rel_items)
        + "</Relationships>"
    )

    content_types = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        '<Default Extension="xml" ContentType="application/xml"/>'
        '<Default Extension="png" ContentType="image/png"/>'
        '<Default Extension="jpg" ContentType="image/jpeg"/>'
        '<Default Extension="jpeg" ContentType="image/jpeg"/>'
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
        '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
        '<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>'
        "</Types>"
    )

    package_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
        "</Relationships>"
    )

    styles_xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="{NS_W}">
  <w:style w:type="paragraph" w:styleId="Normal" w:default="1"><w:name w:val="Normal"/>
    <w:rPr><w:rFonts w:ascii="微软雅黑" w:hAnsi="微软雅黑" w:eastAsia="微软雅黑"/><w:sz w:val="22"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/><w:qFormat/>
    <w:rPr><w:b/><w:sz w:val="32"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/>
    <w:basedOn w:val="Normal"/><w:qFormat/>
    <w:rPr><w:b/><w:sz w:val="28"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/>
    <w:basedOn w:val="Normal"/><w:qFormat/>
    <w:rPr><w:b/><w:sz w:val="24"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading4"><w:name w:val="heading 4"/>
    <w:basedOn w:val="Normal"/><w:qFormat/>
    <w:rPr><w:b/><w:sz w:val="22"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/>
    <w:basedOn w:val="Normal"/>
  </w:style>
</w:styles>"""

    numbering_xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="{NS_W}">
  <w:abstractNum w:abstractNumId="0">
    <w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/>
      <w:pPr><w:ind w:left="420" w:hanging="210"/></w:pPr>
    </w:lvl>
  </w:abstractNum>
  <w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>
</w:numbering>"""

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", content_types)
        zf.writestr("_rels/.rels", package_rels)
        zf.writestr("word/document.xml", document_xml)
        zf.writestr("word/_rels/document.xml.rels", rels_xml)
        zf.writestr("word/styles.xml", styles_xml)
        zf.writestr("word/numbering.xml", numbering_xml)
        for name, path in media:
            zf.write(path, f"word/media/{name}")

    print(f"Saved: {out_path}")
    print(f"Size: {out_path.stat().st_size} bytes")
    print(f"Images: {len(media)}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: md2docx-local.py <markdown> [output.docx]")
        sys.exit(1)
    md = Path(sys.argv[1])
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else md.with_suffix(".docx")
    convert(md, out)
