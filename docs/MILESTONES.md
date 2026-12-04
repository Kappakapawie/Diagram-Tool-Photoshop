# Milestones

## M1: Core live-drawing scripts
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
- Status: done

## M2: Button panel
- Goals: G1, G3
- Done when: a docked CEP panel (installed with Install.bat: no admin, no Creative Cloud) has icon buttons with
  tooltips for every action, shows and switches the child direction and automatic arrow following, shows when an
  action is running, and offers colour/size presets for new cards; the scripts keep working without it.
- Status: done

## M2b: Tidy and text import
- Goals: G1, G3
- Done when: a "Tidy" action re-arranges a flowchart or tree neatly; the DrawDiagram text syntax can be imported
  into a live diagram.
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
- Status: done (decided 2026-12-01: prototype showed unavoidable tab flashing; cards use linked layers instead, decision 0010)

## M4: Section frames
- Goals: G1, G2, G3
- Done when: titled section frames hold cards (explicit membership), auto-fit around their cards, can be dragged as
  one (cards move with them, arrows follow), connected like cards, coloured per section and collapsed/expanded;
  all from the panel and from scripts.
- Status: planned (parked 2026-12-01: the user meant a per-card container; see M3)

## M5: Faster editing on the canvas
- Goals: G1, G2, G3
- Done when: dragging a card's connector dot onto another card makes an arrow (onto empty space: a new connected
  card); the shape buttons change selected cards instead of adding; a Flip button reverses selected arrows; dots
  can be hidden.
- Status: done (checked in the v1.0 release test, 2026-12-04)

## M6: Connection points, global text, export
- Goals: G1, G2, G3
- Done when: cards have up to 8 connection points chosen with a 3x3 picker (default bottom; used points stay),
  arrows start from and attach to them (drop nearest); one global headline/text size and font re-flows all cards; the
  panel drops "Children go", renames "Arrows follow" to "Keep arrows attached", and has Export (clean PNG) next to
  a Show points switch.
- Status: done (verified by the user in Photoshop; Tidy and drag refinements added)

## Release v1.0.0
- Done when: the release checklist (docs/RELEASE_TEST.md) passes on the PC, the panel version is 1.0.0, release
  notes are in CHANGELOG.md, and v1.0.0 is tagged with a GitHub release.
- Status: done (2026-12-04)
