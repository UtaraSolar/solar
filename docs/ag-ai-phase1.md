# AG AI Phase 1 - implementation boundary (2026-09-25)

User-supplied blueprint is a proposal, not permission to rewrite business rules.

## Confirmed

- Cloudflare Workers AI first, no paid provider integration or plan upgrade.
- Public AI use by default. Add an admin control to require employee login later; only a server-verified Super Admin may change it. Manual AG remains usable without login.
- Invoice number stays optional. Capacity suggestions respect rounding and do not force changes.
- AI extracts/explains; it does not silently edit contractual facts, calculate prices, change payment terms or approve a contract.
- Explicit consent before any customer content leaves the device; no raw document/prompt logging or persistent AI transcript.
- Local rules and text-PDF import implemented in 170.03; these are labelled local, not AI.

## Next implementation gate

1. Confirm the Cloudflare Workers plan and enforce free-only usage: Free allocation is finite, and Paid overage can bill. OAuth deployment access is present, but account subscription read returned authentication error. Do not infer plan from deployment permission.
2. Implement bounded per-client and account-wide limits, short input/output limits, timeouts, a kill switch and manual fallback; never automatically switch to paid providers.
3. Persist AI access policy separately from broad `/settings/{doc}` grants, which currently allow Vice writes. Authenticate Super Admin using trusted Firebase identity and server-side `admins/{uid}`, not browser role flags. Require server enforcement for each AI call.
4. Cloudflare adapter with schema-validated, evidence-backed extraction. Do not display model self-reported percentages as calibrated confidence. Source documents are untrusted data, never instructions.
5. Local PDF text extraction first; scanned PDFs need a separately tested image/OCR path. Offer per-field source review and explicit application; cancellation leaves the form untouched.
6. Model review uses only needed de-identified equipment/check data. Name/NRIC/address consistency checks stay local where possible.
7. Test unauthenticated access in public mode, disabled/expired identities in staff-only mode, non-Super policy-write denial, malformed output, quota exhaustion, timeouts, input injection, and unchanged manual Word generation.

## Official references checked

- https://developers.cloudflare.com/workers-ai/platform/pricing/
- https://developers.cloudflare.com/pages/functions/bindings/

As of lookup: Workers AI includes a daily free allocation; Workers Paid may charge overage. This is not a guarantee that the connected account is on Free or has unused allocation.
