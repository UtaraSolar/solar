# Handoff, current state (read this first)

Updated: 29 Dec 2026, 19:45. Background: `docs/HANDOFF-2026-12-22.md` sections 57 and 58.

**Who is working on the quotation centre now: Claude.** One party at a time per block. Codex starts only when Wei says so; then change this line, commit, and begin.

## Rules
- Beta only. Production goes out only when Wei himself says yes to the one who releases it. A relayed message is not a yes.
- This repository is public. No prices, company cost, commission or fee table here, in public JS, PDFs or share links.
- Where the private parts are: worker `spower-price-desk` in Cloudflare (price table, cost, lowest price, fee table) and Wei's private artifact "V24.9 standard" (formulas, `vectors.csv`, commission tests); ask Wei for it.
- Commits start with `[CF-Pages-Skip]`. No auto-merge. Never touch saved quotations. Payment terms 2027, 13-page proposal and other older Beta features are not approved for production.

## Versions
| | now | go back to |
|---|---|---|
| Beta `workshop-beta` | `56f1e80f` | `432dde08` |
| Production `main` | `be77fbf4` (quotation still V24.4) | `16b1530b` |
| `spower-price-desk` | serves Beta only | Cloudflare > Worker > Deployments, version of 29 Dec 07:46 UTC |
| `spower-sales-names-beta` | Beta only | same |

Pages is a direct upload: take the file list of the present deployment, replace only the changed files, send the present `_headers` along. Check that the present deployment is still the one you started from.

## Wei's list (messages 5 to 11)
| # | what | state |
|---|---|---|
| 5 | Lowest selling price refused by the server | done, on Beta |
| 6 | Prices, commission, lowest price to production | package ready and tested, waits for Wei's own yes |
| 7-1 | Two card payments (before installation, after completion), bank and term each, optional 5% first, monthly total, cheapest month | done, on Beta (`instalment/split-pay.mjs`) |
| 7-2 | Records show price, company receipts, commission; one press hides | done, on Beta (`quote-tools.mjs` recordMoney, service op `many`); not tried with a real Google account |
| 7-3 | Automatic quotation number; editing an old one keeps the original | done, on Beta: name-YYMM-001, a changed copy is -R2 |
| 7-4 | Inverter limit (company rule: twice the kW, whole panels) and highest hourly generation | done, on Beta |
| 7-B | RHB and BSN rates: 6 months 3.0%, 12 months 4.0%, 24 months 7.0% | done as the Beta default in `instalment/app.js`; the live rate table needs Wei's yes |
| 7-C | other ideas of the company calculator (discount per plan, bank on the card, decimals, 15 m wording in the PDF) | do NOT build, Wei has not chosen |
| 8-1 | Second inverter, price from the service, commission and lowest price together | done, on Beta (service tested with 75,600 combinations) |
| 8-2 | Extra charges: RC block, RSD (1 per 2 panels, rounded up), cable, Skylift, CT, DC, own items; included or charged; choose plans; warn when charged without a price | done, on Beta |
| 8-3 | Battery by the hour, chart, "until about", marked as estimate | done, on Beta; company example gives 03:00 too |
| 9 | Cable table edited in the console by Wei's account only; old price and date kept; saved quotations unchanged; Skylift, CT, DC empty for now | done, on Beta: console, System & AI, Extra charges (now part of the price list); saving not yet tried with the owner account |
| 10 | Cable beyond 15 m and moving equipment (ATS outside) are ONE charge, one field | done: one cable field |
| 11 | Console page for all prices, Wei's account only: unit prices of panels, inverters, batteries with their company cost as a pair; 8/10 panel, regional, RC, RSD, cable, CT, DC, Skylift fees; instalment rates; AFA. Empty = keep the old value, show the last date. New price without new cost: commission and lowest price show "to be confirmed". Before saving show old, new and the total of one or two common systems; go back one version; saved quotations unchanged | done, on Beta, as one price list (see 12) |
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
