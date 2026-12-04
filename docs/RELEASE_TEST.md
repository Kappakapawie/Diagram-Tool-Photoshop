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

### Run 2026-12-04 (PC, Photoshop (Beta), driven by mouse from the session)
- 0: panel installed from the repo copy (no Update.bat run; files copied into the extension folder), reopened. ok
- 1: runner 204 OK; after the fixes below 214 OK (new selection checks), ALL PASSED. The runner takes about 6 minutes on
  this PC, not 1.
- 2, add each shape: ok (box, rounded, diamond, circle, note; note has text only); each got the 4 picker points.
- 2, move by group: ok (folder selected in Layers, dragged: poll update + redraw). Auto-Select "Group" picks the
  whole Diagram group, which moves everything together (fine, but not "a card by its group").
- 2, resize: ok (text re-flows, arrows follow), but right after the resize one point was drawn at its old place
  inside the card until the next update (display glitch, BACKLOG). Resize update took 4.7 s.
- 2, picker with a card: ok (point on/off; connected point stays, marked locked).
- 2, picker with nothing selected: ok (new card got the 5 chosen points).
- 2, drops (onto a card, next to a card, empty space, Cancel, moving/removing a connected point): ok, tested by
  mouse earlier the same day (BACKLOG, decision 0028/0029).
- 2, two arrows between the same cards: ok.
- 2, Tidy: ok (straightened a crooked arrow, small move; "already tidy" when nothing faces). Once Photoshop then
  hung about 100 s on the notifier events Tidy fired; two more runs took 1-2 s (BACKLOG).
- 2, Card style: FIXED. After restyling, the Dots group was selected (restyle makes new layers), so the next
  swatch click changed the style for new cards instead. Now the restyled cards stay selected; all 10 swatches
  checked one after another on one card. Only the selected card changes.
- 2, Text: ok (headline size 26, font Georgia; all 6 cards, about 10 s).
- 2, Toggle points: ok, selection kept.
- 2, Keep arrows attached off: ok (nothing follows); Fix Arrows script re-attaches them.
- 2, Export PNG: ok (no points in the PNG, PSD unchanged, selection kept after the fix).
- 2, Undo: each panel action is one step. A mouse move is two (Photoshop's Move plus the automatic Fix Arrows):
  undoing a move takes two Ctrl+Z.
- 2, save / close / reopen (PSB): ok (moving a card and dragging a point still work).
- 3, scripts: Fix Arrows, Export PNG, Show Or Hide Points (x2), Remove Setup, Setup run from File > Scripts >
  Browse: ok. The others are one-line calls covered by the runner. (They are not in File > Scripts here: not copied
  into the Beta's Presets/Scripts, as README step 1 describes.)
- FIXED, several actions changed the selection: every action selected the Diagram group on the way (and Show Points
  / Export the Dots group), so with nothing selected before, Diagram ended up selected (a big box around everything).
  Now an action that started with nothing selected ends with nothing selected (decision 0031); runner checks added.
- 4: no printer pop-up, no error messages. 21 cards: moving a connected card updates in 1.7 s (1-1.5 s with 6);
  Add Card about 5 s each.
