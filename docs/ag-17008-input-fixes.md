# AG 170.08 input extraction fixes

Base: main d2e57a998f7a6ee2a28e912ebccb8d0bb7a17710 (commercial release 73bb33d is its parent).

## Behaviour

- Parse whole quantity tokens; signed, fractional, ranged, spaced and nonnumeric quantities need review instead of importing a numeric suffix. Battery quantities use the same guard.
- Parse complete amounts with conventional comma/space grouping, explicit European grouped decimals and the retained OCR comma-decimal convention. Ambiguous or malformed amounts do not fall back to a partial value or an equipment price.
- Explicit totals may have their amount on the next line; System Price is supported. Commercial equipment amounts never determine the contract total. Blank PCS catalogue rows preserve the residential path.
- Missing confirmed totals show the current form amount in the import review. Applying equipment fields preserves that amount; acknowledgment remains mandatory. Nothing is cleared automatically.
- Join model codes split at a hyphen. Source evidence includes continuation lines and quantities. Multiple panel rows, repeated commercial equipment rows and mixed micro/string types require manual mapping.
- Retain accessory amounts independently, support other numeric SBDU model labels and split accessory prices, and preserve original/custom Word/PDF export paths and confirmations.
- Refresh script versions on standalone and embedded AG entry points.

## Verification

- `node scripts/qa-ag-import.mjs`: existing residential/local extraction fixtures pass.
- `node scripts/qa-ag-commercial.mjs`: existing commercial and mixed-equipment fixtures pass.
- `node scripts/qa-ag-input-boundaries.mjs`: 41 boundary checks pass, including identical Panel rows, repeated battery/generic inverter rows, Unicode minus, separate RM/amount lines, inline equipment prices and explicit SST-inclusive totals.
- `node scripts/qa-ag-input-review.cjs` (jsdom dependency): acknowledgment required, no writes before confirmation, missing-total reminder/preservation, cancellation and stale-review rejection pass.
- `node --experimental-vm-modules scripts/qa-ag-input-exports.cjs` (jsdom, jszip, pdf-lib and @napi-rs/canvas dependencies): real DOCX and PDF files pass the application's Word/PDF content checks. Mixed equipment produces 17 PDF pages; long unbroken model text plus edited clauses and notes produces 18 pages. All extracted text lies within page bounds. Every page was reviewed as contact sheets, with a full-size review of the long equipment page. No PDF renderer or company master change was required.
- `git diff --check` and JavaScript syntax checks pass.

The initial 33-check run used jsdom/Node because a browser download failed. The release continuation now also uses actual headless Chromium. `scripts/qa-ag-release-browser.cjs` covers desktop/mobile, Chinese/English, residential and no-battery cases, real original/custom downloads, previews, drafts and long customer-specific text. `scripts/qa-ag-release-commercial.cjs` covers real commercial Word/PDF downloads, String plus Hybrid, PCS/SBDU/RSD, both export cancellations and preview/download byte identity at both widths. See `docs/ag-17008-release-qa.md` for evidence and remaining limits. The Node-only hex API shims remain confined to the original Node verification script.

## Remaining boundaries

The form still has one Panel model/quantity pair and a main plus additional hybrid inverter slot. Multiple product rows are not summed or silently mapped into these slots. Model reconstruction only joins line breaks at an explicit hyphen; other ambiguous splits still require review. Missing fields leave existing form values unchanged after explicit import confirmation. PDF/image *import* remains under maintenance. Custom PDF export reflows text and can change page counts/spacing; it is not an exact Word-layout conversion. Unsupported fonts and special Word structures retain their existing errors.
