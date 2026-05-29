"""
text_extractor.py
-----------------
Module to extract text from PDF and DOCX files.
Uses:
  - PyPDF2 for PDF extraction
  - python-docx for DOCX extraction
"""

import io
import PyPDF2
import docx


def extract_from_pdf(file_bytes: bytes) -> str:
    """
    Extract text content from a PDF file.

    Args:
        file_bytes: Raw bytes of the PDF file.

    Returns:
        Extracted text as a string.
    """
    text = ""
    try:
        reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        for page in reader.pages:
            extracted = page.extract_text()
            if extracted:
                text += extracted + "\n"
    except Exception as e:
        print(f"[TextExtractor] PDF extraction error: {e}")
    return text.strip()


def extract_from_docx(file_bytes: bytes) -> str:
    """
    Extract text content from a DOCX file.

    Args:
        file_bytes: Raw bytes of the DOCX file.

    Returns:
        Extracted text as a string.
    """
    text = ""
    try:
        doc = docx.Document(io.BytesIO(file_bytes))
        for paragraph in doc.paragraphs:
            if paragraph.text.strip():
                text += paragraph.text + "\n"
    except Exception as e:
        print(f"[TextExtractor] DOCX extraction error: {e}")
    return text.strip()


def extract_text(file_bytes: bytes, filename: str) -> str:
    """
    Auto-detect file type and extract text.

    Args:
        file_bytes: Raw bytes of the file.
        filename:   Original filename (used to detect extension).

    Returns:
        Extracted text as a string.
    """
    filename_lower = filename.lower()
    if filename_lower.endswith(".pdf"):
        return extract_from_pdf(file_bytes)
    elif filename_lower.endswith(".docx"):
        return extract_from_docx(file_bytes)
    else:
        # Plain text fallback
        try:
            return file_bytes.decode("utf-8", errors="ignore").strip()
        except Exception as e:
            print(f"[TextExtractor] Text decode error: {e}")
            return ""
