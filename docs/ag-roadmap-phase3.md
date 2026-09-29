# AG Phase 1–3 review build — 2026-09-27

## Production acceptance complete — 2026-09-29

- Corrected release deployed as `32f27f69-2741-4b9e-a24f-47994125b31e`; Git source `e6f3b29` was pushed by fast-forward to origin/main. Git-triggered production deployment `29d56ea2-9404-4ab7-b2da-80f498b63093` carries the same release. All 83 build files matched after normalising Windows/Git text line endings; binary assets matched byte-for-byte. No content drift found.
- Repeated the production browser suite after Git deployment: both 1440px and 390px passed with zero page errors. Actual original/custom Word/PDF downloads, preview-byte equality, input/output corruption checks, bilingual flow, 740W selection/export, source reset, consent/cancel and unavailable-AI fallback passed. AI calls in this suite are mocked and do not consume production quota.
- Production real-provider smoke returned a grounded human-review response. In the signed-in Chrome session, Super Admin statistics loaded real production counts with no error console logs; no policy or role changes were saved. The real AG equipment-text consent dialog was verified after the CSP fix, followed by one synthetic equipment-only request. The tab was no longer available at final follow-up, so do not claim a second visual inspection of that request's returned dialog.
- Downloaded 740W PDFs contain the expected model on page 17, retain 18 pages and render identically across desktop/mobile on every page. Schedule I was visually inspected for clipping/overlap. The company Word/PDF master assets, generation core, fixed PDF export and instalment tool have no diff from the prior production baseline.
- Production AI metadata readback: 3 succeeded requests / 1800 conservative units on UTC 2026-09-28; this is gateway-wide usage, not all necessarily this audit and not actual Cloudflare neuron billing. Defaults remain extraction on, login not required, not paused. No quota reset, paid fallback or customer write was performed.
- Public update notes contain 170.06 and the 740W addition; 720W is retained. Final artifacts: `qa-artifacts/phase3/production-report.json`, `production-assets.json`, `production-gateway.json`, `740w-1440.pdf`, `740w-390.pdf`. Existing rollback baseline is retained.

## Production rollout preparation — 2026-09-28

- First Pages rollout `350ce82c` (source `aa09733`) matched all 83 built assets. Post-deploy browser testing caught a production-only CSP omission: the AI host was missing from connect-src, so the browser correctly blocked requests before consent. Added the exact production host (no wildcard), a regression assertion and diagnostic capture; no consent bypass or data transmission occurred in the failed test.
- User requested adding Trina TSM-NEG21C.20 (740W) without deleting (720W). Added to both AG catalogs, versioned the catalog request and retained manual capacity/pricing. Local desktop/mobile tests passed: both presets present, language toggle preserves 740W, 16 panels suggest 11.84 without forcing it, and downloaded Word/PDF use the chosen model. Existing original/custom flows passed again.

- User authorised production deployment. Latest Pages baseline `6e62a095-dd5e-4435-8e89-2f857d3f8cb4`, source `2341524`, is the rollback target. Ten critical production files matched that Git baseline, including both master assets, generation code and instalment page; origin/main also matched before this release.
- Production Worker `spower-ai-gateway` and D1 `spower-ai-quota` are separate from staging. Migration 0001/0002 applied, secret provisioned through stdin (not recorded), exact production origin only. User-approved initial policy: extraction on, no login required, not paused. Staging policy/usage were not reset.
- Production gateway smoke passed: public status/CORS, anonymous admin denial, foreign-origin denial, one real synthetic equipment extraction requiring review. No customer identity was sent. `qa-artifacts/phase3/production-gateway.json` records evidence; quota reservation is retained.
- Re-ran local parser, 11 gateway tests, 10 extraction tests, 50 inline scripts, production config/types/dry-run and real Chrome desktop/mobile document workflows. All passed. Test provider calls in the browser suite are mocked; the production gateway smoke above is real.
- Frontend selects production only at the exact official origin; named preview/local origins continue using staging. Main update notes and service-worker cache advanced to 170.06. Production Pages post-deployment checks are still pending at this checkpoint.

Scope: manual generator stability → local text import → source/form/output checks → optional Workers AI equipment extraction. PDF/image import stays visibly disabled until Phase 4. Main-site quotation/calculator algorithms are outside this release.

## Implemented flow

- Local import retains field evidence in page memory only. Per-field choices, conflict detection and unchecked acknowledgement precede form changes. Raw pasted text and AI results are excluded from saved/exported drafts.
- Capacity is a suggestion with rounding tolerance; Invoice Number remains optional. Source battery units are preserved.
- Source/form differences appear before generation. Word checks inspect actual generated OOXML paragraphs; PDF checks extract actual bytes and compare dynamic paragraphs. Checks are explicitly text checks, not visual/legal approval. Custom clause edits are the expected customer-specific content.
- Output mismatch stops delivery; editing/reset/loading a draft invalidates prior checks and customer import context. Preview/download use the same checked PDF blob.
- AI receives only the explicitly reviewed equipment excerpt. Customer fields, contacts, addresses and amounts are processed locally. The excerpt filter is conservative and user-reviewed; it is not a guarantee of universal anonymisation.
- AI cannot calculate or enrich models. Strict output validation requires an exact source quote and evidenced values. Suggestions enter the same per-field review without automatic application.
- Backend reuses the existing isolated staging gateway and D1 quotas. New extraction policy defaults OFF. Public access defaults remain unchanged; server-verified Super Admin can enable extraction, pause connected AI, or require active staff login.
- Metadata-only statistics cover calls through this gateway, not other Cloudflare projects or Puter. Conservative reservations are not real account-neuron statistics. No paid fallback or upgrade.

