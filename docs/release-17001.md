# Release 170.01 — source recovery and AG form

## Provenance

- Base: Git main 0f7b47a (latest instalment rates, 2026-09-22).
- Recovered UI: release 170, https://87771a07.spower-internal.pages.dev (2026-09-21).
- All 57 recovered-package files matched the immutable deployment before merge. The source package was previously deployed independently and absent from Git main, explaining why a later Git-based release lost that UI.
- Three-way merge against 0ed9108: preserved current AG edits, combined update notes, and reconciled asset/cache versions. instalment/ is byte-for-byte unchanged from current main. Official Word/PDF template files are unchanged.
- New cache: spower-flow-20260923-17001b. Changed shell and PDF/UI assets have new query versions. Build now includes every restored flow/auth/customer-workspace asset. Final live verification found duplicated precache requests inherited from release 170; deduplicating the combined shell/PDF list fixes worker installation rather than silently leaving the previous cache active.

## Verification

- Syntax checks cover external JS and embedded classic scripts.
- AG: four exports on 1440/390px, CN/EN, empty/SP invoice; 18 PDF preview pages, optional invoice and remaining required-field guard; language switching retains entered data.
- Output: no Word placeholders/highlights. Empty-invoice desktop/mobile PDFs pixel-identical; invoice changes leave other 17 pages unchanged. Real Word conversion of the empty-invoice fixture remains 18 pages.
- UI: QA-only mock identity/database, no production records written. Home language cycle, desktop/mobile customer workspace, tools opening/Escape, AG fields and instalment custom 12000/12/0 calculation pass. Screenshots reviewed after intro/route animations settle, not just after DOM mounts.
- 1440/390px: zero document overflow; no captured pageerror. Third-party AI generation, real Firestore writes and every low-frequency tool export are outside this recovery regression.

## Release discipline

Build with `node scripts/build-internal-site.mjs`. Deploy only its `internal-site/` output, never an older independent package. Commit restored source and AG fixes together; compare origin/main before merge and verify production asset hashes afterwards using `node scripts/verify-internal-release.mjs <deployment-url>/`. This compares exact committed bytes with the Git-built deployment and checks that the local tested build differs only by Windows line endings where applicable. No QA mock or qa-artifacts files belong in the output.

Do not deploy custom clause editing until both outputs use edited content and pagination has been verified. The independent AG route is not implemented in this release.
