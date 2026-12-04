# Handover (2026-12-04): v1.0.0 is out, next is the backlog

For the next session, started **locally** on the Windows PC with Photoshop, so tests can run there.

## Start here
1. Open this folder in the Claude app: `C:\Claude\Diagram-Tool-Photoshop\Scripts`. Keep that path: the app's
   session history for the project is tied to it. Work is on `main` (everything up to v1.0.0 is merged).
   `git pull` first.
2. Read `CLAUDE.md` (session rules: no AI attribution in commits, commit under the configured identity, check
   `git log -1 --format=full` before pushing), then `README.md` and `docs/`.
3. Install the current version into Photoshop: close Photoshop, run `Install.bat`, open Photoshop,
   Window > Extensions (legacy) > Live Diagram. After changing `lib/` or `panel/`, run `Install.bat` again and
   reopen the panel (it loads the core only when it opens).

## State
- **v1.0.0 released** (tag `v1.0.0`, `CHANGELOG.md`). The GitHub release page is made by hand by the user (the
  `gh` CLI is not installed). Its download is `dist\Live-Diagram-1.0.0.zip`, built by
  `powershell -ExecutionPolicy Bypass -File release\make-release.ps1` (decision 0032); `dist\` is not in git.
- Release checklist done by mouse (`docs/RELEASE_TEST.md`, run 2026-12-04); Photoshop runner 214 OK, ALL PASSED.
- Spec status: 001, 002, 004, 005 done; 003 (section frames) parked.

## Next (from `docs/BACKLOG.md`, pick with the user)
- One ~100 s hang after a Tidy that moved a card (not reproduced): log how long each notifier "no change" check
  takes, maybe skip notifier events right after our own actions.
- After resizing a card one point can still show at its old place until the next update.
- Undoing a mouse move takes two Ctrl+Z (Photoshop's Move, then the automatic update).
- Speed with many cards (Add Card ~5 s, move update ~1.7 s at 21 cards).
- Tidy can't straighten cards that already overlap.
- Not done: agent skills in `.claude/skills/` (CLAUDE.md bootstrap; do it at the start of the session).

## How to test on the PC
- **Photoshop runner** (214 checks at 72 and 144 ppi, about 6 minutes; Photoshop open and idle): File > Scripts >
  Browse > `test\RunLiveTest.jsx`; it ends with an alert, the log is `test\out\live-log.txt`. The COM runner
  `test\run-photoshop-test.ps1` does not work with Photoshop (Beta).
- **Node core tests**: `node test/node/live-core.test.js` (Node is not installed on the PC yet).
- **Event log** of the live updates: `%APPDATA%\LiveDiagram\events.log`; panel timings:
  `%APPDATA%\Adobe\CEP\extensions\LiveDiagram\timing.txt`.
- **Manual checklist** for what a script can't do (mouse drags, panel, dialogs, Undo): `docs/RELEASE_TEST.md`.

## Key files
- `lib/LiveDiagram.jsxinc`: the whole core (ExtendScript ES3: no JSON, let/const, indexOf, arrow functions).
- `lib/OnDiagramEvent.jsx`: notifier handler. `panel/`: CEP panel (`index.html`, `host.jsx`, `CSXS/manifest.xml`).
- `Diagram - *.jsx`: keyboard scripts. `Install.bat` / `Update.bat` / `Uninstall.bat`.
- `release/`: release zip build script and the files it adds (`HOW TO INSTALL.txt`, `.reg` files).
- `test/node/live-core.test.js`, `test/RunLiveTest.jsx`, `test/run-photoshop-test.ps1`.
