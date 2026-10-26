# Mochi reunion — prepared release

Approved design: 13 seconds, original Mochi grey/white tabby with amber eyes, white Spower hoodie and black/gold crossbody bag. Lightweight 2D adaptation; no new 3D runtime. Wave → sunglasses up → laptop open/type/close → friends clink glasses → farewell. Character and text motion share the same normalized timeline.

Campaign remains 26–27 October 2026, Asia/Kuala_Lumpur; exclusive stop at 2026-10-28T00:00:00+08:00. Existing localStorage campaign key is preserved, so previously-seen visitors are not replayed. Cosmetic ?teamPreview=1 ignores seen/date without changing normal visitor records. No account permissions are granted.

Replace the prior team-return.js include, do not load both. The shared global guard deliberately prevents duplicate welcomes. No sound. Avoid visible controls, dismiss on user scrolling/resizing/input focus, hide for print, respect reduced motion, and clean up animation/listeners on dismissal.

Prepared branch only: no production branch has been moved. Main source was re-read before generating these two one-line entry changes. The externally hosted Tools Centre's production source and the separate ROI hosting source are not replaced by this branch. Do not publish an old tool tree to those origins.

Validation: seven timeline/identity/control assertions passed; browser QA confirmed phone-width layout and working close without altering an existing amount input. No business calculations, exports, authentication or customer records changed.
