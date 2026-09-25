# Agreement master preservation - revised acceptance gate

Source: user-linked discussion "修复 Word 分页问题", reviewed 2026-09-24.
This supersedes the custom flowing-PDF experiment as a customer-delivery path.
No production deployment or master publication is authorised by a test-branch build.

## Invariants

- Keep one agreement engine and two entry points: main site and direct `/agreement/`.
- Standard mode retains the existing approved company DOCX and fixed 18-page PDF.
- Custom mode starts with the exact company DOCX package. Change only confirmed fields/clauses; never recreate the agreement with HTML or hand-drawn PDF layout.
- Preserve original logo, fonts, margins, headers/footers, tables, section structure and signature areas. Custom text may naturally change pagination. Diagnose empty-page boundaries without globally removing page or section breaks.
- Final PDF must come from rendering the same filled DOCX; preview and download must use the identical resulting PDF bytes.
- Beta/temporary/version labels belong in the application, not the customer's contract body. Experimental stamped/reflowed PDFs are not approved customer outputs.
- UI language and contract language are separate; do not translate legal text when the user switches UI language.

## Temporary template import

1. Accept only bounded, validated `.docx` packages; reject macros, encrypted packages, unsafe relationships and decompression-limit violations.
2. Keep imported originals immutable with a SHA-256 identity. Import means local use only, never publish.
3. Detect highlighted/placeholder candidates, show context and propose field mappings; the user confirms every mapping. Do not infer payment changes or signatory authority.
4. Bind each draft to template hash/version and mapping version. Repeated fields use one confirmed value. No silent fallback to the bundled master.
5. Provide original-file download and a real renderer preview. Do not present cached DOCX page metadata as a measured page count.
6. Fill XML text spans while preserving runs/properties and all unrelated ZIP parts. Unknown mappings fail closed.

## Company master management

- Reuse trusted existing employee identity. Do not create parallel role claims in browser storage.
- Only a server-verified Super Admin may upload/publish/restore the company master; ordinary Admin and Vice roles must fail direct API/rule tests too.
- Immutable version objects plus a current-version pointer. Rollback changes the pointer, not historical files.
- Publish requires validated source, confirmed mapping, actual render preview and explicit confirmation; preserve an append-only audit event.
- Existing drafts/generated agreements stay bound to their original version. Avoid logging customer content or raw documents in audit events.
- The current generic `/settings/{doc}` rule permits Vice writes: master publishing cannot rely on a new document there without closing that overlapping grant.
- Last-super-admin protection needs a transactional server-side invariant, not only a disabled UI button.

## Missing infrastructure / user decision

This static project currently has no DOCX-to-PDF service. Local Microsoft Word COM can verify development fixtures but does not provide online conversion for colleagues' phones.
Choose an approved, access-controlled Word-compatible conversion service (with explicit customer-data handling/retention and cost approval), or deliver DOCX first and let staff export PDF in Word. Never send agreements to an arbitrary free conversion endpoint.

## 170.03 implementation

The standalone bilingual form, shared validation/fill engine, local draft handling, clause comparison/reset and original exports are retained.
Custom Word export patches only visible text tokens inside the existing DOCX package, preserving runs, properties, paragraph/table structure and unrelated ZIP parts. All text sections including Schedule I are editable. A paragraph containing form variables becomes an explicit text override; the UI warns that later form changes do not update that overridden paragraph. Reset reconnects it to form data.
Entry and export confirmations require user acknowledgement and company-authorised review. This is not automated legal approval. Custom PDF and preview stay disabled; staff review Word and save PDF in Word. The old hand-laid PDF experiment is excluded from the deployment.
Local checks and PDF text extraction do not use AI or upload documents. Scanned PDFs explicitly fall back to manual/main-site OCR. Invoice remains optional; capacity differences are advisory with rounding tolerance, never forced.
Template import, shared master storage, authorised publish/rollback and audit logging are not implemented yet.
