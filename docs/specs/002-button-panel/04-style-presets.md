Status: done
Blocked by: 02

# 04: Style presets for new cards

Milestone M2 - goals G1, G3.

**What to build:** colour themes (Light, Dark, Warm, Blueprint, Mono) and card sizes (S/M/L) chosen in the panel
and remembered in the document's diagram data; new cards, Add Child and the keyboard scripts use them; existing
cards keep their look; old diagrams without a style still load.

- [x] Picking a preset changes the look of cards added afterwards only.
- [x] Keyboard scripts use the document's preset.
- [x] Node tests: metadata with/without style line, complete presets, no overlap at every size.

## Comments
- 2026-12-01: Built (LD.themes/sizes/look, per-card theme+scale, per-arrow colour). Node tests pass (189); Photoshop checks in test/RunLiveTest.jsx.
- 2026-12-01: User checked the panel in Photoshop: "everything looks fine". The new style/direction scenarios in test/RunLiveTest.jsx have not been run yet.
- 2026-12-01: test/RunLiveTest.jsx on Photoshop 25.5.0: ALL PASSED (74/74), including the style and direction scenarios.
