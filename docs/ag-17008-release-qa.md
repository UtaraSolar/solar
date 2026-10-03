# SPOWER AG 170.08 release verification

Date: 2026-10-04 (Asia/Kuala_Lumpur).
Base: current main `d2e57a998f7a6ee2a28e912ebccb8d0bb7a17710`.
Original repair: `def88cdc956334e8f931c74fccfc116e6ab215aa` on `fix/ag-input-boundaries-17008`.

## Scope and preservation

Only AG import parsing, review notices, the emergency main AG import adapter, cache versions and release/QA records change. Company Word/PDF templates, clause definitions, original/custom renderers, quote/calculator logic and credit-card fee updates remain unchanged. The final Git tree is based on the full upstream fix tree, retaining all unrelated and binary files. The local checkout was created in a new directory; no existing user work was reset or overwritten.

String is available as a main inverter type. A simultaneous additional Hybrid has a separate model/quantity pair. Their customer-specific output is retained in Schedule I. Accessory prices never calculate or replace the contract total. Multiple/repeated equipment rows remain subject to manual review; the form does not represent an arbitrary equipment list.

The emergency main form now requires explicit import acknowledgment. When imported fields cannot fit its older commercial schema, it blocks applying that import and links to `/agreement/`. Per user direction, only main loading/link/confirmation smoke checks are required; main export/draft workflows are not fully reaccepted in this release.

## Completed local verification

- Existing residential/import and commercial fixtures pass; 41 boundary checks pass. Whole signed/fractional/ranged quantities, malformed amounts, equipment prices, missing totals, duplicate Panel/battery/inverter rows, mixed types, split model/quantity/RM/amount lines and SST-inclusive totals are covered.
- jsdom review checks pass: no write before acknowledgment, cancellation, missing-total reminder and old price retention, rejection of stale review results.
- Real Chromium at 1440 x 900 and 390 x 900, each in Chinese and English: residential import, cancel without mutation, invalid quantity/amount review, multiple-device warnings, old price retention, no-battery clearing/export, save/load draft, original Word/PDF download and original preview byte identity pass. Four contexts report zero page runtime errors and no horizontal overflow.
- Commercial Chromium at both widths: split Panel description, String, optional Hybrid, PCS/SBDU/RSD, blank/X placeholders, bilingual switching, draft restore, changed quantity invalidation and reset pass. Real Word/PDF downloads succeed and application text checks pass. Both custom confirmation cancellations prevent download; custom PDF preview bytes equal the corresponding downloaded file. Zero page runtime errors and no horizontal overflow in these contexts.
- A long unbroken inverter model, long shoplot equipment notes and an explicitly edited test-customer paragraph produce actual custom Word and PDF files after two confirmations. PDF preview equals download. This tests the existing custom path; it does not change the company clauses.
- Downloaded DOCX packages are opened and checked for customer/system/equipment values. Representative original, mixed-commercial and long-custom DOCX files are also rendered through LibreOffice and all-page sheets inspected. Original and ordinary commercial Word each render as 18 pages; the extreme long-content Word renders as 20 pages in this renderer.
- Original/no-battery PDFs have 18 pages; ordinary commercial custom PDFs have 17; the long custom PDF has 18. Actual PDFs are opened, text inspected and page bounds checked. Representative all-page renders and full-size Schedule I pages show no clipped equipment text. Page counts depend on content and renderer; 18/19 pages are not promised.
- Main emergency entry loading/link and synthetic confirm-before-write smoke passes without page runtime errors. No authenticated roles or live permissions were exercised, and no AI gateway was called.

## Cache and deployment status

AG extraction/review/workspace scripts use version 17008. Main adapter and its styles use 17008. Main worker registration/cache moves to `spower-ag-17008-20261004`, retaining its existing network-first navigation and agreement exclusion. Standalone does not install a new worker. Live preview/production checks are recorded below only after deployment succeeds.

Status: published. Functional merge commit: `b156c0ac3dcd0c1798da8fa3f388526e28242f9b`. Cloudflare Pages reported a successful production deployment (`83c6810c`). The tested branch preview was https://4facdc90.spower-internal.pages.dev at `b9ab1782c9639e12e20fa33096f108c3283b8de1`.

The preview passed actual desktop/mobile commercial Word/PDF downloads, both confirmations/cancellations, bilingual switching, draft restore, no runtime errors/overflow and preview/download byte identity. Production https://spower-internal.pages.dev/agreement/ and the main entry returned the new version; downloaded HTML/script/cache markers match 17008. Main emergency link: https://spower-internal.pages.dev/#t1 .

The user explicitly assigned post-release reinspection to their dedicated reviewer and defined this round complete after publishing. No full production acceptance, real permission testing or physical-device acceptance is claimed. The live worker file/version was checked; full worker installation/offline behavior was not accepted in this environment. This documentation-only publication record is synced to main; it does not change the verified application files.

## Limits

These checks use headless Chromium, not physical iOS/Android devices or Microsoft Word. Main full acceptance was waived by the user. Real authentication/role permissions and optional AI availability were not tested. Ambiguous non-hyphen model splits and multiple same-type devices still require manual mapping. Original PDF font restrictions remain. Custom PDF reflows and may have different pagination/spacing from Word; user-confirmed edits apply only to the current customer. PDF/image import remains disabled pending a separately validated local extraction/OCR workflow.
