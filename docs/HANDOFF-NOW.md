# Handoff, current state (read this first)

Updated: 1 Jan 2027, 00:15. Background: `docs/HANDOFF-2026-12-22.md` sections 57 and 58.

**Who is working on the quotation centre now: Claude.** One party at a time per block. Codex starts only when Wei says so; then change this line, commit, and begin.

## 1 Jan 2027, 00:15: production 3.5.2
- Production is `ab0215d4` (before: `2971fbb0`, 3.5.1). Asked by Wei in chat after midnight; he said nobody was working.
- `release-version.js` also reloads once every tab opened before 00:14 (open pages of any version read this file every 2 minutes). To force a reload again: a new time and a new mark in that file. A reload loses what is typed but not saved in quotation and ROI.
- `festival/boot.js`: on 1 January the home page plays the countdown once more on each device (`spower:ny2027again`). `guide30.mjs`: the 3.0 tour button and its film are off (a `return`; take it out to bring them back). Files in `beta-v249/newyear-352/`. Beta still has the tour.
- Announcement "新年快乐！2027 报价中心大更新" published by Claude for Wei, important, all places, until 7 January.

## 31 Dec 2026, 23:30: production 3.5.1
- Production is `2971fbb0`, 3.5.1 (before: `64c20a38`, 3.5.0). Wei said yes in chat at 23:10. Only the agreement long-name fix (`beta-v249/ag-long-text/`) and the version files. Checked live with the 2026 and the 2027 edition; a short agreement is the same on all 18 pages. Beta stays `16ebe377`, it already had the fix.

## 31 Dec 2026, evening: production 3.5.0
- Production is `64c20a38`, version 3.5.0 (before: `ab658477`, 3.4.0), released on Wei's words in chat ("可以 直接做到上正式版"). Beta is `16ebe377`. To go back: redeploy `ab658477`.
- In it: panel choice, micro inverters (home), battery choice (commercial), and the new third kind "自由组合 / Free mix": any panel, inverter, battery and extra of the price list without a bill, and a search by budget or kWp. Look-up only: no PDF, no records, a text to copy. Not in it: the agreement long-name fix.
- `free-ui.mjs` (page, no amounts) and ops `free` and `find` of `spower-price-ci-panel` (signed-in approved names only; colleagues see part prices only while the owner's price list is open to them). `desk.mjs` and `_worker.js` of both sites now point to `spower-price-ci-panel`; `spower-price-ci-next` and `-beta` are unchanged, kept for going back.
- Six Huawei MAP0/MB0 models have no company price in the list: total shown, commission and discount not.
- `ci/free.mjs` and its test are private and not in this repository.
- Not tested with a real sign-in: the free mix and the micro inverter commission.

## 31 Dec 2026, 21:00: micro inverters (home) and low-voltage batteries (commercial), Beta only
- Beta is `35f3a623` (before: `317ba083`). Production unchanged: `ab658477`, 3.4.0.
- Home: inverter list has APsystems micro inverters (`input.device = 'micro'`). Only the plan without a battery uses them, the battery plans keep the automatic hybrid. Even panel counts only. One DS3D-H (2 kVA) for four panels, one DS3-H (0.96 kVA) for the last two; 10 years warranty as in the company's quotation (Wei's screenshot). The company calculator does not name the units, so this split is ours; it does not change the price.
- Commercial: battery choice STACK314, Dyness, GenixGreen on the form (`S.bat`). Low voltage: DEYE three-phase 8 to 20 kW, one or two, ratio 1.6 at most, 1 to 10 batteries. Bringing a home quotation over stays as it was.
- Patches: `micro-patch.py`, `lvbat-patch.py`. The service `spower-price-ci-panel` was changed for the micro inverters.
- Asked by Wei, not started: a free calculator (any combination of the price list, no bill). Still missing against the company calculator: more than 4 batteries for homes, Huawei.

