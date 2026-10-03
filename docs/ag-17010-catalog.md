# AG 170.10 equipment catalog

Scope: standalone AG only. The shared legacy equipment file, calculator, quotation and company master are unchanged.

Catalog source: user-provided 2026-09-28 SPOWER list, PDF pages 26–60. Contains 114 inverter, battery and PCS entries including compatibility-only MBL120/MBL160 (warning on import). Solis family variants are expanded from the source specification table. Suggestions never set quantities, capacity or prices. Existing suggestions retained without duplicate known model options.

Exact matching supports case differences, hyphen line breaks, omitted brands, separate quantity lines and labelled quantities. Source evidence retained for review. Multiple/repeated models and existing parser ambiguity are not silently overridden. Unknown ES-BOX suffixes are not reduced to the base model. Equipment line amounts are not contract totals. Original explicit PowerBrick capacity units are preserved.

Validation on 2026-10-04:
- 114 catalog entries; 798 per-model deterministic checks, plus mixed/duplicate and amount/unit checks.
- Existing 41 input boundary checks and commercial parser regression passed.
- Local desktop 1440 and mobile 390: all 114 picker values selectable, custom entry retained, bilingual flow, actual Word/PDF downloads, preview/download byte equality, double-confirm cancellation, draft/reset and no horizontal overflow or page errors.
- Full residential suite: both widths and both languages, original/no-battery/custom-long exports, preview identity and main entry smoke passed.
- Local PDF/image import regression passed both widths, including actual local OCR, malformed/encrypted/oversized files, engine failures, cancellation and per-field confirmation.
- Rendered last two pages of representative commercial custom and original PDFs inspected. Custom browser pagination remains disclosed; original output remains 18 pages.

Preview: https://a45997a9.spower-internal.pages.dev/agreement/
Deployed verification: full commercial browser suite (including every catalog picker value) passed at 1440/390; full residential suite passed both widths/languages, actual downloads and byte-identical previews. Main entry smoke returned no page errors.
Production has not been replaced. OCR accuracy remains dependent on image quality and must be reviewed; this release does not claim arbitrary input or OCR is always correct.
