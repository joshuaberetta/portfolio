"""Make the CV PDF from src/content.yaml. Needs `pip install typst`."""

import shutil
from pathlib import Path

import typst

root = Path(__file__).resolve().parent.parent
pdf = root / "assets/cv/Joshua Beretta - CV.pdf"

pdf.parent.mkdir(exist_ok=True)
typst.compile(root / "scripts/cv.typ", output=pdf, root=root)
# The site links to a hashed file name; this copy keeps joshuaberetta.com/cv.pdf working.
shutil.copy(pdf, root / "public/cv.pdf")
print(f"{pdf.relative_to(root)}: {pdf.stat().st_size // 1024} KB")
