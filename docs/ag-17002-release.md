# 170.02 - Independent Agreement Beta

Authorisation: user requested publication on the production website for testing,
with a Beta tool entry like the instalment calculator and a sales responsibility reminder.

## Scope

- New `/agreement/` independent bilingual workspace and main-site tool entry.
- Presets show one selector; manual input appears only for custom equipment.
- Panel wattage x quantity / 1000 capacity advice, including rounding; never overwrites the user's capacity without clicking Apply. No quotation/calculation-engine changes.
- Battery quantities such as `2`, `2 unit` become `2 UNIT` in both outputs. No battery clears its model and quantity.
- Sales review reminder above exports; confirmation per data snapshot before generation. No reminder or Beta watermark inserted into company contract text.
- Shared existing AG field mapping, parser, validation and original DOCX filling. PDF preview/download same Blob. Original fixed-template PDF preserved.
- Local drafts and clause comparison only. Custom export disabled; experimental custom renderer excluded from deployed assets.

## Verification

- Standalone browser checks at 1440 and 390: bilingual state, selector visibility, custom/preset restoration, no battery, optional kWp advice, rounding tolerance, confirmation cancellation, real Word/PDF downloads and exact preview/download bytes.
- Existing main-site exports in 4 desktop/mobile/language/invoice combinations; 18 PDF pages.
- Microsoft Word renders selected long-model fixture to 18 pages; original OOXML formatting unchanged. Desktop/mobile DOCX package parts identical. `UNIT` checked in Word-rendered and generated PDFs.
- Main home/customer/tools/AG/instalment mock-data regression: no overflow or runtime errors. No real CRM writes.
- 50 inline scripts and service worker (37 unique cache assets) checked.

## Not released as functional

Same-DOCX online PDF conversion, temporary DOCX import, shared Super Admin template publication and rollback. Do not claim that the retained fixed-template PDF is already DOCX conversion.
