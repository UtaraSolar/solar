# AG Beta 170.03

## Scope

- Customer-specific plain-text editing of all populated agreement paragraphs, including cover, signing and all Schedule I rows. No company master overwrite.
- Source-package Word export with unchanged styles, numbering definitions, table/paragraph structure and unrelated ZIP parts. Natural pagination is delegated to Word, not a second layout engine.
- Bilingual entry acknowledgement and export confirmation; cancellation produces no file. Warnings require company-authorised review and user responsibility for confirmed changes sent to customers.
- Dynamic form paragraphs are explicit text overrides once edited. Reset reconnects to the current form. The UI warns about repeated facts and later form changes.
- Custom PDF/preview disabled; review the Word output and save as PDF in Word. Standard 18-page Word/PDF remains available. No contract watermark inserted.
- Local data checks and bounded text-PDF import, with review-before-apply. No cloud AI, no uploaded customer data, no invented confidence scores. Invoice optional; kWp advisory, not forced.
- Updated independent/main release notes and service-worker version. No quotation, calculator, auth or Firestore changes.

## Verification

- 50 inline scripts syntax check.
- Desktop 1440 and mobile 390: bilingual state, drafts, reset/import, equipment choices, capacity rounding, real Word/PDF buttons, same preview/download bytes, Schedule I fully editable, entry/export cancellation, no overflow or runtime errors.
- Custom fixtures: unchanged, short, long, multiline, deleted and every paragraph changed. Exact untouched paragraphs and ZIP parts; original run/paragraph/table/section properties retained.
- Microsoft Word opened and exported all six fixtures. Standard/short/multiline/deleted 18 pages; long/all-text 19 pages. Every page visually reviewed; no blank pages. Existing master page/row splitting retained, not rewritten.
- Local PDF import: actual text PDF, cancellation, apply, scanned/empty fallback; no external requests. No real customer writes.
- Main-site AG regression and service-worker cache install.

## Not included

Cloudflare AI calls, online Word-to-PDF conversion, template uploads and shared master management are not enabled by this release. Existing experimental hand-laid custom PDF files are excluded.

AI Phase 1 policy agreed separately: default no login; a Super Admin-only server-enforced control can later require staff login for AI, without restricting manual AG. Requires backend authentication/rate caps, verified billing constraints and separate tests before activation.
