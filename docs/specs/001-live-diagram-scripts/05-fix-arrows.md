Status: done
Blocked by: 03, 04

# 05: Fix arrows (moves, resizes, deletes)

Milestone M1 - goals G2, G3.

**What to build:** "Fix Arrows" brings the diagram up to date with the canvas: cards moved by hand get their arrows
re-attached; resized cards get their shape redrawn and text re-flowed at default sizes; deleted cards lose their
arrows; arrows deleted by hand count as removed connections. One named undo step. The same routine (changed cards
only) is what the notifier runs.

- [x] Moved and resized cards have attached arrows afterwards.
- [x] Deleted cards/arrows are cleaned up, renames don't matter.
- [x] Photoshop scenario runner covers move, resize and delete at 72 and 144 ppi.

## Comments
- 2026-12-01: Built (LD.sync / LD.refitCard / LD.reconcile). Photoshop scenarios in test/RunLiveTest.jsx.
- 2026-12-01: test/RunLiveTest.jsx on Photoshop 25.5.0 (Windows): ALL PASSED (62/62) at 72 and 144 ppi.
