import pdfplumber
import pytesseract
from pdf2image import convert_from_path

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"


def extract_text(pdf_path):

    text = ""

    # Try normal PDF extraction first
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                text += page.extract_text() or ""
    except:
        pass

    # If empty → use OCR
    if text.strip() == "":
        print("⚠️ No text found. Using OCR...")

        images = convert_from_path(
    pdf_path,
    poppler_path=r"C:\Release-25.12.0-0\poppler-25.12.0\Library\bin"
)


        for img in images:
            text += pytesseract.image_to_string(img)

    return text



def extract_skills(text):

    skills_db = [
        "python", "java", "c", "c++",
        "sql", "machine learning",
        "html", "css", "javascript",
        "react", "node"
    ]

    found = []

    text = text.lower()

    for skill in skills_db:
        if skill in text:
            found.append(skill)

    return found
