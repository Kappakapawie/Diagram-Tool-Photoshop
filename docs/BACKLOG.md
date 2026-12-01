# Backlog

Format: `- [source, YYYY-MM-DD] item`, newest at the top.

- [user, 2026-12-01] OPEN PROBLEM: "Waiting for printer connection" pop-up during panel actions; must be fixed in code (no Windows settings). Not app.doProgress, File Info or history steps (user's Check: all fast; refresh 1 s, removed). Still on every Add Card: every step of Add Card is now timed (panel status + timing.txt).
- [grill, 2026-12-01] Possible fix for the open display problem: panel-driven arrow following (user chose buttons only for M2)
- [user, 2026-12-01] OPEN PROBLEM (blocks closing ticket 06 / G2): after moving a card by its group (folder), the
  arrows are updated at once (events.log: "move updated N card(s)") but Photoshop only shows them after the user
  clicks a layer inside the group. Tried: app.refresh(), hide/show + select the Arrows group, selecting a layer
  inside the moved card (v4/v5, not confirmed by the user). Busy progress bar added (v5, not confirmed).
- [user, 2026-12-01] Speed up automatic arrow updates (timings now in test/out/events.log)
- [user, 2026-12-01] M3: cards nested in smart objects for scalability, with live editing of their contents (feasibility unknown; prototype first)
- [grill, 2026-12-01] M2: Tidy button (auto-arrange flowchart/tree) and DrawDiagram text import into the panel
- [user, 2026-12-01] Live, continuously updated diagram drawing in Photoshop: now milestone M1
- [test run, 2026-12-01] ConnectLayers.jsx not yet tested in Photoshop
