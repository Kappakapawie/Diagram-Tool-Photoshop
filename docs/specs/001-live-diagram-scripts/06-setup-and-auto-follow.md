Status: in-progress
Blocked by: 01, 05

# 06: Setup, Remove Setup and automatic following

Milestone M1 - goal G2.

**What to build:** "Setup" registers the arrow handler for move, transform and delete events; "Remove Setup"
unregisters only it. The handler exits at once for documents without a diagram and guards against re-entry.

- [ ] After Setup, dragging a card re-attaches its arrows with no click (manual check).
- [ ] Non-diagram documents are untouched.
- [ ] Remove Setup leaves other notifiers alone.

## Comments
- 2026-12-01: Built (Diagram - Setup / Remove Setup, lib/OnDiagramEvent.jsx). Needs the manual drag check after Setup.