## 31 Dec 2026, 19:45: choice of panel (655W, 740W, 620W), Beta only
- Wei asked for it in chat for commercial and home. Beta is `317ba083` (before: `47d9f9f8`). Production is unchanged: `ab658477`, 3.4.0. It waits for Wei's yes; then raise the version (3.5.0) in the four version files.
- LONGi Hi-MO 9 655W stays the default, Trina Vertex N 740W, LONGi Hi-MO 7 620W. `input.panelW` ('' / '740' / '620'), commercial `S.panel`. Price: the same company formula, only the unit price of the panel changes; both come from the price list in the price store, never from these files.
- New service `spower-price-ci-panel` (Beta only): `quote` takes `w`; `home-plans`, `home-sales`, `home-many`, `home-bound` ask the price desk with the amount moved by the panel difference. For production either point `desk.mjs` and `_worker.js` to it or bring the same text to `spower-price-ci-next`. `guard/_worker.panel.js` is the Beta text.
- Automatic inverter for the other panels: the table for 655W read by total size, then never larger than the panels. 655W itself: 728 cases, nothing changed.
- Warranty of 740W and 620W: 12 years product, 30 years output, 87.4% left (makers' data sheets); every PDF says so. The company's own picture pages 2 and 6 say 15 years, so they are drawn by us for these panels.
- Patches: `panel-patch.py`, `panel-patch2.py`, `panel-patch3.py`; production copies of the differing files: `beta-v249/release-350/`.
- An old record of a 740W or 620W quotation takes the panel difference from today's list, not from the list of its own day.
- Next, asked by Wei: micro inverters. The price list has them; even panel counts only, no battery.

## 31 Dec 2026, 16:15: production 3.4.0
- Production: version 3.4.0, released on Wei's words in chat ("上", "能的话检查没问题上正式版", "之后有问题在撤"). To go back: redeploy `659155ef` (3.3.0) in Cloudflare Pages.
- New in it: quotation step 1, form guide, three choices above the MD, commercial proposal from the home editor with the home details, and: a commercial quotation is for a person (IC, no SST) or a company (SSM, Enterprise or Sdn Bhd, with SST), Council and Bomba fee optional (`sst-patch.py`). SST is taken off on the page (`taxed`); the price service is unchanged. Commission is not affected.
- Beta has the same. Beta-only `app.js`, `bm.mjs`, `customer-pdf.mjs` still differ from production (payment schedules); the production copies are in `beta-v249/release-340/`.
- Told Wei: official rules look at the building, not the name; a shop under a personal name should be confirmed with the accountant. He decided: name rule.
- Next, only when Wei asks: steps 2 to 4 of the plan editing.

## 31 Dec 2026, 15:10: production 3.3.0 (home to commercial, commercial proposal, MD); three choices above the MD on Beta
- Production is `659155ef`, version 3.3.0 (before: `352594e4`), released on Wei's own words in chat ("做好直接上正式版 记得检查"). In it: "转成商业" on every home plan, the commercial 11-page full proposal (top bar, commercial page, and the list of the home editor), recorded MD, battery supply in the 24-hour chart. The exact files are in `beta-v249/release-330/`.
- Not in production: quotation step 1 (panel wording, CCC question, earlier-rule reminder) and the form guide. They wait for Wei's yes.
- Beta also has: above the MD the seller chooses back inside (recommended), SELCO (self-use, nothing sold) or a draft that says so on the cover and quotation page (`way-patch.py`); the Malay "Kosongkan" button on phones. Waiting for Wei's yes.
- New service `spower-price-ci-next` answers both sites (relay `/api/ci/`, `desk.mjs`); the old `spower-price-ci-beta` is unchanged and unused, kept for going back. Same store, read only.
- 31 Dec 15:50, Beta only (`home-patch.py`): picking the commercial edition in the home editor's list now brings the home quotation along (customer, bill, panels, equipment, all ticked plans to switch between), asks for the hours and tariff, then opens the 11 pages. Commercial details typed before can be brought back. Prices still follow the commercial rules.
- Commercial has no CCC. Rule: inverter total (kWac) not above the recorded MD, 1,000 kW at most; no MD given: allowed, with a reminder and a sentence in the PDF. Never guess the MD from the bill.
- Brought-over equipment: price = home unit prices without the 8/10-panel fee, regional fee, CCC, promotion, markup; plus Council, CAS, SST 0.3%. Ratio above 1.6 reminds, above 2 no PDF.
- Checked with Wei's real sign-in: commercial commission 3 of 3 and CCC choice 5 of 5 equal to the hand calculation.
- Open: cost of export prevention for SELCO; how the company limits charging with two low-voltage inverters (now: the sum of both).

## 31 Dec 2026, 14:30: quotation step 1, form guide and commercial battery chart, Beta only
- Beta is `688e0a3f` (before: `04b1a417`, `6c3aba8f`). Production is unchanged: `352594e4`, version 3.2.0. Wei has not said yes to production for any of the three; when he does, raise the version in the four version files.
- Step 1 (`step1-patch.py`): one wording for panels everywhere (total, paid, free, kWp); the question about CCC above the plans (`input.cccPick` = no / yes / empty; single phase 12 to 15 panels, three phase DEYE 31 to 36 without a battery); "no CCC" really quotes the smaller inverter and says how much less is saved a month; a saved quotation made with an earlier inverter rule gets a reminder and is never changed. Automatic prices: 728 cases, 3,640 prices, 0 different from production.
- Form guide (`input-tour.mjs`): five pointers, once on each device (`spower:input-tour`), again from More settings.
- Commercial "24 hours" chart (`ci3-patch.py`): battery supply has its own colour on the page and in the PDF, on the last of the consecutive working days (`openDay`). Prices and savings untouched.
- Not to start before Wei has seen step 1: steps 2 to 4 of the plan editing.
- Not tested: colleague sign-in with a real Google account on the new CCC choice (stand-in only).

## 31 Dec 2026, 13:35: corrected commercial battery rule live, version 3.2.0
Production `352594e4` (before: `50ff472b`), Beta `6c3aba8f`. Equal stacks per inverter, ratio 1.6 with batteries, new saving calculation; the service `spower-price-ci-beta` runs one engine for both. Records with batteries but without `plan.run` were made with the first rule: they open unchanged with a red reminder. 134 production and 140 Beta plans equal to an independent calculation.
**Every production release: raise the version in `release-version.js`, `update-watch.mjs`, `release-notes.json` and `release-data.mjs` together**, otherwise nobody is told (it stood at 3.1.0 from 23 to 31 Dec).

## 31 Dec 2026, 13:20: long names and addresses in the agreement PDF, Beta only
Failure reason `original_field_overflow` (11 failed previews on 23 Dec per Wei): one-line fields such as the signing name hold about 25 capitals, addresses never shrank. Now smaller type (down to 7 pt) and more lines inside the same field, only when the text would otherwise not fit; the output check allows it. Short agreements are pixel-equal on all 18 pages in both editions. Beta `workshop-beta` has it; the production files are ready in `beta-v249/ag-long-text/` (Beta's own in `beta/`), waiting for Wei's yes.

## 31 Dec 2026, 12:30: CCC reminder and commercial quotation are on production
Wei said yes to the CCC reminder at 11:24 and to the commercial version at 11:47. Production `50ff472b` (before commercial: `0ff65f60`; before both: `0544a0a3`), Beta `aa46a014`. `spower-price-ci-beta` now answers both addresses, each from its own price list. Both sites use the same `guard/_worker.js`. Production loads `customer-pdf.mjs?v=260`, Beta another address: `ci-pdf.mjs` takes the copy the page has loaded. Wei confirmed: commercial warranty 36 and 12 months as residential, building time stays "to be confirmed by engineering". Open: what "included" should say. Not tried with a real sign-in.
Under discussion only, do not build before Wei says so: editing on the plan cards, a question whether to apply for CCC.

## 31 Dec 2026, 01:40: how the two were built
1. **CCC reminder (residential).** Inverters together above 5 kW (single phase) or 15 kW (three phase): the plan card and every PDF say that the CCC fee is extra and waits for TNB approval. Kept in `table.ccc` of the result; never in the price, commission or lowest price. Amount = the CCC line of the owner's price list. Old quotations have no `table.ccc`, so nothing changes in them. "Compare with 8 kW" shows for 10 to 12 panels, single phase, no battery. Files: `quote-tools.mjs` (cccFor, cccNote), `price-ui.mjs` (compare8), `quote-ui.mjs`, words in `app.js`/`bm.mjs` (`ccc-patch.py`). Test `qa/ccc.py`, 43 of 43.
2. **Commercial quotation.** Switch residential / commercial: `ci.mjs` (small, always loaded), `ci-ui.mjs` (page, records, three languages), `ci-energy.mjs` (usage and sunshine, no price), `ci-pdf.mjs` (11 pages; uses `renderNew` with its `words` and `front` doors). Test `qa/ci.py`, 57 of 57. Records: `spower-quotation-ci-v1` on the device only, not in the cloud, because production's residential list shares that cloud store.
- Prices for both come from a new worker, `spower-price-ci-beta` (ops `ccc`, `quote`). It reads the price store of `spower-price-desk` without writing, and gives company figures only after the sign-in check. Its source and all figures are private: read it in Cloudflare, do not copy it here. The first version is Wei's private artifact "commercial calculator" (its HANDOFF.md lists what is not solved).
- Residential inverter matching stays as it is (Wei, 31 Dec 00:42). The one-page residential PDF is a page picture made by html2canvas: anything in a shadow root needs `data-html2canvas-ignore`.
- Cloudflare's asset upload may answer 971 (slow down). Upload and register until both say success, only then make the deployment.

## Rules
- Beta first. Production goes out only when Wei himself says yes to the one who releases it. A relayed message is not a yes. (He gave it for this release on 29 Dec, 19:48: "when everything is fine, straight to production".)
- This repository is public. No prices, company cost, commission or fee table here, in public JS, PDFs or share links.
- Where the private parts are: worker `spower-price-desk` in Cloudflare (price table, cost, lowest price, fee table) and Wei's private artifact "V24.9 standard" (formulas, `vectors.csv`, commission tests); ask Wei for it.
- Commits start with `[CF-Pages-Skip]`. No auto-merge. Never touch saved quotations. Payment terms 2027, 13-page proposal and other older Beta features are not approved for production.

## Versions
| | now | go back to |
|---|---|---|
| Beta `workshop-beta` | `86a728fe`, 30 Dec 17:52 | `affc133a` |
| Production `main` | `fe865d23`, 30 Dec 17:52 | `acc31700` |
| `spower-price-desk` | `f27d0ec8`, serves Beta and production, each with its own record | `86b3bcae` (colleagues get a range only) |
| `spower-sales-names-beta` | `c4bbf17a`, serves both, each with its own roster; names pass at once, marked automatic | `0942d534`, or empty var `OPEN` |
| `spower-sales-names` | no longer asked by production; left as it was, needed again after a rollback | |

Pages is a direct upload: take the file list of the present deployment, replace only the changed files, send the present `_headers` along. Check that the present deployment is still the one you started from.

## Wei's list (messages 5 to 11)
| # | what | state |
|---|---|---|
| 5 | Lowest selling price refused by the server | done, on Beta |
| 6 | Prices, commission, lowest price to production | done, 29 Dec 20:26 |
| 7-1 | Two card payments (before installation, after completion), bank and term each, optional 5% first, monthly total, cheapest month | done, on Beta (`instalment/split-pay.mjs`) |
| 7-2 | Records show price, company receipts, commission; one press hides | done, on Beta (`quote-tools.mjs` recordMoney, service op `many`); not tried with a real Google account |
| 7-3 | Automatic quotation number; editing an old one keeps the original | done, on Beta: name-YYMM-001, a changed copy is -R2 |
| 7-4 | Inverter limit (company rule: twice the kW, whole panels) and highest hourly generation | done, on Beta |
| 7-B | RHB and BSN rates: 6 months 3.0%, 12 months 4.0%, 24 months 7.0% | done as the Beta default in `instalment/app.js`; live since 29 Dec 20:55 |
| 7-C | other ideas of the company calculator (discount per plan, bank on the card, decimals, 15 m wording in the PDF) | do NOT build, Wei has not chosen |
| 8-1 | Second inverter, price from the service, commission and lowest price together | done, on Beta (service tested with 75,600 combinations) |
| 8-2 | Extra charges: RC block, RSD (1 per 2 panels, rounded up), cable, Skylift, CT, DC, own items; included or charged; choose plans; warn when charged without a price | done, on Beta |
| 8-3 | Battery by the hour, chart, "until about", marked as estimate | done, on Beta; company example gives 03:00 too |
| 9 | Cable table edited in the console by Wei's account only; old price and date kept; saved quotations unchanged; Skylift, CT, DC empty for now | done, on Beta: console, System & AI, Extra charges (now part of the price list); saving not yet tried with the owner account |
| 10 | Cable beyond 15 m and moving equipment (ATS outside) are ONE charge, one field | done: one cable field |
| 11 | Console page for all prices, Wei's account only: unit prices of panels, inverters, batteries with their company cost as a pair; 8/10 panel, regional, RC, RSD, cable, CT, DC, Skylift fees; instalment rates; AFA. Empty = keep the old value, show the last date. New price without new cost: commission and lowest price show "to be confirmed". Before saving show old, new and the total of one or two common systems; go back one version; saved quotations unchanged | done, on Beta, as one price list (see 12) |
| 13 | Price list opens from the quotation centre, More, for Wei's account only; a view-only board for colleagues with "for reference only, editing opens later", closed until Wei opens it | done, on both |
| 12 | Price list page (all models, two columns, search, edit in place, owner only); RC block and RSD carry commission; Skylift price filled; CT and DC empty | done, on Beta |

Cable, Skylift, CT, DC and own items: the company collects all, no commission, the whole amount goes on top of the lowest price. RC block and RSD are priced by the service with their own commission (message 12).
Battery by the hour, as the company does it: the day starts at 08:00; use = monthly kWh x day share / 360 per hour from 08:00 to 20:00, x night share / 360 from 20:00 to 08:00; generation is cut at the inverter's kW; third day is shown. Example: Ipoh, RM500, 30% day, 15 panels, 1 battery: about 03:00.

## Files
`beta-v249/`: `build.py` makes the Beta files from the deployed originals, `build-live.py` the production package, `*.mjs` and `quote-ui.css.src` are the sources, `names/` the name service and console page, `qa/` tests without prices. `app.js` is patched, not rewritten: take the original from deployment `209d62c0` (Beta) or `be77fbf4` (production).

## Tests
Playwright, Chromium and WebKit, widths 1400 and 390, files substituted in the browser before they are deployed (`qa/common.py`). Must stay green: 1,395 prices and 930 cards against `vectors.csv`, record flow 28/28, hand-over 11/11, lowest price 34/34, names 53/53. Known noise: WebKit "ResizeObserver loop" and the rates service refusing Beta.

## Added on 29 Dec, evening
- Service `spower-price-desk`: `plansFor`/`specRow` take a second inverter (`device2`, `d2`); new ops `fees` (read), `many` (records view, up to 40, same guessing limit as one request).
- Extras never reach the service as part of a price: the page sends the total minus the extras and shows the lowest price plus the extras.
- `extra.py`, `private.py`, `fees.py`, `flow.py`, `floor.py`, `vectors.py` hold prices, so they are not in this repository. Wei has them in "SPOWER private test pack".
- Results: extras 38/38 (Chromium, WebKit, 390 and 1400 wide, also on the live Beta address), money and lowest price 24/24, two cards 13/13, console 24/24, prices 1,395 with 0 different on the live Beta address, record flow 28/28, lowest price 34/34.
- 19:10: battery section redesigned after Wei looked at it (choice of batteries with the hour, night split, one day chart with solar output, battery level, table). Beta `c7f261a7`.
- 19:15: animated picture of the day above that chart (`quote-scene.mjs`, drawn in code, no image files; plays once, stops off screen, still for reduced motion). Beta `432dde08`.

## Price list, 29 Dec 19:45
- Console, System & AI, Price list (`admin/prices.mjs`): names, prices and cost all come from the service; the file holds none. Ops `units`, `units-preview`, `units-change` (owner's admin sign-in only), every earlier version kept as `units-history-N`, one step back in the page. The older `fees-change` is gone; `fees` is worked out from the same record.
- One record `U = {sell, cost, pend, when}` in the Durable Object. Version 1 is built from the constants in the worker. A changed price without a changed cost goes to `pend`: the answers of `sales` and `many` then carry `pending: true` and the page says "to be confirmed".
- Quotations store the version (`u`) with what they ask, so the records view uses the prices of that time.
- RC blocks and RSD go to the service in the spec (`r`, `s`); cable, Skylift, CT, DC and own items stay outside (`table.extra`), `table.added` is everything shown to the customer.
- AFA of the list replaces the built-in default, never a figure the user typed.
- Instalment rates stay in the console's own rate editor (production service; Beta reads defaults).
- Not tried yet with Wei's real account: opening and saving the price list, commission of records.
- Tests: service 37/37, page 52/52, extras 38/38, money 24/24, prices 1,395 with 0 different on the live Beta.
- Open question for Wei: an extra marked "included" costs the salesperson nothing today, although the company pays for it.

## Production release, 29 Dec 20:26
- `build.py`, then `build-release.py`: the production originals plus this work. Left out: payment terms 2027, the 13-page proposal and the other older Beta features. RHB and BSN: 3.0 / 4.0 / 7.0 since 29 Dec 20:55, shared rate table version 2, published by Wei in the console (go back: version 1 there).
- Checked on the production address: 1,395 prices and 930 cards with 0 different, record flow 27/27, extras 38/38, quotation to agreement, ROI and instalments 11/11 (Chromium 1400, WebKit 390). All files equal to the package.
- Tried with Wei's own account on Beta: price list opens, preview works (nothing saved), company price and commission in the records add up. On production with his account: the price list opens, records keep their old price (V24.4 records have no commission data). No price has been saved with a real account yet.
- A price changed on Beta does not change production, and the other way round.
- "Included" for an extra only changes the wording on the PDF, no money (Wei, 19:48).
- Price list files: `prices.mjs`, `prices.css`; ops `board`, `board-open` in the service. The console no longer has a price page; sections above that say "console" are older.

## Evening of 29 Dec, on Beta `48283639` (22:36), waiting for Wei's yes for production
- Sales mode lives on the plan cards: eye beside the panel count (or hold a price), one grey line "C ... · D ..." without a telling word; a press on it opens commission, room, company receipts, lowest price, slider and typed price (Wei found the gold box too visible). Closes when another tool is opened, the tab is hidden, or after two idle minutes. Test `qa/mode.py` (holds prices, private pack).
- Lowest price unchanged: company price / 0.95. The company page says the same ("Maximum Agent discount", checked by reading it on 29 Dec).
- Payback is after the SuRIA rebate by default, also when the rebate is not shown in the price, as the company page does (Wei). `table.net`, `settings.rebateFull`; older saved quotations keep what they had.
- The note about too many panels appears only above the inverter limit (twice the kW); quoting stays possible (Wei).
- Company template redone after the company's own 13 pages, same order and look, English as printed by the company, Chinese and Malay reworded in a polished register (Wei: not literal, not blunt); a short edition of 5 pages. Package names, row heights and header as in the company file (Silver/Gold/Platinum, 白银/黄金/白金; 3 and 4 batteries: Diamond, Signature). Payment 5/65/30 in this template (Wei). SEDA certificate disappears after 31 Dec 2026, its expiry; the CIDB certificate is shown as in the company file and reads "DORMAN".
- Codex's 13-page edition is no longer in the list; saved ones open in this template.
- Quotation number: SP-R-YYMM-NAME-501, the company's format; starts at 501 each month so that it does not meet the company system's own numbers. Older T001 numbers stay.
- Production package: `build-release.py`, `out/release`; its files are already uploaded to Pages, only the deployment is missing. It also carries the RHB/BSN rates as the fallback of the instalment page.

### 22:15 to 22:40, after Wei looked at it (this replaces what is said above)
- The grey line shows by default for every signed-in, confirmed name, colleagues included (they see a range). The eye switches it off and on; the choice stays on the device (`spower:sales-line`). Leaving the tool or two idle minutes close only the details. Signed out or name waiting: nothing.
- Colleagues' lines come in one `many` request per calculation; the full answer of one plan is read when its details open. The owner's account reads each plan.
- Company edition in three languages: battery names again (No battery / 1 battery ...), not Silver/Gold/Platinum (Wei).
- New edition `newco`: English only, as the company website's PDF. Pages 2, 3, 6 to 11 are the company's own pages (`quotation/company/co*.webp`, no prices in them); 1, 4, 5, 12, 13 are drawn. Page 6 is drawn for GenixGreen, page 7 when the terms are not 5/65/30. Cover boxes as the company website draws them, with roof type and building type (optional fields, kept with the customer's name).
- Checked on the live Beta address: sales line 78/78, extras 38/38, nothing of the line in the simple PDF or the saved record; locally lowest price 34/34, money 24/24, record flow 28/28.
- The production package is rebuilt with this, but these files are NOT uploaded for production yet.

### 30 Dec, 00:20 to 00:50, Beta `dc7da953`
- First time the grey line appears for a signed-in colleague: two short pointers (the line, then the eye), once per device (`spower:sales-tip`). "Sales notes" under More, only for a signed-in, confirmed name; owner and colleague versions, three languages, no amounts (`sales-guide.mjs`, `.css`). Not in the public tour or the announcement, on purpose.
- Console, Colleagues: every name is marked "automatic" or "confirmed by admin"; automatic ones stay on top and are counted until an admin presses "Checked, OK". Block works as before.
- Names service, PREPARED, NOT DEPLOYED: `names/worker-open.mjs`. With the text variable `OPEN` = `beta`, `live` or `beta,live`, any name passes at once in that roster (commission range included); reserved owner names and blocked accounts stay refused; the owner's `/me` carries `check`, the number of automatic names nobody has looked at, which the tools centre shows on the account button. The deployed service (version `0942d534`) serves Beta and production, so it waits for Wei's yes.
- `names/patch-auto.py` changes the account and console files; the production package `out/release` is built from the changed Beta files.
- 00:55: the text button for the grey line and the second Datasheets button under the plans are gone (Wei): the eye and the tab on top do it. The library button stays in the page, hidden, because the app addresses the four result buttons by position. This replaces `dc7da953` on Beta.

## Production release, 30 Dec 01:15 (Wei: "就直接上")
- Pages production `87804e81` (before: `70ef8c8c`). It carries everything listed above for the evening of 29 Dec and 30 Dec. All 78 package files equal to the live ones.
- Names service version `c4bbf17a`, `OPEN` = `beta,live`: any name passes at once on both sites (Wei: yes for both). Go back: version `0942d534`, or set `OPEN` to empty.
- Malay: `quotation/bm.mjs` completed (options and labels of the full proposal were Chinese or English), "Inverter" and "Fasa tunggal" as in the company template. On production; Beta gets this one file with its next deployment (`out/beta` already has it).
- Checked on the production address with the real price service: 1,395 prices and 930 cards, 0 different; record flow 27/27; payback 16/16; extras 38/38; pointer and notes 51/51; hand-over 11/11 (Chromium 1440, WebKit 390); company PDFs in three languages plus the English company edition. Before release on the package: lowest price 34/34, sales line 78/78, price list 74/74.
- Not tried with a real colleague's account yet: the automatic pass and the count on Wei's account button.

## 30 Dec 13:15, Beta `a2bcb0a1`, waiting for Wei's yes for production
- **Fence** `guard/_worker.js` with `_routes.json`, sent as form parts `_worker.js` and `_routes.json` beside `_headers` on each deployment. **A deployment without these two parts takes the fence off.** It refuses (403) the exact names of AI readers, crawlers and copying tools, and lets only our own sites show the pages in a frame.
- **Codex and Claude: browsers pass as before, also headless Chrome. Tools such as curl or Python get 403 unless they send an ordinary browser User-Agent.** `robots.txt` is always readable.
- Page rules checked before and after on 14 addresses: unchanged, apart from the added frame rule on `/` and `/quotation/`.
- Commission percentage in the details, owner only: commission over the equipment price without fixed fees, as the company's own history shows it.

## 30 Dec 13:27 to 14:00
- A colleague's office laptop could not load prices: that network most likely blocks workers.dev. `desk.mjs` now asks `/api/<price|names|drafts|rates>/...` on our own address first, then workers.dev. `guard/_worker.js` passes it on. Production `f4df8483`; Wei confirmed it works. Announcements, voting and the AG AI gateway still go to workers.dev directly.
- **Every deployment must send `_worker.js` and `_routes.json` with `_headers`.** Without them the fence and the relay are gone.
- Wei, 13:4x: colleagues see the exact commission as soon as they are signed in with a name, also names that passed automatically. The service adds `commission` to a colleague's answer (`sales`, `many`) and keeps `range` for older pages. Percentage, company receipts and lowest price stay with Wei. On production.
- Wei: no sign-in gate for the quotation centre, leave it as it is. The fence against AI readers stays on production.
- On Beta only, waiting for Wei's yes: `name-mark.mjs` (signed-in name and time, faint on the quotation screen, not in PDFs) and the recommended plan in the new company PDF (13 and 5 pages, three languages; only when the star was pressed; the English company edition is unchanged).
- Tests: colleague view 78/78 on production and records 24/24 with a stand-in sign-in; name mark 21/21 on Beta. Not tried with a colleague's real account.

## 30 Dec 17:05, Beta: one shared counter for quotation numbers (Wei: yes for Beta; production needs its own yes)
- New worker `spower-quote-numbers-beta` (`numbers/worker.mjs`), Beta address only. It asks the names service who is signed in and gives the next `SP-R-YYMM-NAME-nnn`. It stores counters and request ids, no customer and no price.
- The page (`quote-tools.mjs`) keeps one number ready on the device, so a number held by an unused device leaves a gap. No answer and none ready: `T` plus five random digits. Signed out: as before. Without `nextQuoteNumber` in `account.mjs` (production today) the old local count stays.
- `account.mjs` in Beta has `nextQuoteNumber`. Beta must be deployed with `guard/_worker.beta.js` (relay `numbers`); production keeps `guard/_worker.js`.
- Production later: add its origin with its own counter in the worker, the relay line, and the four files.
- Tests: service 17/17, two devices 8/8 (Chromium, WebKit, live Beta page with a stand-in sign-in). Not tried with a real account.

## 30 Dec 17:50, production `acc31700` and Beta `affc133a`
- Production, with Wei's yes: name mark (made much fainter after he looked), recommended plan in the new company PDF, shared counter for quotation numbers. `guard/_worker.js` now has the `numbers` relay for both sites. The worker `spower-quote-numbers-beta` serves both, each with its own counter; the live one starts at 601 for December 2026 only, because devices gave out 501 and up by themselves before. Wei's real account got 601.
- Beta only, waiting for his yes: texts that ignored the language (`lang/patch.py`, applied to `index.html`, `festival/locale.js`, `dashboard.mjs`, `workspace.mjs` of each site) and Malay in the colleagues' price reference (`prices.mjs`). Production files are built in the same way from the live production files.
- Known: ROI, instalments and the agreement tool have no Malay; a Malay user gets them in English (`workshop-locale.js`, `childLang`). Agreement wording is not to be translated without Wei.
- `qa/lang-load.py` records every text seen while a tool loads; `AUTO=1` is a first visit without a remembered language.

## 30 Dec 17:52, production `fe865d23` and Beta `86a728fe`
- Wei: language fixes to production (done). No Malay for ROI, instalments or the agreement: do not build it.
- Wei: do not hide the certificates. The SEDA one (valid to 31 Dec 2026) stays in the company PDF until he sends the new one. The CIDB one is valid to 21 Aug 2029 but reads "STATUS: DORMAN"; the earlier note that it expires on 31 Dec 2026 was wrong.
- Agreement compared, original 12.11.2026 with the present one: 24.12.2026 adds the customer's authorisation on page 16; the 2027 edition (default from 1 Jan 2027) changes 3.1 and the milestones to 5/65/30 with amounts. Nothing else in the 18 pages.

## 30 Dec, 19:10: single phase under 8 kWp takes the 5 kW inverter (Wei, straight to production)
- `price-ui.mjs`, `five()`: automatic inverter, single phase, 10 to 12 panels, no battery: 5 kW instead of the 8 kW of the company price table. Only that plan changes; three phase, 13 panels and more, a chosen inverter and saved quotations do not. The company calculator still says 8 kW for these.
- The saving does not take off what a 5 kW inverter cannot pass on at noon; same as before for a chosen inverter.
- Commercial quotations: Wei asked for the method of the company's calculator. Notes are private (`ci/` in the working folder). Not built; waiting for his yes for a Beta version.

## 31 Dec, 00:45: automatic inverter never larger (kW) than the panels (kWp); production and Beta
- Wei's rule; a chosen inverter is free. Checked 1 to 60 panels, both phases, both brands: the price table breaks it only at 10 to 12 panels, single phase, no battery, which already took 5 kW. New: the same with a second inverter added (first one was still 8 kW).
- Three phase and 13 panels or more unchanged; saved quotations open as they were. Three-phase Sungrow starts at 16 panels (10.48 kWp), so its 10 kW fits. Roll back with the earlier `price-ui.mjs`.
