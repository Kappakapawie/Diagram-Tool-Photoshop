# Release test (v1.0)

Run on the PC with Photoshop before tagging a release. Write `ok` or what went wrong after each line.

## 0. Prepare
- [ ] Photoshop closed, run `Update.bat`, answer **Y** (reinstalls the panel)
- [ ] Start Photoshop, open Window > Extensions > Live Diagram

## 1. Automatic test (about 1 minute, don't touch Photoshop while it runs)
- [ ] File > Scripts > Browse... > `test\RunLiveTest.jsx`
- [ ] The message says "all passed" (otherwise send `test\out\live-log.txt`)

## 2. Panel, by hand (new document)
- [ ] Add each card shape (box, rounded, diamond, circle, note): each gets a headline, body text, and the points set in the picker
- [ ] Move a card by its group: everything moves together and the arrows follow (note if they show only after a click)
- [ ] Resize a card: text and points follow
- [ ] Picker with a card selected: clicking a square switches that point on/off; a connected point stays and is marked
- [ ] Picker with nothing selected: sets the points of the next new card
- [ ] Drag a point onto another card: arrow from that point to the nearest point there
- [ ] Drag a point and let go **next to** a card (a finger's width outside it): it still connects
- [ ] Drag a point to empty space: "which card?" appears; pick one -> new connected card; Cancel -> nothing, the point is back
- [ ] Drag a connected point to another card: the arrow moves; to empty space: the arrow is removed
- [ ] Two arrows between the same two cards (from different points)
- [ ] Tidy: arrows become straight, cards move only a little
- [ ] Card style: with cards selected only they change; with nothing selected the next new card uses it; all 10 swatches
- [ ] Text: pick another headline and body font and size; all cards update
- [ ] Toggle points: hides and shows all points
- [ ] Keep arrows attached off: moving a card doesn't update arrows; Fix Arrows script updates them
- [ ] Export PNG: saves an image without points; the PSD is unchanged
- [ ] Undo (Ctrl+Z) after each action undoes it in one step
- [ ] Save, close, reopen the PSD: the diagram still works (move a card, drag a point)

## 3. Scripts (File > Scripts > Browse, or keyboard shortcuts)
- [ ] Add Card (x4), Add Note, Add Child, Connect (two cards selected), Toggle Direction, Flip Arrows
- [ ] Show Or Hide Points, Fix Arrows, Tidy, Export PNG
- [ ] Remove Setup, then Setup again

## 4. Things that must never happen
- [ ] No printer pop-up
- [ ] No error messages
- [ ] Photoshop doesn't get slow with 20+ cards (note how long a move takes)

## Results
If something fails, send: what you did, a screenshot, and `%APPDATA%\LiveDiagram\events.log`.
