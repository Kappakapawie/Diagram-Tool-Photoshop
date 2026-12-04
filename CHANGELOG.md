# Changelog

## v1.0.0 (2026-12-04)

First release: live, editable diagrams inside a Photoshop document.

### What it does
- **Cards:** rounded, box, diamond and circle cards with a headline and body text, plus plain notes. They are
  plain, linked layers, so they stay editable without the tool.
- **Live arrows:** right-angled arrows re-attach on their own when you move or resize cards. Card text re-flows
  after a resize.
- **Connection points:** up to 8 per card, chosen with a 3x3 picker.
  - Drag a point onto a card (or just next to it) to connect.
  - Drag it onto empty space to make a new connected card.
  - Drag a connected point to another card to move the arrow, or onto empty space to remove it.
- **Panel** (Window > Extensions (legacy) > Live Diagram):
  - add or change card shapes, Keep arrows attached, the point picker
  - one headline and body font and size for all cards
  - 10 card styles in sizes S, M and L
  - Tidy (straightens arrows with small moves), Toggle points
- **Scripts** for every action (File > Scripts, or keyboard shortcuts): Add Card, Add Note, Add Child, Connect,
  Toggle Direction, Flip Arrows, Fix Arrows, Tidy, Show Or Hide Points, Export PNG (without the points), Setup /
  Remove Setup.
- Works at any document resolution without changing it, and never reads print settings (no printer pop-up).
- Installs by copying files (`Install.bat`, no admin rights, no Creative Cloud). `Update.bat` pulls new versions.

### Tested
- Photoshop (Beta) on Windows.
- Automatic runner: 214 checks at 72 and 144 ppi, all passed.
- The manual checklist in `docs/RELEASE_TEST.md`, done by mouse.

### Known issues
- Once, after a Tidy that moved a card, Photoshop hung for about 100 s. It could not be reproduced.
- Right after resizing a card, one point can still show at its old place until the next update.
- Undoing a mouse move takes two Ctrl+Z: Photoshop's Move, then the automatic arrow update.
- Large diagrams are slow: Add Card takes about 5 s, and a move update about 1.7 s with 21 cards.
- Dragging a point that is already selected is only noticed while the panel is open.
