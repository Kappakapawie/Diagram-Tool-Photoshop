# Photoshop diagram scripts

ExtendScript (`.jsx`) scripts for drawing diagrams in Photoshop. No install, no plugins and no developer mode
needed; they run in any Photoshop from CS6 to the current version.

**Easiest install (Windows):** on the GitHub *Releases* page download **`Live-Diagram-<version>.zip`**
(not "Source code"), unzip it and follow `HOW TO INSTALL.txt`: close Photoshop, double-click `Install.bat`, open
*Window → Extensions (legacy) → Live Diagram*. The zip also has an *Install by hand* folder (no script: a ready
`Adobe` folder to drag into `%APPDATA%` and a `.reg` file) and the shortcut scripts. Build the zip with
`powershell -ExecutionPolicy Bypass -File release\make-release.ps1` (writes `dist\`).

**Run:** Photoshop → *File → Scripts → Browse…* → pick the `.jsx` file.
**Install permanently:** copy the files into Photoshop's `Presets/Scripts` folder (e.g.
`C:\Program Files\Adobe\Adobe Photoshop 2026\Presets\Scripts` or
`/Applications/Adobe Photoshop 2026/Presets/Scripts`) and restart. They then appear under *File → Scripts*, and you
can give them a keyboard shortcut in *Edit → Keyboard Shortcuts → Application Menus → File → Scripts*.

**Updating:** double-click **`Update.bat`**. It pulls the newest version from GitHub into this folder and, if
the panel is installed, offers to update it too (close Photoshop first).

## Live Diagram panel (buttons for everything)

A docked panel with one-click buttons for all live diagram actions. Optional: the scripts below do the same
without it.

**Install (Windows, no admin rights, no Creative Cloud):** close Photoshop, double-click **`Install.bat`**, start
Photoshop and open **Window → Extensions (legacy) → Live Diagram**. Dock it next to Layers. Run `Install.bat`
again after updating; it replaces the old version. **`Uninstall.bat`** removes it (and asks before removing the
"allow home-made panels" setting, which other panels may use).

| Panel | What it does |
|---|---|
| **Add / change** row | Rounded card, box, diamond, circle, note (hover for tooltips). With cards selected, the button **changes** them into that shape (texts, arrows and colours are kept) |
| **Keep arrows attached** | Arrows re-attach on their own when you move or resize cards (same as the Setup / Remove Setup scripts) |
| **Points** picker | 3×3 squares (middle unused), for the selected cards or, with nothing selected, for new cards (default: bottom only). With nothing selected: blue squares are the points every new card gets (one setting for all documents). With cards selected: blue = the card has a point there, grey = no point; a click switches it. A dot = an arrow is connected to that point, so it's locked (delete that arrow's layer to unlock) |
| **Text (all cards)** | Headline font + size and text font + size for every card in the document (your installed fonts) |
| **Tidy (straighten arrows)** | Nudges cards a little (each at most ~120 px, never onto another card) so that every arrow that can be straight becomes straight, solving all arrows together; arrows between points that don't face each other keep their clean L shape. One Ctrl+Z undoes it |
| **Toggle points** | Shows / hides all connection points in the document (hide them before exporting) |

Add child, Connect, Flip arrows, Fix arrows and Export PNG are available as scripts (see the table below).
| **Card style** | Colour theme (Light, Dark, Warm, Blueprint, Mono, Mint, Rose, Slate, Sunset, Forest) and size S / M / L. With cards selected it restyles them (texts, points and arrows kept; size scales around the centre) and shows their current style; with nothing selected it is the style for new cards |
| Status line | Spinner + "Working..." while Photoshop is busy (buttons are disabled), then the result |

macOS (not tested): copy the `panel` folder and `lib` into
`~/Library/Application Support/Adobe/CEP/extensions/LiveDiagram/` (lib inside it), then run
`defaults write com.adobe.CSXS.11 PlayerDebugMode 1` in Terminal.

## Live diagrams: draw and keep updating on the canvas

Small scripts you put on keyboard shortcuts. You draw by pressing keys and dragging things around in Photoshop;
the scripts add cards and keep the arrows attached. Everything is plain shape and text layers, so anyone can open
and edit the file without the scripts.

| Script | What it does |
|---|---|
| `Diagram - Add Card (Rounded / Box / Diamond / Circle)` | Adds a card in free space: a bold headline and smaller lorem ipsum text to overwrite with the Type tool |
| `Diagram - Add Note` | Adds a yellow text note (no border) |
| `Diagram - Add Child` | Adds a connected card next to the selected card (select any layer inside it) |
| `Diagram - Toggle Direction` | Children go to the right (mind maps, trees) or below (flowcharts) |
| `Diagram - Connect` | Connects the selected cards (Ctrl/Cmd-click them in the Layers panel), in reading order |
| `Diagram - Flip Arrows` | Reverses the selected arrows, and arrows whose two cards are both selected |
| `Diagram - Show Or Hide Points` | Shows or hides the connection points |
| `Diagram - Tidy` | Straightens arrows by lining up connected points with small card moves |
| `Diagram - Export PNG` | Saves a PNG without the connection points |
| `Diagram - Fix Arrows` | Re-attaches every arrow and re-fits resized cards, by hand |
| `Diagram - Setup` / `Remove Setup` | Turns automatic arrow following on / off |

**Install (no Creative Cloud app, no plugin, nothing to approve):**

1. Copy this whole folder (with `lib`) into Photoshop's `Presets\Scripts` folder, e.g.
   `C:\Program Files\Adobe\Adobe Photoshop (Beta)\Presets\Scripts\Diagram-Tool-Photoshop`, and restart Photoshop.
   (Or skip this and run the scripts with *File → Scripts → Browse…*; shortcuts then aren't possible.)
2. Run **File → Scripts → Diagram - Setup** once. From then on, arrows follow when you move or resize cards.
   Run it again if you move the folder.
3. Give the scripts keyboard shortcuts: **Edit → Keyboard Shortcuts…** → *Shortcuts For: Application Menus* →
   open **File → Scripts** → click a script → press the keys → **Accept**. Suggestion: F2 Add Card (Rounded),
   F3 Add Child, F4 Connect, F5 Add Note, F6 Toggle Direction, F7 Fix Arrows.

**Letting go of a point** counts as on a card when you're inside it or within about 40 px of it (`dropReach` in the settings); the nearest card wins.
Dragging a point or card that is already selected also works while the panel is open: Photoshop doesn't report that drag, so the panel checks about once a second and updates then.

**Connection points:** cards have up to 8 points (top-left ... bottom-right); new cards get only a bottom point,
switch more on with the panel's point picker. Drag a point with the Move tool (Auto-Select on) onto another card:
the arrow starts at that point and ends at the target's switched-on point nearest your drop. Drop it on empty space:
a window asks which kind of card to make there (Enter keeps the same shape, Cancel makes none). The point jumps back afterwards. Points used by an arrow can't be switched off.
A point that already has an arrow is that arrow's end: drag it onto another card to move the arrow there,
near another point of the same card to move the arrow to that point, or onto empty space to disconnect it.

**Add / change:** with cards selected, the Add Card scripts and buttons change those cards into the new shape instead of adding one.

**Working with it:** a card's shape, headline and text are linked (chain icon in the Layers panel), so grabbing any part moves the whole card. Move cards with the Move tool or arrow keys and resize them with Free Transform (Ctrl+T) on
the card's group; the text re-flows at its normal size instead of stretching. Edit texts with the Type tool. Delete
a card or an arrow by deleting its layer; the rest updates on the next move or with Fix Arrows. Undoing a move takes
two Ctrl+Z presses (the arrow fix, then the move). After an undo, press Fix Arrows if arrows look off.

**Limits:** arrows are straight, edge to edge. When a card is resized, its texts are re-made at the default
font, size and colour (the words are kept). The diagram data is kept in the document's File Info
("Instructions" field); don't edit that field.

**Log:** every action and automatic update is written to `%APPDATA%\LiveDiagram\events.log` (paste that into the Explorer address bar); send it along when something behaves oddly.

**Tests:** `test/NotifierSmokeTest.jsx` (run twice) checks that Photoshop runs scripts after a move;
`test/RunLiveTest.jsx` runs every action at 72 and 144 ppi and writes `test/out/live-log.txt` plus PNGs;
`node test/node/live-core.test.js` tests the geometry without Photoshop.

## DrawDiagram.jsx: text in, diagram out

Type the diagram, one link per line. The script lays it out automatically (in ranks, with fewer crossings, and
loops routed around the side) and draws it.

```
(Start) -> [Load data] -> <Valid?>
<Valid?> -> [Process] : yes
<Valid?> -> [Show error] : no
[Show error] -> [Load data]
[Process] -> ((Done)){#9fe0a0}
```

| Write | Gives |
|---|---|
| `[Box]` `(Rounded)` `<Diamond>` `((Circle))` | node shapes (plain text uses the default shape) |
| `{#ffcc00}` after a node | that node's fill colour |
| `A -> B`, `A <-> B`, `A -- B` | arrow, two-way arrow, plain line |
| `A -> B -> C` | chains |
| `A -> B : label` | text on the (last) link |
| `First line\nSecond line` | a line break inside a node |
| `# ...` | a comment |

The dialog also sets the direction (top to bottom or left to right), gaps, box size, corner radius, font
(its PostScript name, e.g. `ArialMT`, `Helvetica-Bold`, `SegoeUI`), font size, line widths and colours. It can draw
into a new document sized to fit, or centred into the open document. *Load…/Save…* keep diagram texts as `.txt`;
the last diagram and settings are remembered.

The result is fully editable: a **Diagram** group with **Boxes** (one group per node: a vector shape layer with a
stroke layer style, plus a text layer) and **Links** (vector shape layers and label text layers). It is one undo
step.

## ConnectLayers.jsx: arrows between your own layers

For diagrams you lay out by hand. Select two or more layers (Ctrl/Cmd-click in the Layers panel) and run the
script. It chains them in reading order (left to right, or top to bottom if they are stacked) with arrows from edge
to edge. You can choose arrow, two-way or line, the width, the gap and the colour. If you move a box, delete its
arrow and run the script again.
