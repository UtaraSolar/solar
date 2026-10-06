# Maintenance repair QA — local only, 2026-10-06

Production was not redeployed or modified during this repair.

Build: scripts/build-internal-site.mjs; localhost:18749 serves that allowlisted production artifact.
The local server substitutes maintenance states and disables the AI gateway, without changing production configuration or database.

Verified in Chrome through the browser tools:
- A: OFF hides the notice; customer input enabled.
- B: ON displays a small dismissible notice, not a full-screen lock.
- C: Continue dismisses the notice; virtual customer input can be filled.
- D: Reload retains dismissal for the same revision.
- E: 390px mobile viewport confirmed by innerWidth; no horizontal overflow; dismissal and reload passed.
- F: Desktop notice/dismissal/reload passed.
- G: Seeded old maintenance localStorage, failed endpoint, and cleaned local test caches: AG remained editable. Draft keys are not cleared by the repair.
- H: Actual old local Service Worker installed, then new Service Worker installed; dismissal/reload passed. This is a local reproduction, not inspection of every employee device's cached state.
- I: All browser checks used the built internal-site artifact.
- Failed endpoint and invalid configuration do not lock AG (browser plus fake-DOM unit tests).
- Browser error-log check returned no errors at the final clean-cache scenario.

Automated unit checks:
- scripts/qa-maintenance-client.mjs passed.
- scripts/qa-maintenance.mjs passed.
- scripts/qa-site-visits.mjs passed.

Not verified here: actual authenticated production admin state changes, AI requests, or a fresh full Word/PDF export regression. Their implementation files are not modified by this repair.
Approval is required before production deployment.
