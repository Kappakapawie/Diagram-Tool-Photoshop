Status: in-progress
Blocked by: 01, 03

# 04: Panel changes + Export PNG

Milestone M6 - goals G1, G3.

**What to build:** panel without "Children go"; "Keep arrows attached"; "Show points"; point picker; Text section
(font menus + sizes); Export button and script (hides points, saves a PNG copy, restores).

- [x] Browser check of the panel with a stub bridge.
- [ ] Export writes a PNG and restores point visibility.

## Comments
- 2026-12-01: Built; browser check passes (picker states, fonts, text, export, select-event refresh). Photoshop export check in RunLiveTest.
- 2026-12-01: User: picker showed all points on but the card showed only its bottom point; font menus didn't list the installed fonts. Now: the points group is redrawn after picker changes and the status says which points the card really has; fonts load in batches of 150 with a count or a clear error.
- 2026-12-01: User: remove Build and Export from the panel, one Toggle points button; picker = blue wanted / grey none / dot exists / lock in use (decision 0013). Built and browser-checked.
