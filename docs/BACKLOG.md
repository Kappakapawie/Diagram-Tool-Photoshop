# Backlog

Format: `- [source, YYYY-MM-DD] item`, newest at the top.

- [test run, 2026-12-04] Photoshop runner (test/RunLiveTest.jsx, Photoshop (Beta), run by hand: COM isn't registered
  for the Beta): 192 OK, 12 FAIL, identical with and without decision 0029, so not caused by it. Failing at both
  72 and 144 ppi: grandchild below (475 vs 625); document remembers style; new card uses the style (Dark 1.25 488);
  a used point can't be switched off (got the "locked" message); tidy lines up the connected points (368.5 vs 392);
  merged Diagram group ("General Photoshop error", "Select" not available, line 818). Blocks release v1.0.
- [user, 2026-12-03] Release v1.0: run docs/RELEASE_TEST.md on the PC, fix what fails, then tag
- [user, 2026-12-03] Fixed: merging the Diagram group (it becomes a pixel layer with the same id) broke every action; now a new Diagram group is made
- [test run, 2026-12-03] FIXED 2026-12-04 (decision 0029, panel poll): dragging a point that is already selected does nothing (no arrow, no "which card?"
  window); the point stays where it was let go, away from its card. Photoshop (Beta) sends no notifier event for that
  drag (events.log shows no move/transform line), so only drags whose mouse-down also selects the point work (the
  Auto-Select "select" event starts the update). Happens every time right after Cancel in the "which card?" window,
  and after clicking a point first. Not caused by Show Transform Controls. Clicking the stuck point again recovers it.
  Likely the same cause as the "arrows show late" problem below (a card that is already selected is moved).
  After the fix a selected card moved by drag is updated by the poll (0.26 s), but the screen still shows the old
  arrows until the next click: the display part of the "arrows show late" problem remains open.
- [test run, 2026-12-03] Drop reach (decision 0028) verified in Photoshop (Beta): inside, 17/25/34 px outside ->
  connects; 45 px -> "which card?"; diamond box corner -> connects; own card box -> point goes back; connected point
  on its own target keeps the arrow, on empty space removes it. Making a new card took ~5 s and showed late.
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
