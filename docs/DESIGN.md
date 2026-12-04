# Design

Vision in `README.md`.

- **Canvas-first.** The diagram lives in the Photoshop document; the user edits it by dragging and resizing
  layers and by clicking panel buttons. No text syntax is needed to work on it.
- **ExtendScript core, no Creative Cloud app needed.** Every action (add card, add child, connect, re-route
  arrows) is a plain `.jsx` script, the technology already proven on the user's machine. The user runs them from
  keyboard shortcuts / File > Scripts, installed by copying files into `Presets/Scripts`.
- **Arrows follow via Photoshop notifiers** (`app.notifiers`, the Script Events Manager mechanism): a small script
  runs after every move/transform and re-routes the arrows of diagram cards it touched; anything else is ignored.
- **Optional CEP panel later** (buttons that call the same scripts, installed by copying a folder + one registry
  key). It is only a convenience shell: if Photoshop ever refuses to load it, everything still works.
- **Release zip** (`release/make-release.ps1` -> `dist/Live-Diagram-<version>.zip`): `HOW TO INSTALL.txt`,
  `Install.bat` / `Uninstall.bat`, an *Install by hand* folder (a ready `Adobe\CEP\extensions\LiveDiagram` tree to
  drag into `%APPDATA%`, plus `.reg` files for the registry key) and *Shortcut scripts (optional)* (decision 0032).
- **Cards** are groups of plain layers: a vector shape, a headline text layer and a smaller body text layer
  (lorem ipsum placeholder). Arrows are vector shape layers. Everything stays editable without the plugin.
- **Connections** are remembered by the panel from layer data, so they survive hand edits (moves, renames).
- The existing `.jsx` scripts (DrawDiagram, ConnectLayers) stay as they are; their text syntax comes to the panel
  in M2.
- **Resolution independent without touching the document:** paths and font sizes are scaled by 72 / resolution;
  how Photoshop scales paragraph text boxes is measured once per resolution with a hidden test text. The document
  resolution is never changed (that triggers printer queries on Windows).
- **Right-angled arrows:** routes are straight, L (sideways then into the target's top/bottom), L (down then
  sideways), Z or U shaped, and the first one that crosses no other card is used. The notifier also listens to
  layer selection as an extra trigger, and logs what it did to test/out/events.log.
- **Busy feedback** comes from the panel (spinner, disabled buttons). Photoshop's progress bar is not used: it is
  suspected of triggering the "Waiting for printer connection" pop-up; the panel's Check button times the suspects.
- **No printer queries:** never read the whole document descriptor (it builds print settings); read single
  properties. Every action records step timings (`timing.txt` in the panel folder) to catch slow calls.
- **Cards hold together** through Photoshop's layer linking (shape + headline + text): grabbing any part moves or
  transforms the whole card natively. Fix Arrows links older cards.
- **Connection points** (Diagram > Dots > one group per card, on top, not linked): up to 8 per card, only the switched-on
  ones exist; dragging one onto a card connects point to nearest point, onto empty space makes a connected card;
  detected in the same sync that re-attaches arrows, by looking at the selected (dragged) point only.
- **Panel poll as a backup trigger:** Photoshop sends no event when the Move tool drags a layer that was already
  selected, so the panel's once-a-second selection check also asks whether a selected point or card moved
  (`LD.pollMoved`, selected layers only) and then runs the same update as the notifier.
- **Redraw after an automatic update:** Photoshop doesn't repaint script changes made in an event handler, so the
  update sets a "redraw wanted" flag and the panel, in a separate call, hides and shows the Arrows and Dots groups
  (`LD.kickRedraw`, by layer id: selection and history untouched).
- **Selection is the user's:** every action restores the selection it started with (nothing stays nothing); when
  it replaces the selected layers (restyle) it selects the same cards again.
- **Global text** (fonts + sizes) per document; **Export PNG** hides the points while saving a copy.
- **Panel stays in step:** it registers for Photoshop's select / move / transform / make / delete events and refreshes
  its state shortly after each (after the automatic update ran); picker clicks show the new colour at once.
