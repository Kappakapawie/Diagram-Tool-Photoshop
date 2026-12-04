# Decisions

Append-only, newest at the bottom.

## 0001: Specs and tickets live in docs/specs/
Work is tracked as local markdown specs and tickets in `docs/specs/` instead of GitHub issues, so the plan lives
with the code.

## 0002: Decision log replaces ADRs
Decisions are appended here as short entries instead of separate files in `docs/adr/`, to keep them in one place.

## 0003: Canvas-first UXP panel for live diagrams
The user wants to keep updating a game diagram live with minimal input. A docked UXP panel can react to layer
moves and keep arrows attached, which one-shot ExtendScript dialogs cannot; the one-time install via the UXP
Developer Tool is accepted.

## 0004: Placeholder cards, no status marking
New cards get a headline and smaller lorem ipsum body to edit on the canvas instead of typing text in the panel.
The user does not want done/in-progress status marking, so it is out of scope.

## 0005: ExtendScript + notifiers instead of a UXP panel (supersedes 0003)
UXP plugins can only be installed through the Creative Cloud desktop app (UXP Developer Tool or .ccx via its
installer agent), which the user refuses to use. ExtendScript is proven on the user's machine and Adobe has no
plans to remove it, so the core is `.jsx` scripts with notifiers for live arrows; a CEP panel may be added later as
an optional shell over the same scripts.

## 0006: Never change the document resolution
Temporarily switching documents to 72 ppi made Photoshop query the Windows default printer on every action
("Waiting for printer connection" pop-ups). The scripts now scale paths and font sizes by 72 / resolution and
measure once how Photoshop scales paragraph text boxes at that resolution.

## 0007: Right-angled arrows that avoid cards
The user wants only 90-degree connector lines (sketch: out of the side, then down into the target's top). Arrows
are routed as straight/L/Z/U polylines and pick the first route that crosses no other card, replacing the straight
edge-to-edge lines of spec 001.

## 0008: No Photoshop progress bar; nothing may need Windows settings
The printer pop-up came back once actions ran inside app.doProgress. The user wants no Windows settings changes, so
the progress bar is dropped (the panel shows its own busy state) and the panel's Check button times every suspect
step to find the cause if it remains.

## 0009: Read single document properties only
The user's timing log showed the printer wait (3.7 s) in reading the selected layers: the script fetched the whole
document descriptor, which includes print settings and makes Photoshop contact the printer. Scripts now ask only
for the property they need (targetLayersIDs, hasBackgroundLayer). Decisions 0006/0008 blamed resolution changes
and the progress bar; the resolution change may have had the same effect, the progress bar did not.

## 0010: Cards hold together with linked layers, not smart objects
The user wants a card to move as one piece. Prototype (commit 29e45f5, prototype/smart-card): smart-object cards
edited by double-click worked (caught in ~0.2 s, edit ~0.85 s) but the tab flashed on every double-click and save,
which Photoshop can't hide. Photoshop's native layer linking moves all parts together with no script, no flash,
and keeps text editable on the canvas, so each card's shape, headline and text are linked.

## 0011: Connect by dragging a connector dot
The user wants to make arrows by click-and-drag and decide the direction by dragging. Scripts can't follow a mouse
drag, but they see a moved layer: each card gets an unlinked dot layer; a dot moved away from its card while the
card stayed is a drop (arrow to the card under it, or a new connected card), then the dot is put back. Flip fixes
directions; shape buttons change selected cards ("Add / change"), and a new card is left unselected so repeated
clicks keep adding.

## 0012: Chosen connection points instead of one dot (or eight everywhere)
The user wants arrows between specific sides, but no clutter, and hover can't be detected by scripts. Cards have up
to 8 points, only switched-on ones exist (default bottom), chosen with a 3x3 picker for the selected cards or for
new cards; points used by arrows can't be switched off. Links remember start and end points; drag detection only
looks at the dragged (selected) point, so it stays fast. "Children go" is removed (Add child goes right).

## 0013: Simpler panel; the picker shows what exists and what is locked
The user removed the Build section and the Export button from the panel (their scripts stay) and wanted one
"Toggle points" button. The picker now shows blue = wanted, grey = none, a dot = the point exists on the canvas,
a lock = an arrow uses it (disconnect first). A blue square without a dot (wanted but missing) adds the point when
clicked, so mismatches are visible and fixable from the panel.

## 0014: The picker is the wanted state
Refines 0013 after the user's description: blue = the card has a point there (missing ones are created as soon as
the card is selected), grey = no point (an unlocked one is removed). A click flips blue/grey; locked points stay.

