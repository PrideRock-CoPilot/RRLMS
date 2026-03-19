from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from io import BytesIO, StringIO
import csv
import re
from typing import Iterable
from xml.sax.saxutils import escape as xml_escape
from zipfile import ZIP_DEFLATED, ZipFile


@dataclass(frozen=True)
class ExportFile:
    file_name: str
    media_type: str
    content: bytes


def build_tabular_export(
    *,
    file_stem: str,
    title: str,
    headers: list[str],
    rows: Iterable[Iterable[object]],
    export_format: str,
) -> ExportFile:
    normalized_format = export_format.strip().lower()
    normalized_rows = [[_stringify_cell(value) for value in row] for row in rows]

    if normalized_format == "csv":
        return _build_csv_export(file_stem, headers, normalized_rows)
    if normalized_format == "xlsx":
        return _build_xlsx_export(file_stem, title, headers, normalized_rows)
    if normalized_format == "pdf":
        return _build_pdf_export(file_stem, title, headers, normalized_rows)

    raise ValueError(f"Unsupported export format: {export_format}")


def _build_csv_export(
    file_stem: str,
    headers: list[str],
    rows: list[list[str]],
) -> ExportFile:
    output = StringIO()
    writer = csv.writer(output, lineterminator="\n")
    writer.writerow(headers)
    writer.writerows(rows)
    return ExportFile(
        file_name=f"{file_stem}.csv",
        media_type="text/csv;charset=utf-8",
        content=output.getvalue().encode("utf-8"),
    )


def _build_xlsx_export(
    file_stem: str,
    title: str,
    headers: list[str],
    rows: list[list[str]],
) -> ExportFile:
    workbook_name = _sanitize_sheet_name(title)
    worksheet_rows = [headers, *rows]
    worksheet_xml = _build_sheet_xml(worksheet_rows)
    created_at = datetime.now(timezone.utc).replace(microsecond=0).isoformat()

    output = BytesIO()
    with ZipFile(output, "w", compression=ZIP_DEFLATED) as archive:
        archive.writestr(
            "[Content_Types].xml",
            """<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>""".strip(),
        )
        archive.writestr(
            "_rels/.rels",
            """<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>""".strip(),
        )
        archive.writestr(
            "docProps/app.xml",
            """<?xml version="1.0" encoding="UTF-8"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"
    xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>RRLMS</Application>
</Properties>""".strip(),
        )
        archive.writestr(
            "docProps/core.xml",
            f"""<?xml version="1.0" encoding="UTF-8"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
    xmlns:dc="http://purl.org/dc/elements/1.1/"
    xmlns:dcterms="http://purl.org/dc/terms/"
    xmlns:dcmitype="http://purl.org/dc/dcmitype/"
    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>{xml_escape(title)}</dc:title>
  <dc:creator>RRLMS</dc:creator>
  <cp:lastModifiedBy>RRLMS</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">{created_at}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">{created_at}</dcterms:modified>
</cp:coreProperties>""".strip(),
        )
        archive.writestr(
            "xl/workbook.xml",
            f"""<?xml version="1.0" encoding="UTF-8"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
    xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="{xml_escape(workbook_name)}" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>""".strip(),
        )
        archive.writestr(
            "xl/_rels/workbook.xml.rels",
            """<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>""".strip(),
        )
        archive.writestr(
            "xl/styles.xml",
            """<?xml version="1.0" encoding="UTF-8"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="1">
    <font>
      <sz val="11"/>
      <name val="Calibri"/>
    </font>
  </fonts>
  <fills count="1">
    <fill><patternFill patternType="none"/></fill>
  </fills>
  <borders count="1">
    <border><left/><right/><top/><bottom/><diagonal/></border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
  </cellXfs>
</styleSheet>""".strip(),
        )
        archive.writestr("xl/worksheets/sheet1.xml", worksheet_xml)

    return ExportFile(
        file_name=f"{file_stem}.xlsx",
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        content=output.getvalue(),
    )


