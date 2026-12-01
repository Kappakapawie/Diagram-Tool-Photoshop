# Session log

Newest at the top.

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
