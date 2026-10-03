# AG PDF and screenshot import research

Date: 2026-10-04 (Asia/Kuala_Lumpur). Research only; no import feature was enabled.

## Observed application paths

Standalone PDF/image import is explicitly disabled as maintenance. The existing local PDF.js libraries already power preview and output text checks. The emergency main's disabled OCR path uses CDN Tesseract.js and previously applied results directly; that path must be connected to the reviewed import flow before it is ever reopened. It is not an accepted production import path.

## Tests and supplied reference

The supplied commercial proposal is 15 pages with most useful quotation content rendered as images. Its equipment page cannot be recovered adequately from its sparse PDF text layer. It requires OCR of a selected page rather than simply calling PDF text extraction on the whole proposal. The page includes a filled String inverter, an empty optional Hybrid row, blank battery, X placeholders, RSD and a separate final SST-inclusive total. No customer identity was placed into QA fixtures or sent to an AI service.

A synthetic searchable quotation was extracted in a real browser using the repo's PDF.js `getTextContent`. Line endings were retained. The AG parser kept the final total and RSD quantity, rejected fractional/negative inverter quantities and preserved separate equipment types. `scripts/qa-ag-import-research.cjs` records the exercise; its synthetic input files are temporary QA artifacts.

A synthetic screenshot was read locally using system Tesseract 5 with English data. Quantities and total survived, but one model code's digit `0` became letter `O`. The parser correctly refused 1.5 and -2 quantities in that OCR text. This is evidence that model accuracy requires source review, not evidence that browser OCR or Chinese OCR is ready. Browser WASM loading, Chinese language packs, low-resolution/rotated images, encrypted PDFs and multi-column reconstruction were not accepted in this research.

## Recommended implementation sequence

1. Accept a local file, inspect PDF page count/type, and let the user choose the quotation page. Enforce size/page/pixel limits, cancellation and worker cleanup; do not OCR all 15 proposal pages automatically.
2. For searchable PDFs, reconstruct rows from text coordinates and line endings; preserve page and row evidence. Detect images/sparse text and ask before local OCR. Do not flatten a table into a single string that merges model, quantity and amount columns.
3. Render selected scanned pages and screenshots locally, then use locally hosted OCR worker/WASM/language assets. Preserve the image crop beside its text, including low-confidence and 0/O, 1/I, hyphen and amount discrepancies. Phone memory/loading need their own tests.
4. Put extracted text into the same `AGImportModel` and `AGImportFlow` review. No automatic form write. Missing totals retain the current value, and duplicate equipment must remain manual. The final SST-inclusive total is distinct from item price, cash discount amount and SST line.
5. Validate the browser OCR pipeline with synthetic and identity-redacted fixtures, desktop/mobile/bilingual layouts and real exports before enabling the button. AI remains optional and requires its own consent/permission path.

Primary references: PDF.js API https://mozilla.github.io/pdf.js/api/draft/module-pdfjsLib.html and examples https://mozilla.github.io/pdf.js/examples/ ; Tesseract.js project scope https://github.com/naptha/tesseract.js (does not directly support PDF input) and image formats https://github.com/naptha/tesseract.js/blob/master/docs/image-format.md.
