# Agreement master preservation - revised acceptance gate

Source: user-linked discussion "修复 Word 分页问题", reviewed 2026-09-24.
Updated 2026-09-26: the user explicitly approved a separate free browser-paginated custom PDF, with layout warnings and two confirmations. This exception supersedes the earlier custom PDF gate below, not the original export path.
No production deployment or master publication is authorised by a test-branch build.

## Invariants

- Keep one agreement engine and two entry points: main site and direct `/agreement/`.
- Standard mode retains the existing approved company DOCX and fixed 18-page PDF.
- Custom Word starts with the exact company DOCX package. Change only confirmed fields/clauses. Optional custom PDF reads that same edited package and uses browser pagination; it is explicitly not a Word-identical rendering.
- Preserve original logo, fonts, margins, headers/footers, tables, section structure and signature areas. Custom text may naturally change pagination. Diagnose empty-page boundaries without globally removing page or section breaks.
- Custom PDF content comes from the same filled/edited DOCX XML. Preview and download use identical resulting PDF bytes. Original fixed PDF is not used as a substitute for edited content.
- No Beta/test/review stamps are added to customer outputs. In-app custom PDF warnings explain that page count, breaks and spacing can differ; Word remains the choice for company Word formatting.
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
The user selected free local browser pagination for custom PDF instead of a paid conversion service. DOCX retains company formatting. Never send agreements to an arbitrary conversion endpoint.

## 170.03 implementation

The standalone bilingual form, shared validation/fill engine, local draft handling, clause comparison/reset and original exports are retained.
Custom Word export patches only visible text tokens inside the existing DOCX package, preserving runs, properties, paragraph/table structure and unrelated ZIP parts. All text sections including Schedule I are editable. A paragraph containing form variables becomes an explicit text override; the UI warns that later form changes do not update that overridden paragraph. Reset reconnects it to form data.
Entry and export confirmations require user acknowledgement and company-authorised review. This is not automated legal approval. Custom PDF and preview stay disabled; staff review Word and save PDF in Word. The old hand-laid PDF experiment is excluded from the deployment.
Local checks and PDF text extraction do not use AI or upload documents. Scanned PDFs explicitly fall back to manual/main-site OCR. Invoice remains optional; capacity differences are advisory with rounding tolerance, never forced.
Template import, shared master storage, authorised publish/rollback and audit logging are not implemented yet.

## 170.05 implementation

- Remove standalone Beta badge/yellow notice. Keep sales responsibility guidance and actual signatory-authority requirements distinct.
- Both custom Word and custom PDF require an unchecked change-review checkbox, then a separate unchecked responsibility/layout checkbox. Cancel produces no file. Confirmation is repeated for each export; data changes during confirmation invalidate it.
- Custom PDF is local and free; no AI or conversion API. It reads the same edited Word package, embeds company fonts, wraps long content, flows tables and retains all edited cover/section text. Unsupported font characters fail with an explicit message, not missing glyphs.
- Original PDF template and DOCX assets remain unchanged; no pricing engine or company master publication changes.
- Local Invoice parser recognises separated inverter/battery models, quantities, multiline addresses and labelled totals. Ambiguous totals/capacities remain for review; battery kW is not silently rewritten to kWh. Phone/email are review-only, not stored in drafts or forced into unrelated master fields.
- Staging AI work is excluded from this release. Parser and document exports do not depend on AI availability.
