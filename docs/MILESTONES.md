# Milestones

## M1: Core live-drawing panel
- Goals: G1, G2, G3
- Done when:
  - Installs by copying files only (no Creative Cloud app) and runs in Photoshop (Beta) and Photoshop 2025/2026;
    each action has a script the user can put on a keyboard shortcut.
  - Buttons add a card (box, rounded, diamond, circle) with a headline and smaller lorem ipsum body text, plus a
    plain text note, at a fixed default size (about 260x150 px).
  - "Add child" adds a connected card next to the selected one, in the direction set by a toggle (right for mind
    maps/trees, down for flowcharts), stacked next to its siblings without overlapping.
  - "Connect" links the selected cards with an arrow.
  - Arrows follow when cards are moved or resized; card text re-fits after a resize.
- Status: active

## M2: Tidy and text import
- Goals: G1, G3
- Done when: a "Tidy" action re-arranges a flowchart or tree neatly; the DrawDiagram text syntax can be imported
  into a live diagram; optional CEP button panel over the same scripts.
- Status: planned

## M3: Cards as smart objects (later; feasibility first)
- Goals: G2, G3, plus a new scalability goal to define when this starts
- Idea (user): nest each card in a smart object so it scales cleanly, and still live-edit card contents while
  working on the diagram.
- Open questions to settle first (throwaway prototype):
  - Can the scripts create a card as a smart object and still find its frame for arrows? (Bounds of a smart object
    layer are readable, so arrows likely still work.)
  - Editing: a smart object opens as a separate .psb tab; how do headline/body edits get in with minimal input, and
    do changes sync back without extra clicks?
  - Scaling: smart objects scale their contents, so non-uniform resizes would stretch the text - does that fit the
    "text re-flows on resize" behaviour of M1, or does M3 replace it?
  - Linked vs embedded smart objects (shared card templates that update everywhere).
- Done when: _TBD_ (after the prototype)
- Status: planned
