# Backlog

Format: `- [source, YYYY-MM-DD] item`, newest at the top.

- [user, 2026-12-03] Release v1.0: run docs/RELEASE_TEST.md on the PC, fix what fails, then tag
- [user, 2026-12-03] Fixed: merging the Diagram group (it becomes a pixel layer with the same id) broke every action; now a new Diagram group is made
- [user, 2026-12-01] Check whether the cross-engine busy flag also explains the parked "arrows show late" problem (the notifier and panel engines raced there too)
- [user, 2026-12-01] Parked: spec 003 section frames (M4), for later
- [user, 2026-12-01] Done: cards hold together via linked layers (decision 0010); smart-object cards rejected after the prototype (tab flashing)
- [grill, 2026-12-01] Later: sections inside sections (nesting); card layout templates (reusable card designs)
- [user, 2026-12-01] Printer pop-up: cause found (whole document descriptor read when getting the selection, 3.7 s); fixed by reading single properties (decision 0009) - confirmed fixed by the user.
- [grill, 2026-12-01] Possible fix for the open display problem: panel-driven arrow following (user chose buttons only for M2)
- [user, 2026-12-01] OPEN PROBLEM (blocks closing ticket 06 / G2): after moving a card by its group (folder), the
  arrows are updated at once (events.log: "move updated N card(s)") but Photoshop only shows them after the user
  clicks a layer inside the group. Tried: app.refresh(), hide/show + select the Arrows group, selecting a layer
  inside the moved card (v4/v5, not confirmed by the user). Busy progress bar added (v5, not confirmed).
- [user, 2026-12-01] Speed up automatic arrow updates (timings now in %APPDATA%\LiveDiagram\events.log)
- [grill, 2026-12-01] M2: Tidy button (auto-arrange flowchart/tree) and DrawDiagram text import into the panel
- [user, 2026-12-01] Live, continuously updated diagram drawing in Photoshop: now milestone M1
- [test run, 2026-12-01] ConnectLayers.jsx not yet tested in Photoshop