## 0015: One busy flag for all script engines; strict layer existence
The user's Layers panel showed only "point 6" while the picker claimed 8 points. The panel runs in its own
ExtendScript engine; the notifier fired during its action (in the main engine, where $.global.LD_BUSY was not set),
loaded the old diagram data and removed the new points; and LD.exists accepted stale ids. Now LD.run sets a busy
flag in Photoshop's shared custom options (60 s expiry) that the notifier respects, and a layer only exists if
Photoshop returns exactly that id.

## 0016: New-card points are one Photoshop-wide setting; a dot means connected
Corrects 0013/0014 after the user's explanation: with nothing selected, blue squares are the points every new card
gets, for all documents, the panel and the keyboard scripts (stored in Photoshop's persistent custom options; it was
per document and per script engine, so new cards sometimes got only the default). With a card selected, blue = it
has a point there; a dot inside a square appears only when an arrow is connected to that point (locked).

## 0017: A connected point is the end of its arrow
User request: dragging a connected point must not make a new card. Dropped on another card, the arrow end moves
there (target's switched-on point nearest the drop); dropped on empty space, the arrow is disconnected (deleted);
dropped on its own card, nothing changes. Unconnected points keep connect / new-card behaviour (0011, 0012).

## 0018: With a card selected the picker mirrors the canvas; the panel watches the selection itself
User: the picker must match the dots on the selected card (no dot = grey). The panel never noticed canvas
selections on the user's machine (Photoshop's select notification didn't arrive), so it showed the new-card
setting. Now the panel polls a cheap selection fingerprint (~1 s) and refreshes on change; a selected card's picker
state is read from its point layers (plus points arrows use), and a point deleted by hand switches off instead of
being recreated (replaces the auto-create part of 0014).

## 0019: Picker squares are toggle buttons
User: a square must behave like a toggle button you can see. A click flips it at once and the panel sends the exact
state (LD.setPoint(i, on)) instead of "toggle"; refreshes that started before the click are ignored; if Photoshop
can't do it (locked, drawing failed) the next refresh shows the real state and the status line says why.

## 0020: Picker squares own their state (like the user's test button)
The user's test button (inline colour, own state) worked while the picker didn't: the picker re-painted every square
from Photoshop's report after each click, the report said "on", so every click sent "off" (dots could only be
removed). Now each square keeps its own on/off and colour, a click flips it and sends exactly that state, and
Photoshop's report only loads the squares when the selection or document changes. A refused change flips back.
Photoshop's wrong report itself is still to be found (the "PS:" line under the picker shows it).

## 0021: Picker state as a plain bit string
The user's screenshots showed Photoshop reporting the right points in words but "all on" for the squares, from the
same data: LD.geo.pickerState() misbehaves inside Photoshop's ExtendScript engine (correct in Node). The report
now carries "bits" (one 1/0/m per point) built in one plain loop, and the panel reads that.

