# AG reading aid release (170.16 assets)

UI-only bilingual equipment reminders, section reading notes and date-output display. No master, export renderer, calculations, prices or permissions modified. No AI or legal-validity assessment.

Source: embedded company master 03.09.2026. Notes cover chapters 1–20, Schedule I, signing and cover. Edited sections show an applicability warning; overrides must be reviewed by company personnel. This is not a complete translation or legal approval.

Important: 2.4 late-interest/2.5 notice timelines and chapter 6 termination wording are not conflated. Cancellation 3.2 refund description remains conditional on company approval and original criteria. Company approval required before treating summaries as customer-facing commitments.

Referenced chat `Agreement日期排版检查` (6ab4aeb7-7a80-83ec-a8ce-5d2ad3217d6b): available five turns cover GitHub Pages asset/path deployment, not a date-format decision. Existing long-date formatter retained; input locale display and generated agreement date are displayed separately. Normal date and leap-date unit tests pass.

Tests: bilingual section applicability, legacy LV reminder, CN/EN desktop/mobile original/custom actual Word/PDF regression and commercial desktop/mobile selection/export tests. Explanations are not in draft snapshots or export values.

Final release check, 2026-10-05: user approved production after final testing. Immutable candidate https://68c284b5.spower-internal.pages.dev passed explanation-dialog checks at 1440 and 390 pixels, including language switching, retained expanded sections, one shared notice and no horizontal overflow. Residential regression passed all four viewport/language combinations; commercial regression passed both viewports and all 117 catalog selections. Actual original/custom Word and PDF downloads succeeded and PDF preview bytes matched downloads. Main-entry smoke reported no page errors. Residential original PDFs and the actual Word render were 18 pages. Commercial custom browser PDFs were 16 pages and actual Word render was 18 pages, consistent with the existing disclosed reflow behavior. Desktop/mobile Word package parts matched. Representative Word/PDF pages were rendered and visually inspected; reading-aid content was absent from the PDFs. Export templates, renderers and calculations are unchanged from production base 8a58b49.
