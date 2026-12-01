# Design

Vision in `README.md`.

- **Canvas-first.** The diagram lives in the Photoshop document; the user edits it by dragging and resizing
  layers and by clicking panel buttons. No text syntax is needed to work on it.
- **UXP panel** (docked, always open), not one-shot `.jsx` scripts: it can listen to Photoshop events (move,
  transform) and keep arrows attached without a click.
- **Cards** are groups of plain layers: a vector shape, a headline text layer and a smaller body text layer
  (lorem ipsum placeholder). Arrows are vector shape layers. Everything stays editable without the plugin.
- **Connections** are remembered by the panel from layer data, so they survive hand edits (moves, renames).
- The existing `.jsx` scripts (DrawDiagram, ConnectLayers) stay as they are; their text syntax comes to the panel
  in M2.