## 0022: Ask which card to make on an empty-space drop
User request: dropping a free point on empty space asks which card to make (Rounded, Box, Diamond, Circle, Note;
the dragged card's shape is pre-selected; Cancel makes none). The question is asked in the notifier before the
history step starts, so cancelling leaves no undo step. The panel's test button and "PS:" line are removed now that
the picker works.

## 0023: Move an arrow end to another point of the same card by dragging
A connected point dropped within about three point widths of another point position of its own card moves the
arrow end(s) there (the point is created; the old one stays only if switched on). A free point dropped there just
goes back, without the "which card?" question.

## 0024: Tidy straightens arrows by small card moves; Cancel keeps the dragged point
Tidy keeps every chosen point and moves receiving cards (breadth first from chain starts) by at most
tidyMaxShift (120 px), never onto another card, so connected points line up; offsets under 2 px are drawn
straight. The "which card?" window could drop the selection, so the dragged point was not put back after Cancel;
the notifier now remembers the dragged point before asking.

## 0025: Card style applies to selected cards; 10 themes
Renamed "New card style" to "Card style": with cards selected a swatch or size restyles them (rebuilt with their
texts, points redrawn in the new colour and size, arrows re-routed); with nothing selected it sets the style for
new cards. The panel shows the selected cards' style. Themes doubled to 10 (Mint, Rose, Slate, Sunset, Forest);
a Node test keeps the panel swatches equal to the core themes. Arrows keep their own colour (0010-era choice).

## 0026: Several arrows between the same two cards
User: two cards sometimes need more than one arrow (there and back, or from different points). Dropping a point on
a card always adds an arrow unless an exact copy exists (same direction, start and end point). A connected point
dropped on the card its arrow already goes to now keeps the arrow (it used to delete it as a would-be loop).

## 0027: Tidy solves all arrows together (relaxation)
The first Tidy moved only the receiving card, arrow by arrow, so cards shared by several arrows (a card fed by two
others, loops) stayed crooked. Now every arrow that can be straight (points facing each other) is a wish "same y"
or "same x"; repeated passes pull both cards of each wish toward each other (cards with more arrows move less),
within tidyMaxShift per card and never onto another card, and the result is only used if more arrows end up
straight. Arrows that can't be straight (e.g. bottom -> left) keep their clean L route.

## 0028: Dropping a point uses distance, not "exactly inside"
User: the target was too small (inside the shape or exactly on a dot). Now the drop goes to the card whose
bounding box is nearest, if within dropReach (40 px, scaled with the card); the corners of a diamond's or circle's
box count. Several cards within reach: the nearest wins, including the dragged point's own card ("back").
Only when no card is within reach is it empty space (ask which card / disconnect).

## 0029: The panel polls for moves Photoshop doesn't report
Test run in Photoshop (Beta): dragging a point or card that is already selected fires no notifier event, so the
point stayed where it was let go (after Cancel in "which card?", or after clicking it first). The panel's selection
check (every 0.9 s) now also runs LD.pollMoved: if a selected point is away from its spot or a selected card's frame
changed, it runs the same update as the notifier. Only the selected layers are read, so it stays cheap; it needs the
panel open (a script-only setup still relies on the notifier).

## 0030: A separate redraw call fixes the display lag
After an automatic update Photoshop kept showing the old arrows and points until the next click. Hiding and
showing the Arrows and Dots groups makes it repaint, but only in a separate script call after the update (inside the
update it had no effect; app.refresh, history and reselect tricks did nothing). So an update that changed something
sets an app-wide "redraw wanted" flag and the panel calls LD.kickRedraw right after (its selection check and its
event refresh): Action Manager hide/show by id, so the selection stays and no undo step is added. Needs the panel
open; with it closed, notifier updates started by a click already showed correctly in the test.

## 0031: An action never leaves a different selection behind
Release test: Card Style, Tidy, Show Points, Fix Arrows and Export left the Diagram or Dots group selected (selecting
by layer on the way), so the next panel click acted on the wrong thing. Now an action that started with nothing
selected ends with nothing selected, restyled cards are selected again (their layers are new), and points are hidden
and shown by id. Runner checks cover it.

## 0032: Releases ship a ready-to-install zip
Installing from GitHub's source zip meant reading the README, and some users don't trust running a .bat. The
release now has its own zip (release/make-release.ps1): HOW TO INSTALL.txt, Install.bat, an "Install by hand"
folder whose Adobe\CEP\extensions\LiveDiagram path is dragged into %APPDATA% as is (no folders to make) plus .reg
files for the one setting, and the shortcut scripts. Install.bat copies from that folder when present, else from
panel + lib (git clone), and waits while Photoshop is open. No signed .zxp (needs a certificate and an extra tool).
