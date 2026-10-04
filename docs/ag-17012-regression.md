# AG 170.12 regression

Scope: AG residential/shoplot/factory imports and exports only. Unchanged quotation/calculation, account and pricing logic. Random software inputs do not certify electrical compatibility.

- 114 catalog entries / 798 recognition cases passed.
- 600 seeded random inverter/battery/PCS combinations passed, including no battery and 1–8 batteries.
- 41 abnormal-input boundaries and commercial import regression passed.
- Desktop/mobile (1440/390), CN/EN original exports, no battery, long custom clauses, draft/reset, two confirmation cancellations, preview/download bytes passed.
- Local PDF/OCR rotation/cancel/encrypted/oversize/malformed/resource/privacy checks passed desktop/mobile.
- Five fictitious scenarios each exported Word/PDF desktop/mobile: residential LV battery, factory RSD, shoplot micro+PCS+two batteries, mixed commercial, mixed commercial+eight batteries.
- Visual export review found duplicate micro PCS; removed inline PCS when a separate quantified PCS row is present, retaining legacy unquantified residential path.
- Retain explicit PowerBrick LV/HV suffix and KW spelling; recognise explicit `Grand Total including SST` without treating accessory amounts as totals.
- Company original PDF remains 18 pages; commercial/custom PDF reflows naturally and retains two Schedule I pages for tested inputs. Custom PDF is not a Word-layout-identical rendering.
- User PDFs used read-only for layout reference; all test identities fictitious; no AI calls or real customer writes.

Production asset comparison: main index matches; instalment, AI JS/CSS and board JS differ only by CRLF/LF, not content. Latest production source 15c56dc; branch contains origin/main without rewriting history.
