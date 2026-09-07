from base64 import b64decode
from html import escape, unescape
from pathlib import Path
from tempfile import gettempdir
from zipfile import ZIP_DEFLATED, ZipFile
import re

ROOT = Path(__file__).resolve().parents[1]
TEMPLATE = ROOT / "assets" / "spower-agreement-2026-09-03-template.docx"
JS_TEMPLATE = ROOT / "ag-template-20260903.js"
OUTPUT = Path(gettempdir()) / "spower-agreement-20260903-qa.docx"

required = {
    "INVOICE", "AGREEMENT_LONG_DATE", "AGREEMENT_LONG_DATE_UPPER", "CUSTNAME", "ICNO",
    "ADDRESS", "IC_ADDRESS", "SYSSIZE", "SYSPRICE", "PANELMODEL", "PANELQTY", "INVERTER",
    "BATTERY", "BATTERYQTY", "COMPANY_SIGNER", "COMPANY_SIGNER_TITLE", "COMPANY_WITNESS",
    "COMPANY_WITNESS_IC", "CUSTOMER_WITNESS", "CUSTOMER_WITNESS_IC",
}

js_text = JS_TEMPLATE.read_text(encoding="utf-8")
match = re.search(r"window\.__TPL_B64__='([^']+)';", js_text)
assert match, "Generated JavaScript template payload is missing"
assert b64decode(match.group(1)) == TEMPLATE.read_bytes(), "JavaScript and DOCX template differ"

with ZipFile(TEMPLATE) as package:
    files = {name: package.read(name) for name in package.namelist()}

xml_parts = [name for name in files if name.endswith(".xml")]
joined = b"\n".join(files[name] for name in xml_parts).decode("utf-8", errors="replace")
found = set(re.findall(r"\{\{([A-Z0-9_]+)\}\}", joined))
assert required <= found, f"Missing placeholders: {sorted(required - found)}"
for forbidden in ("Txx Kxx Txx", "012835-07-2367", "SP2609.000", "INV CUS", "SA IC", "RM 33,800"):
    assert forbidden not in joined, f"Customer sample leaked into template: {forbidden}"

values = {
    "INVOICE": "QA2609/001",
    "AGREEMENT_LONG_DATE": "4th day of September, 2026",
    "AGREEMENT_LONG_DATE_UPPER": "4TH DAY OF SEPTEMBER, 2026",
    "CUSTNAME": "QA CUSTOMER",
    "ICNO": "900101-01-0001",
    "ADDRESS": "10, QA Road, 05000 Alor Setar, Kedah",
    "IC_ADDRESS": "20, QA Registered Road, 05000 Alor Setar, Kedah",
    "SYSSIZE": "9.92 KWP",
    "SYSPRICE": "RM 33,800.00",
    "PANELMODEL": "LONGI LR8-66HYD-655M",
    "PANELQTY": "16 PCS",
    "INVERTER": "DEYE SUN-8K-SG05LP1-EU-SM2",
    "BATTERY": "DYNESS POWERBRICK",
    "BATTERYQTY": "2 PCS",
    "COMPANY_SIGNER": "QA AUTHORISED SIGNER",
    "COMPANY_SIGNER_TITLE": "HEAD OF SALES",
    "COMPANY_WITNESS": "QA COMPANY WITNESS",
    "COMPANY_WITNESS_IC": "910101-01-0002",
    "CUSTOMER_WITNESS": "QA CUSTOMER WITNESS",
    "CUSTOMER_WITNESS_IC": "920101-01-0003",
}

for name in xml_parts:
    text = files[name].decode("utf-8", errors="strict")
    for key, value in values.items():
        text = text.replace("{{" + key + "}}", escape(value, quote=True))
    files[name] = text.encode("utf-8")

with ZipFile(OUTPUT, "w", ZIP_DEFLATED) as package:
    for name, payload in files.items():
        package.writestr(name, payload)

with ZipFile(OUTPUT) as package:
    generated = b"\n".join(package.read(name) for name in package.namelist() if name.endswith(".xml")).decode("utf-8", errors="replace")
assert "{{" not in generated, "Generated QA agreement still contains placeholders"
for value in values.values():
    assert escape(value, quote=True) in generated, f"Generated value missing: {value}"
plain_text = unescape(re.sub(r"<[^>]+>", "", generated))
for clause in ("3.CANCELLATION AND REFUND OF DEPOSIT", "5.PRACTICAL COMPLETION & DO/CPC", "17.PERSONAL DATA PROTECTION ACT 2010 (PDPA).", "20.Definition & Interpretation", "SCHEDULE I"):
    assert clause in plain_text, f"Full agreement clause missing: {clause}"

print(f"AG template QA passed: {OUTPUT}")

