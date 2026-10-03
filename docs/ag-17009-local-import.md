# AG 170.09 local PDF and image import

Preview deployed at https://b164dd18.spower-internal.pages.dev/agreement/ (alias ag-file-import-17009). Production not changed. Company templates and document engines are unchanged.

## Implemented

- Local PDF upload with page selection; only the selected page is rendered.
- Coordinate-based PDF text row extraction and editable source text.
- PNG/JPEG/WebP and scanned-page OCR using locally hosted Tesseract.js 7 assets and English/Simplified Chinese fast language data. No file or source text is sent to an AI service.
- Source image, rotation and OCR confidence warning. File extraction fields start unchecked and require individual selection plus the existing acknowledgment before application.
- 12 MB file, 100 PDF pages, 24 MP source image and 4 MP rendered canvas limits. Close cancels rendering/OCR and clears the image/text; source is not stored in drafts. Recognition timeout is 90 seconds after worker creation.

## Verified locally

- Real Chrome at 1440 and 390 widths: searchable PDF page selection, real browser OCR, cancellation/no premature form writes, explicit field selection, final values, no external requests and no horizontal overflow. Added rotation, cancellation while OCR starts, malformed PDF/retry and OCR script network-failure recovery tests; all pass.
- 41 input boundary checks pass.
- Existing release browser regression passed residential original Word/PDF, no battery, long custom export, draft restore, bilingual switching and preview/download byte identity.
- Commercial regression passed actual Word/PDF downloads, both custom confirmations, preview/download byte identity, bilingual switching and 1440/390 layouts.
- Supplied 15-page commercial proposal page 7 OCR found Sungrow SG15T-CN, RSD 11 UNIT and SST-inclusive total RM34,280.54, not equipment price RM44,985. Main inverter quantity was missed; blank battery row can be misread. This is NOT complete automatic extraction. Users must correct source text and manually select fields.
- Original and long custom PDF contact sheets reviewed. Packaged DOCX renderer failed because soffice.exe is unavailable; Microsoft Word read-only rendering of full commercial output succeeded at 18 pages. Its contact sheet and full-size Schedule I pages were inspected; equipment and payment text remain readable without clipping.

## Pending release gates

Preview Chrome checks at 1440/390 passed real same-origin OCR/CSP, encrypted PDF rejection, 12 MB rejection, malformed images/PDFs and retry, 101-page rejection, injected engine-preparation timeout, running cancellation, resource failure recovery and explicit field confirmation. Preview commercial Word/PDF regressions passed both widths and preview/download equality. No external service requests were made by file extraction. Build now includes the existing main import adapter JS/CSS that the previous build list omitted.

Physical Android/iOS memory and browser differences cannot be verified here. Low-resolution/rotated OCR accuracy is not guaranteed; field review remains mandatory. Engine loading has a 30-second deadline; recognition has a 90-second deadline. Catalog expansion is a separate next step. No claim of perfect OCR or exhaustive physical-device testing.

## Asset provenance

Tesseract.js 7.0.0 and tesseract.js-core bundled runtime; Apache-2.0 licenses retained in vendor/ocr. English and Simplified Chinese traineddata from naptha/tessdata 4.0.0_fast. Resources are fetched only from the same origin; no default CDN paths are used. CSP permits WebAssembly compilation, not general JavaScript eval.
