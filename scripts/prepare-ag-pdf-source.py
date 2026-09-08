from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import re
root=Path(__file__).resolve().parents[1]
with ZipFile(root/'qa-artifacts/source-20260903.docx') as source, ZipFile(root/'qa-artifacts/pdf-source-clean.docx','w',ZIP_DEFLATED) as out:
    for name in source.namelist():
        data=source.read(name)
        if name.endswith('.xml'):
            data=re.sub(rb'<w:highlight\b[^>]*/>',b'',data)
        out.writestr(name,data)
