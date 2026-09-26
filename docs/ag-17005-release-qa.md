# AG 170.05 release verification

Status on 2026-09-27: preview verified; user explicitly authorised production release after supplying a downloaded original PDF for inspection. Deployment completion is tracked separately.

Preview: https://8114dfda.spower-internal.pages.dev/agreement/
Code commit: 6853a06, isolated from production 98d4f44. No staging AI configuration, quotation/calculator code, company DOCX master or original PDF template changes.

## Verified

- Invoice extraction fixtures pass: multiline equipment, quantities, battery units, contacts separated from saved agreement data, dates, no-battery, total versus balance, conflicting totals/capacities.
- Custom export requires two separate unchecked acknowledgements. First shows the actual paragraph changes; second explains responsibility and browser pagination. Cancellation does not export.
- Deployed preview generates the short custom fixture as 17 PDF pages. Restoring the edited paragraph switches back to Company original and generates 18 preview pages. No browser error logs in this deployed flow.
- Previously downloaded real browser outputs were inspected again on 2026-09-27. Short custom PDF: 17 pages, SHA-256 `4a819dbbb8d078afcdf0910fd774adfb2272c75d2e7c714295e106b833feb079`. Long custom PDF including Schedule I: 19 pages, SHA-256 `b9ed25e9b10209cc089b56283e2a927c24b51cac5a056805d986972c153b2cc5`.
- Both downloaded PDFs contain all nonempty paragraphs from their corresponding generated DOCX and have no text outside page bounds. Prior visual contact-sheet inspection covered every page. Preview/direct download and desktop/mobile preview download pairs had matching bytes.
- Prior 390 px mobile tests covered confirmation sizing and 19-page preview. Short desktop windows now allow independent scrolling of the export sidebar.
- Beta label/test banner removed, bilingual responsibility and layout notices added, update notes included.

## Download evidence and release decision

Fresh automated download events did not complete in the current in-app browser, on both localhost and the deployed HTTPS preview. This is NOT recorded as an automated download pass. The user subsequently supplied an actual downloaded original PDF: all 18 pages rendered, no text exceeded the page bounds, and pages 3-15 and 18 were pixel-identical to the bundled master. Its custom-clause export was not established by this file; custom evidence remains the previously downloaded and inspected short/long samples. The user then explicitly requested release of the current version. Preserve this distinction in release claims.

The user confirmed keeping the supplied battery `KW` text. The parser already preserves the source unit and does not silently convert it.

The localhost server had also stopped after session interruption; its failed PDF-module load was not a product regression and the deployed preview loaded all 18 original pages successfully.

## Boundaries

Custom PDF is a free browser-paginated rendering of the edited Word content, not a Word-to-PDF conversion or an exact-layout promise. Page count and spacing may change. Original PDF remains fixed-layout. Word retains the master package structure. Unsupported custom characters produce an error rather than silently dropping text. Tests use fictitious customer data only.
