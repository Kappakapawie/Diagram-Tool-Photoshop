Status: done
Blocked by: 01, 05

# 06: Setup, Remove Setup and automatic following

Milestone M1 - goal G2.

**What to build:** "Setup" registers the arrow handler for move, transform and delete events; "Remove Setup"
unregisters only it. The handler exits at once for documents without a diagram and guards against re-entry.

- [x] After Setup, dragging a card re-attaches its arrows with no click (manual check).
- [x] Non-diagram documents are untouched.
- [ ] Remove Setup leaves other notifiers alone.

## Comments
- 2026-12-01: Built (Diagram - Setup / Remove Setup, lib/OnDiagramEvent.jsx). Needs the manual drag check after Setup.
- 2026-12-01: handler checks pass in RunLiveTest (62/62); waiting for the manual drag check after Setup.
- 2026-12-01: manual check by the user: arrows update late (only after selecting the card or group). Added 'select' as a trigger and an event log (test/out/events.log) to find the cause; Setup must be run again.
- 2026-12-01: events.log showed 'move updated 1 card(s)' at once, so the data was right but the screen was not repainted until the next click. The handler now forces a redraw (app.refresh) after an update.
- 2026-12-01: still late after app.refresh; arrows appear once the Arrows group is selected, so the group's cached picture is stale. The handler now selects the Arrows group and hides/shows it after an update.
- 2026-12-01: user: only late when a card is moved by its group (folder); clicking a layer inside the group shows the arrows. The handler now selects a layer inside each moved card after an update (then restores the selection); log lines are tagged v4.
- 2026-12-01: parked by the user as an open problem (see BACKLOG); ticket stays in-progress.
- 2026-12-04: closed. Checked by mouse in Photoshop (Beta) with the panel open: dragging an unselected card
  (notifier) and an already selected card (panel poll, decision 0029) both show the new arrows and points at once
  (redraw, decision 0030).