def _build_pdf_export(
    file_stem: str,
    title: str,
    headers: list[str],
    rows: list[list[str]],
) -> ExportFile:
    lines = [title, "", " | ".join(headers)]
    if rows:
        lines.extend(" | ".join(row) for row in rows)
    else:
        lines.append("No rows available.")

    pages = _paginate_lines(lines, page_size=42)
    page_object_numbers: list[int] = []
    pdf_objects: list[bytes] = []
    font_object_number = 3 + (len(pages) * 2)

    pdf_objects.append(b"<< /Type /Catalog /Pages 2 0 R >>")

    next_object_number = 3
    for page_index, page_lines in enumerate(pages):
        page_object_number = next_object_number
        content_object_number = next_object_number + 1
        page_object_numbers.append(page_object_number)
        next_object_number += 2

        pdf_objects.append(
            f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 {font_object_number} 0 R >> >> /Contents {content_object_number} 0 R >>".encode(
                "ascii"
            )
        )
        pdf_objects.append(_pdf_stream(_build_pdf_page_content(page_lines, page_index)))

    pdf_objects.insert(
        1,
        f"<< /Type /Pages /Kids [{' '.join(f'{value} 0 R' for value in page_object_numbers)}] /Count {len(page_object_numbers)} >>".encode(
            "ascii"
        ),
    )
    pdf_objects.append(b"<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>")

    return ExportFile(
        file_name=f"{file_stem}.pdf",
        media_type="application/pdf",
        content=_assemble_pdf(pdf_objects),
    )


def _build_sheet_xml(rows: list[list[str]]) -> str:
    xml_rows: list[str] = []
    for row_index, row in enumerate(rows, start=1):
        cells: list[str] = []
        for column_index, value in enumerate(row, start=1):
            cell_reference = f"{_xlsx_column_name(column_index)}{row_index}"
            cells.append(
                f'<c r="{cell_reference}" t="inlineStr"><is><t>{xml_escape(value)}</t></is></c>'
            )
        xml_rows.append(f'<row r="{row_index}">{"".join(cells)}</row>')

    return f"""<?xml version="1.0" encoding="UTF-8"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    {''.join(xml_rows)}
  </sheetData>
</worksheet>""".strip()


def _sanitize_sheet_name(value: str) -> str:
    sanitized = re.sub(r"[:\\\\/?*\\[\\]]", "-", value).strip()
    if not sanitized:
        return "Export"
    return sanitized[:31]


def _xlsx_column_name(column_number: int) -> str:
    name = ""
    current = column_number
    while current > 0:
        current, remainder = divmod(current - 1, 26)
        name = chr(65 + remainder) + name
    return name


def _paginate_lines(lines: list[str], *, page_size: int) -> list[list[str]]:
    return [lines[index:index + page_size] for index in range(0, len(lines), page_size)] or [[]]


def _build_pdf_page_content(lines: list[str], page_index: int) -> bytes:
    commands = ["BT", "/F1 10 Tf", "50 770 Td"]
    if page_index > 0:
        commands.extend(["0 -12 Td", f"({ _pdf_escape(f'Page {page_index + 1}') }) Tj"])
        commands.append("0 -18 Td")

    for index, line in enumerate(lines):
        if index > 0:
            commands.append("0 -14 Td")
        commands.append(f"({_pdf_escape(line)}) Tj")
    commands.append("ET")
    return "\n".join(commands).encode("ascii")


def _pdf_stream(content: bytes) -> bytes:
    return b"<< /Length " + str(len(content)).encode("ascii") + b" >>\nstream\n" + content + b"\nendstream"


def _assemble_pdf(objects: list[bytes]) -> bytes:
    output = bytearray(b"%PDF-1.4\n")
    offsets = [0]

    for index, object_body in enumerate(objects, start=1):
        offsets.append(len(output))
        output.extend(f"{index} 0 obj\n".encode("ascii"))
        output.extend(object_body)
        output.extend(b"\nendobj\n")

    xref_offset = len(output)
    output.extend(f"xref\n0 {len(objects) + 1}\n".encode("ascii"))
    output.extend(b"0000000000 65535 f \n")
    for offset in offsets[1:]:
        output.extend(f"{offset:010d} 00000 n \n".encode("ascii"))
    output.extend(
        f"""trailer
<< /Size {len(objects) + 1} /Root 1 0 R >>
startxref
{xref_offset}
%%EOF
""".encode("ascii")
    )
    return bytes(output)


def _pdf_escape(value: str) -> str:
    ascii_value = value.encode("ascii", "replace").decode("ascii")
    return ascii_value.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def _stringify_cell(value: object) -> str:
    if value is None:
        return ""
    text = str(value)
    stripped = text.lstrip()
    if stripped[:1] in {"=", "+", "-", "@"}:
        return f"'{text}"
    return text
