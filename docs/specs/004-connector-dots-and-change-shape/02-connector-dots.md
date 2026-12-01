Status: in-progress
Blocked by: None

# 02: Connector dots (drag to connect / to create a connected card) + Show dots

Milestone M5 - goals G1, G2.

**What to build:** a dot per card on the right or bottom edge (by direction) in a Dots group; dropping a dragged
dot on a card makes an arrow from its card to that card, on empty space makes a new connected card; the dot goes
back; dots follow card moves and direction changes; Show dots switch + script.

- [ ] Drop on card / empty space / connected card / own card behave as in the spec.
- [ ] Dots follow moves and direction; older cards get dots via Fix arrows.
- [x] Node tests for dot position and drop targets.

## Comments
- 2026-12-01: Built (dots, drops, Show dots); Node tests pass; Photoshop checks in RunLiveTest; needs the manual drag check.