## Review/release steps

Complete all implementation first, then test local parser, source/form state, real Word/PDF downloads, custom clauses, desktop/mobile and bilingual UI; gateway auth/policy/quota failures; staging synthetic-data extraction and actual download. Never deploy production merely because code builds.

Staging config reuses the previously provisioned gateway/database. Migration 0002 only adds extraction controls. The production hostname is disabled in the browser config until final release wiring and verification.

## Verification — 2026-09-27

- Local parser regression passed; 11 gateway/auth tests and 10 extraction/policy tests passed (mocked provider/auth where stated).
- Real Chrome download flows passed at 1440px and 390px: original/custom DOCX and PDF, original preview/download byte equality, source/form drift, deliberately corrupted output blocked, bilingual UI, no overflow, consent cancellation, AI suggestions not auto-applied, quota fallback and draft/source reset.
- Actual downloaded original PDF: 18 pages, no missing DOCX paragraphs or out-of-page text. Original cover/signing/Schedule I visually reviewed. Custom sample: 17 pages, no missing paragraphs or out-of-page text; all 17 pages reviewed as contact sheets. Custom pagination remains explicitly different from Word.
- Staging migration 0002 and gateway deployed. First migration attempt had a transient API authorization error; retry succeeded. Production Pages unchanged.
- Real staging AI: 3 synthetic requests, 2 rejected outputs then 1 successful grounded response after evidence-normalisation/partial-rejection handling. Successful output offered 6 fields and discarded 2 unsupported suggestions; no ungrounded value was applied. Reservations retained for all 3 calls (1800/2000 daily safety units), not reset or presented as actual Cloudflare billing/neuron usage.
- Anonymous policy update denied by real gateway (403). Extraction restored OFF after test. Existing require-login and pause settings unchanged. Fresh real Super Admin interaction remains to be checked through the preview; mocked-role tests do not replace that check.
- No customer records written, no raw paste/AI response logging, no paid fallback. Original master assets and calculator source untouched.

Review URL target: https://ag-phase3.spower-internal.pages.dev/agreement/ . Extraction starts in maintenance until a verified Super Admin enables it; today's staging safety budget cannot fit another 600-unit request. Local/manual generation remains available.

- Preview deployed as `0b17f42e` (alias `ag-phase3`), not production. Repeated real browser downloads at both widths against the deployed preview passed, including original/custom Word/PDF, main-site disabled OCR control and both translations. Evidence: `qa-artifacts/phase3/preview-report.json`. Provider calls in that browser suite remain mocked; real-provider evidence is separately recorded in `live-ai.json`.
- User flagged cover's `Customer Name & NRIC` / `NO. :` wrapping. Compared against the existing company-source Word render `../ag-pagination/qa-artifacts/pdf-source-clean.pdf`: the same wrapping and top-aligned combined name/ID are present in the source. No layout change made without agreement to depart from the master.

## Real signed-in/browser acceptance — 2026-09-28

- User explicitly retained the original cover name/ID layout; no cover or master asset changes.
- Actual signed-in Super Admin opened main-site Tools → Management → AI usage & controls. Real backend statistics loaded (not mock/local totals). Initial settings: paused=false, requireLogin=false, extractEnabled=true. These were left unchanged.
- Clicked save to inspect the confirmation, cancelled, refreshed and verified all three settings unchanged. Did not grant/revoke roles or save policies in this acceptance run. Real policy-write enforcement remains covered by the earlier server tests, not claimed as a new signed-in write test.
- Observed the daily reset from yesterday's 1800/2000 budget to today's 0/2000. Ran one live synthetic equipment-only extraction from the real Chrome UI with explicit consent. Returned suggestions were shown for review, not auto-applied. Kept the fuller local inverter/battery labels instead of shorter AI alternatives; confirmed seven equipment fields and checked all seven source/form matches. No customer identity or price was sent, no draft saved or CRM data written.
- Fixed misleading shared-dialog copy about saved source records in Chinese and English. Actual transient-source behaviour did not change.
- Refreshed real admin counts after the browser call: requests=1, succeeded=1, failed=0, reservedUnits=600/2000. Admin tab captured no error-level console logs. Closed the unsaved synthetic test tab; no browser draft or CRM record was saved.
- Preview copy-only update deployed as `5c48e52d`, alias `ag-phase3`; production untouched.
