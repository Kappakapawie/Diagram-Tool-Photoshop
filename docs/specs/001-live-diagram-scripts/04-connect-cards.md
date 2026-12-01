Status: done
Blocked by: 02

# 04: Connect cards

Milestone M1 - goal G1.

**What to build:** "Connect" links the selected cards with edge-to-edge arrows in an Arrows group behind the
cards, chained in reading order; existing connections are not duplicated.

- [x] Two or more selected cards get chained arrows.
- [x] Arrows start and end on the card outlines for every shape (Node test).
- [x] Connecting already connected cards does nothing.

## Comments
- 2026-12-01: Built. Node tests pass; Photoshop checks in test/RunLiveTest.jsx.
- 2026-12-01: test/RunLiveTest.jsx on Photoshop 25.5.0 (Windows): ALL PASSED (62/62) at 72 and 144 ppi.
