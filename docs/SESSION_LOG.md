# Session log

Newest at the top.

## 2026-12-04 (PC: release zip and handover)
- Done: release zip `dist/Live-Diagram-1.0.0.zip` (release/make-release.ps1, decision 0032): HOW TO INSTALL.txt,
  Install.bat, an "Install by hand" folder with the ready Adobe\CEP\extensions\LiveDiagram tree and .reg files,
  and the shortcut scripts. Install.bat now also works from the zip and waits while Photoshop is open; both copy
  routes tested into temp folders. Release notes install text for the GitHub page (user publishes it). Merged
  the session branch into main; handover rewritten; leftover prototype log removed.
- Next: user attaches the zip to the GitHub release; a fresh install from the zip in Photoshop; then BACKLOG items
  (Tidy hang, stale point after resize, two undos per move, speed).
- Blockers: none (gh not installed: GitHub release made by hand).
- Spec status: 001 done; 002 done; 003 parked; 004 done; 005 done.

## 2026-12-04 (PC: drop test in Photoshop)
- Done: drove Photoshop (Beta) by mouse to test the 40 px drop reach: all cases pass (inside, 17/25/34 px connect,
  45 px asks, diamond box corner, own card, connected point kept / removed). Found and fixed: dragging an already
  selected point or card fired no Photoshop event; the panel's selection poll now catches it (decision 0029),
  verified by mouse (point after Cancel, point clicked first, selected card). JScript check of LD.selectionMoved
  7/7 (Node isn't installed on the PC); Node test added. Photoshop runner: 12 FAIL, all outdated or broken checks in
  the runner (BACKLOG); fixed, now 204 OK, ALL PASSED at 72 and 144 ppi (merged-group recovery confirmed).
  Display lag fixed (decision 0030): the panel repaints the Arrows and Dots groups in a separate call right after an
  automatic update; verified by mouse (selected card via poll, unselected card via notifier), no undo steps added;
  runner again 204 OK, ALL PASSED. Ticket 06 closed.
  Release checklist run by mouse (results in docs/RELEASE_TEST.md): all items ok after fixing the selection bugs
  (Card Style, Tidy, Show Points, Fix Arrows and Export left the Diagram or Dots group selected; decision 0031);
  runner 214 OK, ALL PASSED. Open, not blocking: one 100 s hang after a Tidy (not reproduced), a stale point after a
  resize, two undo steps per mouse move, slow Add Card (~5 s) (BACKLOG).
  Released v1.0.0: panel version 1.0.0, CHANGELOG.md, tag v1.0.0 and a GitHub release (on this branch, not main).
- Next: merge the branch into main; then the open BACKLOG items (Tidy hang, stale point after resize, speed).
- Blockers: Node not installed on the PC (Node tests not run); COM runner fails for Photoshop (Beta) (run
  test/RunLiveTest.jsx by hand: File > Scripts > Browse);
  agent skills still not in .claude/skills/.
- Spec status: 001 done; 002 done; 003 parked; 004 done; 005 done.

## 2026-12-03 (release prep)
- Done: distance-based drop (dropReach 40 px, nearest card wins); release checklist docs/RELEASE_TEST.md; fix for a
  merged Diagram group (new group is made); runner checks for both; PowerShell runner test/run-photoshop-test.ps1;
  handover docs/HANDOVER.md. Node tests: 247.
- Next: local session on the PC: run the Photoshop runner and the checklist, fix failures, version 1.0.0, tag.
- Blockers: none (cloud session can't reach Photoshop; next session runs locally).
- Spec status: 001 done except ticket 06 (display problem); 002 done; 003 parked; 004 done; 005 done.

## 2026-12-03
- Done: spec 005 finished (chosen points with a 3x3 picker, global text with installed fonts, Toggle points);
  panel simplified (no Build/Export); picker squares as toggle buttons that mirror the selected card (bit-string
  report, selection polling, app-wide new-card points, cross-engine busy flag); dragging points: connect, move an
  arrow end to another card or another point of the same card, disconnect on empty space, "which card?" window
  for new cards (Cancel keeps the point); Tidy button straightens arrows. Node tests: 243.
- Next: user runs test/RunLiveTest.jsx once on this version; open problem: arrows sometimes shown late after a
  group move (BACKLOG); later: section frames (spec 003, parked), Tidy/auto-layout of whole diagrams, text import.
- Blockers: agent skills not installed in .claude/skills/ (cloud safety check).
- Spec status: 001 done except ticket 06 (display problem); 002 done; 003 parked; 004 done; 005 done.

## 2026-12-01 (live diagrams)
- Done: bootstrap (CLAUDE.md, skill config, doc stubs); grill -> goals G1-G3, milestones M1/M2; switched design to
  ExtendScript + notifiers (no Creative Cloud, decision 0005); spec 001 + 7 tickets; built the 11 "Diagram - *"
  scripts, lib/LiveDiagram.jsxinc, notifier handler, README section; Node tests 54/54 pass.
- Next: user runs test/NotifierSmokeTest.jsx (twice) and test/RunLiveTest.jsx in Photoshop (Beta) and 2025/2026,
  then the manual drag check after Setup; fix what fails; close tickets 01-06.
- Blockers: agent skills not installed in .claude/skills/ (cloud safety check); Photoshop parts unverified until the user's run.
- Spec status: 001 in progress (ticket 07 done, 01-06 waiting for Photoshop verification).

## 2026-12-01
- Done: DrawDiagram.jsx (text -> laid-out diagram), ConnectLayers.jsx, test/RunDiagramTest.jsx; fixed 2x shape
  size, handle order and 2x text size after test runs in Photoshop (Beta) on Windows; all 3 tests pass.
- Next: live diagram editing (see BACKLOG).
- Blockers: agent skills not installed in `.claude/skills/` (blocked in the cloud session).
- Spec status: none yet.
