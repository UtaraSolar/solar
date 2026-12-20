# External Tools Centre — UI source only

These folders contain selected hand-authored HTML, CSS and ES modules from local working copies, checked byte-for-byte against the Pages asset manifests. No upstream Git revision was recorded for either direct upload. This branch is independent of PR #17. Do not deploy this subset.

| Folder | Pages deployment | Local source folder |
| --- | --- | --- |
| workshop | 5ade10bb-d7b4-4456-b96f-c712d9b33138 | noel20 |
| production | 05c31c97-bb84-49b7-b9f0-67c35bbbcc75 | unified/login18 |

## Where to edit

- Start at index.html, search for data-tool="quotation". The href is a fallback. workspace.mjs intercepts regular clicks, creates the quotation/workbench frame lazily and retains forms when switching tools. Trace prepare(), navigate() and commitNavigation(). Check the #quotation deep link, keyboard navigation, modified clicks and mobile back.
- Workshop dashboard.mjs builds #vscene, #vtop, #vrail and the search area. dashboard.css and polish3.css style those layers. polish3.mjs handles the scene. workspace.mjs places the seasonal film. workshop-christmas.css also styles framed tools. Keep the calendar and tool state independent.
- quotation/workbench.mjs manages the inner toolbar. Compare the two versions before changing links. The production quotation HTML differs from the available local version and is deliberately excluded. Shared styles include workspace-refresh conventions via the host and the matching app-shell.css, home-app.css and quotation/workbench.css files.

## Local review

From this folder run python -m http.server 8090 --bind 127.0.0.1 and open http://127.0.0.1:8090/workshop/ or /production/ for source inspection. Missing scripts and assets are expected. For an interactive test, use a separate authorized local copy of the matching application, overlay the files from one folder only and run the same command at its root. Open /?lang=zh and /?lang=zh#quotation. Use a local server with extensionless HTML support for /quotation/workbench or open /quotation/workbench.html directly. Never replace the full site with this subset.

No authentication configuration, backend, calculation engine, customer data, private templates, media pack or deployment output is included.
