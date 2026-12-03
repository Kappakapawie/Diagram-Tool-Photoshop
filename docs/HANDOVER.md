# Handover (2026-12-03): release testing on the PC

For the next session, started **locally** on the Windows PC with Photoshop, so tests can run there.

## Start here
1. `git fetch origin claude/sharp-davinci-6yda02 && git checkout claude/sharp-davinci-6yda02 && git pull`
   (the GitHub repo moved to `Kappakapawie/Diagram-Tool-Photoshop`; the old URL still redirects).
2. Read `CLAUDE.md` (session rules: no AI attribution in commits, commit under the configured identity, check
   `git log -1 --format=full` before pushing), then `README.md` and `docs/`.
3. Install the newest version into Photoshop: close Photoshop, run `Update.bat` (answer Y), open Photoshop.

## Goal of the session
Make release **v1.0**: run every check, fix what fails, then bump the version (`panel/CSXS/manifest.xml`
`ExtensionBundleVersion` / `Version` 0.1.0 -> 1.0.0), add release notes, tag `v1.0.0`.

## How to test on the PC
- **Node core tests** (no Photoshop): `node test/node/live-core.test.js` -> 247 pass.
- **Photoshop scenario runner** (about 100 checks at 72 and 144 ppi, about a minute; Photoshop must be open and idle):
  `powershell -ExecutionPolicy Bypass -File test\run-photoshop-test.ps1`
  It drives Photoshop over COM (`Photoshop.Application`, works without Creative Cloud), runs
  `test\RunLiveTest.jsx` without the final alert and prints `test\out\live-log.txt` (exit code 1 on any FAIL).
  Also writes `test\out\live-72.png`, `live-144.png`, `export-*.png`: look at them.
  If COM fails, run it by hand: File > Scripts > Browse > `test\RunLiveTest.jsx`.
- **Event log** of the live updates: `%APPDATA%\LiveDiagram\events.log` (timings, errors).
- **Manual checklist** for what a script can't do (real mouse drags, the panel, dialogs, Undo, save/reopen):
  `docs/RELEASE_TEST.md`. Ask the user to do those and report.

## State
- All features of spec 005 are done and confirmed by the user (picker, drag between points, distance-based drop,
  "which card?" window, Tidy, card style for selected cards, 10 themes, fonts, Toggle points).
- Just fixed, **not yet run in Photoshop**: merging the Diagram group (Ctrl+E) broke everything; `LD.ensureSets` now
  checks `LD.isGroup` and makes a new Diagram group (runner step "merged Diagram group"). Also new: runner check
  "dropping a point next to a card connects to it".
- Still open (BACKLOG): after moving a card by its group, arrows sometimes only show after a click (ticket 06 of
  spec 001). Check whether it still happens; it's the main release risk.
- Not done: agent skills in `.claude/skills/` (CLAUDE.md bootstrap; install them in the local session).
- Spec status: 001 done except ticket 06; 002, 004, 005 done; 003 (section frames) parked.

## Key files
- `lib/LiveDiagram.jsxinc`: the whole core (ExtendScript ES3: no JSON, let/const, indexOf, arrow functions).
- `lib/OnDiagramEvent.jsx`: notifier handler. `panel/`: CEP panel (`index.html`, `host.jsx`, `CSXS/manifest.xml`).
- `Diagram - *.jsx`: keyboard scripts. `Install.bat` / `Update.bat` / `Uninstall.bat`.
- `test/node/live-core.test.js`, `test/RunLiveTest.jsx`, `test/run-photoshop-test.ps1`.
