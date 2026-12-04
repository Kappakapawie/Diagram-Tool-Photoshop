# Backlog

Format: `- [source, YYYY-MM-DD] item`, newest at the top.

- [release test, 2026-12-04] Once, after a Tidy that moved a card, Photoshop hung about 100 s while it ran the ~12
  notifier events Tidy had fired (about 10 s each, all "no change"); two more Tidy runs took 1-2 s. Cause unknown
  (printer wait?). Idea: have the notifier skip events for a short time after our own actions, and log how long
  each "no change" check takes.
- [release test, 2026-12-04] After resizing a card one point was still drawn at its old place inside the card until
  the next update (the redraw ran; display glitch).
- [release test, 2026-12-04] Undoing a mouse move takes two Ctrl+Z (Photoshop's Move, then the automatic Fix Arrows).
- [release test, 2026-12-04] Slow with many cards: Add Card about 5 s, resize update 4.7 s, move update 1.7 s at 21
  cards.
- [test run, 2026-12-04] FIXED (decision 0030): arrows and points showed late after an automatic update (display
  part of the open problem below). The panel now repaints the Arrows and Dots groups right after the update;
  verified by mouse for a dragged selected card (poll) and a dragged unselected card (notifier).
- [test run, 2026-12-04] FIXED: Photoshop runner had 12 FAIL (6 checks x 2 resolutions), all in the runner itself:
  checks older than decisions 0012 (Add Child goes right), 0025 (Card style restyles the selected cards) and the
  "locked" message; the Tidy check put its card on top of two others; LayerSet.merge() fails in Photoshop (Beta)
  (now the Merge Group command); a stale card read before setPoint. Now 204 OK, ALL PASSED at 72 and 144 ppi, which
  also confirms the merged-Diagram-group recovery.
- [test run, 2026-12-04] Tidy can't move a card that already overlaps another card (every move counts as "onto a
  card"), so overlapping cards stay crooked. Possible fix: only refuse moves that make a new overlap.
- [user, 2026-12-03] DONE 2026-12-04: Release v1.0: run docs/RELEASE_TEST.md on the PC, fix what fails, then tag (v1.0.0, CHANGELOG.md)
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
- [user, 2026-12-01] FIXED 2026-12-04 (decision 0030). Was: OPEN PROBLEM (blocks closing ticket 06 / G2): after moving a card by its group (folder), the
  arrows are updated at once (events.log: "move updated N card(s)") but Photoshop only shows them after the user
  clicks a layer inside the group. Tried: app.refresh(), hide/show + select the Arrows group, selecting a layer
  inside the moved card (v4/v5, not confirmed by the user). Busy progress bar added (v5, not confirmed).
- [user, 2026-12-01] Speed up automatic arrow updates (timings now in %APPDATA%\LiveDiagram\events.log)
- [grill, 2026-12-01] M2: Tidy button (auto-arrange flowchart/tree) and DrawDiagram text import into the panel
- [user, 2026-12-01] Live, continuously updated diagram drawing in Photoshop: now milestone M1
- [test run, 2026-12-01] ConnectLayers.jsx not yet tested in Photoshop
