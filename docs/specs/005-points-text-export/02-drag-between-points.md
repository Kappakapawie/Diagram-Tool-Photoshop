Status: in-progress
Blocked by: 01

# 02: Drag between points (right-angled routes from chosen points)

Milestone M6 - goals G1, G2.

**What to build:** dragging point i of a card onto another card makes an arrow from i to the target's switched-on
point nearest to the drop (or nearest outline point); empty space makes a new connected card; routes start and end
at the chosen points, right-angled, avoiding cards; kept through moves, resizes and shape changes.

- [ ] Drops store both points; arrows end there.
- [x] Node tests: nearest point, routes for point pairs.

## Comments
- 2026-12-01: Built (routes with detours, reversals and end-jogs avoided); Node tests pass; Photoshop checks in RunLiveTest; needs the manual drag check.
- 2026-12-03: User: dragging a connected point moves its arrow end to another card, or disconnects it on empty space (no new card). Built; scenarios in RunLiveTest (decision 0017).
