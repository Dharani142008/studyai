"""Extracts plain text from uploaded study material files."""

import io

from pypdf import PdfReader
from docx import Document as DocxDocument
from pptx import Presentation


def extract_text(file_stream, filename):
    ext = filename.rsplit(".", 1)[-1].lower()
    data = file_stream.read()

    if ext == "pdf":
        return _extract_pdf(data), _count_pdf_pages(data)
    if ext == "docx":
        return _extract_docx(data), None
    if ext == "pptx":
        return _extract_pptx(data), None
    raise ValueError(f"Unsupported file type: .{ext}")


def _extract_pdf(data):
    reader = PdfReader(io.BytesIO(data))
    return "\n".join(page.extract_text() or "" for page in reader.pages)


def _count_pdf_pages(data):
    return len(PdfReader(io.BytesIO(data)).pages)


def _extract_docx(data):
    doc = DocxDocument(io.BytesIO(data))
    return "\n".join(p.text for p in doc.paragraphs if p.text.strip())


def _extract_pptx(data):
    prs = Presentation(io.BytesIO(data))
    chunks = []
    for slide in prs.slides:
        for shape in slide.shapes:
            if shape.has_text_frame and shape.text_frame.text.strip():
                chunks.append(shape.text_frame.text)
    return "\n".join(chunks)
