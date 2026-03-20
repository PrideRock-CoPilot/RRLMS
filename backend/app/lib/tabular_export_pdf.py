# Breadcrumbs: backend > app > lib > tabular export pdf
# Purpose: Build the PDF payload used by tabular export responses.
# Public contract: Exports PDF helper functions consumed by the shared tabular export entrypoint.

from __future__ import annotations


def build_pdf_export(
    file_stem: str,
    title: str,
    headers: list[str],
    rows: list[list[str]],
) -> tuple[str, str, bytes]:
    lines = [title, "", " | ".join(headers)]
    lines.extend(" | ".join(row) for row in rows) if rows else lines.append("No rows available.")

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
            f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 {font_object_number} 0 R >> >> /Contents {content_object_number} 0 R >>".encode("ascii")
        )
        pdf_objects.append(_pdf_stream(_build_pdf_page_content(page_lines, page_index)))

    pdf_objects.insert(
        1,
        f"<< /Type /Pages /Kids [{' '.join(f'{value} 0 R' for value in page_object_numbers)}] /Count {len(page_object_numbers)} >>".encode("ascii"),
    )
    pdf_objects.append(b"<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>")

    return f"{file_stem}.pdf", "application/pdf", _assemble_pdf(pdf_objects)


def _paginate_lines(lines: list[str], *, page_size: int) -> list[list[str]]:
    return [lines[index:index + page_size] for index in range(0, len(lines), page_size)] or [[]]


def _build_pdf_page_content(lines: list[str], page_index: int) -> bytes:
    commands = ["BT", "/F1 10 Tf", "50 770 Td"]
    if page_index > 0:
        commands.extend(["0 -12 Td", f"({_pdf_escape(f'Page {page_index + 1}')}) Tj", "0 -18 Td"])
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
    for object_number, payload in enumerate(objects, start=1):
        offsets.append(len(output))
        output.extend(f"{object_number} 0 obj\n".encode("ascii"))
        output.extend(payload)
        output.extend(b"\nendobj\n")
    xref_offset = len(output)
    output.extend(f"xref\n0 {len(objects) + 1}\n".encode("ascii"))
    output.extend(b"0000000000 65535 f \n")
    for offset in offsets[1:]:
        output.extend(f"{offset:010d} 00000 n \n".encode("ascii"))
    output.extend(
        f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref_offset}\n%%EOF".encode("ascii")
    )
    return bytes(output)


def _pdf_escape(value: str) -> str:
    return value.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
