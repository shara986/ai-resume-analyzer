import os
import re
import string
import zipfile
import xml.etree.ElementTree as ET
from typing import List
import pdfplumber


STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "he",
    "in", "is", "it", "its", "of", "on", "that", "the", "to", "was", "were", "will",
    "with", "or", "this", "these", "those", "you", "your", "i", "we", "our", "us",
}


def _extract_pdf_text(file_path: str) -> str:
    text_parts: List[str] = []
    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text() or ""
            text_parts.append(page_text)
    return "\n".join(text_parts).strip()


def _extract_docx_text(file_path: str) -> str:
    # Parse the DOCX XML directly to avoid optional third-party dependencies.
    with zipfile.ZipFile(file_path, "r") as zf:
        with zf.open("word/document.xml") as doc_xml:
            xml_bytes = doc_xml.read()
    root = ET.fromstring(xml_bytes)
    nodes = [n.text for n in root.iter() if n.text]
    return " ".join(nodes).strip()


def extract_resume_text(file_path: str) -> str:
    ext = os.path.splitext(file_path)[1].lower()
    if ext == ".pdf":
        return _extract_pdf_text(file_path)
    if ext == ".docx":
        return _extract_docx_text(file_path)
    raise ValueError("Unsupported file type. Only PDF and DOCX are allowed.")


def preprocess_text(raw_text: str) -> str:
    text = raw_text.lower()
    text = text.translate(str.maketrans("", "", string.punctuation))
    tokens = re.findall(r"[a-z0-9]+", text)
    filtered = [tok for tok in tokens if tok not in STOPWORDS and len(tok) > 1]
    return " ".join(filtered)
