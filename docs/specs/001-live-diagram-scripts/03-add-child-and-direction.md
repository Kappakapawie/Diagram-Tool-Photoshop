Status: done
Blocked by: 02

# 03: Add child and direction toggle

Milestone M1 - goal G1.

**What to build:** "Add Child" adds a connected card (same shape) next to the selected card, in the toggled
direction (right or down), stacked after its siblings without overlap, and selects it. "Toggle Direction" flips the
direction and says which one is active. Selecting any layer inside a card counts as selecting the card.

- [x] Child appears with an arrow from the parent.
- [x] Siblings stack without overlap in both directions.
- [x] The new child is selected afterwards.
- [x] Node tests for child placement pass.

## Comments
- 2026-12-01: Built. Node tests pass; Photoshop checks in test/RunLiveTest.jsx.
- 2026-12-01: test/RunLiveTest.jsx on Photoshop 25.5.0 (Windows): ALL PASSED (62/62) at 72 and 144 ppi.
