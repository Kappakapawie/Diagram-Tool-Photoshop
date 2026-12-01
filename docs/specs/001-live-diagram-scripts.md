Status: ready-for-agent
Blocked by: None

# 001: Live diagram scripts (cards, children, connections, arrows that follow)

- Milestone: **M1: Core live-drawing scripts**
- Goals: **G1** fast adding, **G2** arrows never break, **G3** stays editable
- Decisions: 0004 (placeholder cards, no status), 0005 (ExtendScript + notifiers, no Creative Cloud; supersedes 0003)

## Problem Statement

I'm a game developer keeping a diagram of my game (flows, food chains, upgrade and quest trees) in Photoshop and
updating it as the game progresses. Today's `DrawDiagram.jsx` redraws a whole diagram from text in one go: as soon
as I move a box by hand the arrows no longer fit, and adding one idea means retyping the text and redrawing.
I want to work on the diagram live, on the canvas, with as little input as possible, and without installing the
Creative Cloud app or any plugin.

## Solution

A set of small Photoshop scripts, each one an action I put on a keyboard shortcut (or run from File > Scripts):

- **Add card** (box, rounded box, diamond, circle) and **Add note**: a card appears with a bold headline and smaller
  lorem ipsum body text that I then overwrite with Photoshop's own text tool.
- **Add child**: with a card selected, a new card appears next to it, already connected with an arrow, placed to
  the right or below (a direction toggle) and stacked next to its earlier children without overlapping.
- **Connect**: links the selected cards with arrows.
- **Arrows follow**: when I move or resize cards with Photoshop's normal tools, their arrows re-attach on their own
  within about a second; resizing a card also re-fits its text instead of stretching it.
- **Setup** turns the automatic following on once per computer; **Fix arrows** does the same by hand as a fallback.

Everything stays ordinary Photoshop layers, so anyone can open and edit the file without the scripts.

## User Stories

1. As a game developer, I want to add a rounded card with one key press, so that capturing an idea costs no effort.
2. As a game developer, I want to add a plain box, a diamond and a circle the same way, so that I can draw steps, decisions and start/end points.
3. As a game developer, I want a new card to show a bold headline and smaller lorem ipsum body text, so that it already looks like a finished card and I only overwrite the words.
4. As a game developer, I want the headline and body to be separate, normal text layers, so that I can edit them with the Type tool.
5. As a game developer, I want new cards to have a fixed default size (about 260 x 150 px), so that the diagram looks consistent.
6. As a game developer, I want a new card that is not a child to appear in free space near the middle of the canvas, so that it never lands on top of another card.
7. As a game developer, I want to add a text-only note, so that I can annotate the diagram without a box.
8. As a game developer, I want "Add child" on a selected card to create a new card next to it, already connected, so that growing a tree or flow takes one key press (G1).
9. As a game developer, I want "Add child" to work when I have selected any layer inside a card (its shape or text), so that I don't have to select the card group exactly.
10. As a game developer, I want a direction toggle (right for mind maps and trees, down for flowcharts), so that children go where my diagram type needs them.
11. As a game developer, I want a new child to stack next to its earlier siblings without overlapping any card, so that I never have to tidy up after adding.
12. As a game developer, I want the new child to be selected after it is created, so that pressing "Add child" again keeps building the chain, and "Add child" on the parent adds a sibling.
13. As a game developer, I want to select two or more cards and connect them with one action, so that I can link existing cards.
14. As a game developer, I want connecting more than two cards to chain them in reading order, so that a row or column of cards links up in one go.
15. As a game developer, I want connecting two cards that are already connected to do nothing, so that I don't get duplicate arrows.
16. As a game developer, I want arrows to run from card edge to card edge with an arrowhead at the target, so that the direction is clear.
17. As a game developer, I want arrows to sit behind all cards, so that they never cover text.
18. As a game developer, I want the arrows of a card to re-attach automatically after I move it with the Move tool or arrow keys, so that the diagram never breaks (G2).
19. As a game developer, I want arrows to re-attach after I move several cards at once, so that rearranging a whole branch works too.
20. As a game developer, I want arrows to re-attach after I resize a card with Free Transform, so that resizing is as safe as moving.
21. As a game developer, I want a resized card's text to keep its font sizes and re-flow inside the new card size, so that text is never stretched or squashed.
22. As a game developer, I want the automatic re-attach to be a single, named undo step, so that undo stays predictable.
23. As a game developer, I want the automatic updates to ignore layers and documents that aren't diagram cards, so that my normal Photoshop work is never slowed down or changed.
24. As a game developer, I want a "Fix arrows" action that re-attaches every arrow in the document, so that I have a manual fallback if the automatic one is off.
25. As a game developer, I want deleting a card to also remove its arrows the next time arrows update, so that no loose arrows stay behind.
26. As a game developer, I want an arrow I deleted by hand to count as a removed connection, so that the scripts don't bring it back.
27. As a game developer, I want renaming, recolouring or editing the text of a card by hand not to break its connections, so that the diagram survives normal editing (G3).
28. As a game developer, I want the card group's layer name to follow its headline, so that the Layers panel stays readable.
29. As a game developer, I want a "Setup" script that turns on automatic arrow following once, so that I never have to open the Script Events Manager.
30. As a game developer, I want a "Remove setup" script, so that I can switch the automatic behaviour off again.
31. As a game developer, I want install to be "copy the Scripts folder", with no Creative Cloud app, plugin or registry change, so that I and anyone I share it with can use it.
32. As a game developer, I want a short how-to for giving each script a keyboard shortcut, so that every action really is one key press.
33. As a game developer, I want the scripts to work in Photoshop (Beta) and Photoshop 2025/2026, so that I can use either.
34. As a game developer, I want the scripts to work in documents of any resolution (72, 144, 300 ppi), so that I don't hit the 2x-size bugs again.
35. As a colleague who only opens my PSD, I want the diagram to be plain shape and text layers, so that I can view and edit it without the scripts (G3).
36. As a game developer, I want colours, fonts and default sizes in one settings block, so that the look can be changed in one place.
37. As a game developer, I want a clear message when an action can't run (no document open, nothing selected, fewer than two cards to connect), so that I know what to do.
38. As a game developer, I want the existing DrawDiagram.jsx and ConnectLayers.jsx to keep working unchanged, so that nothing I already use breaks.

## Implementation Decisions

- **Shared core library, included by every action script.** Plain ES3 ExtendScript (no let/const, no arrow
  functions, no Array.indexOf, no JSON object: the same rules as DrawDiagram.jsx). It holds the settings block
  (sizes, colours, fonts, gaps, lorem text) and is split into two parts:
  - **Geometry core (pure, no Photoshop calls):** card outline points for each shape; free-spot search for a new
    card; child placement given parent, direction and existing cards; the arrow polyline from card edge to card
    edge (reusing DrawDiagram's clip-to-outline and arrow-polygon logic); the text boxes (headline line, body box)
    for a card of a given size and shape. Input and output are plain objects with pixel coordinates.
  - **Document adapter (Photoshop calls):** reads cards and connections from the document, creates and updates
    layers, converts pixels to path points (x 72 / resolution) and text sizes to points, and swaps the path-handle
    order as already proven in DrawDiagram.jsx.
- **Card = one layer group** inside a top-level "Diagram" group: a vector shape layer (solid fill + stroke style),
  a headline point/paragraph text layer and a body paragraph text layer. The card's frame is the shape layer's
  bounds. Arrows are vector shape layers in an "Arrows" group placed below the cards.
- **Identity and connections live in document metadata**, keyed by Photoshop layer IDs (stable across renames,
  moves and reordering): for each card its group ID, shape ID, text IDs, shape type and last known frame; for each
  connection the two card IDs and its arrow layer ID; plus the direction toggle. Every action first reconciles the
  metadata with the actual layers: missing card -> drop it and its connections; missing arrow -> drop that
  connection (stories 25-27).
- **Arrow following uses Photoshop notifiers.** Setup enables notifiers and registers one handler script for the
  move and transform events (and delete, for cleanup). The handler exits immediately unless the active document
  has diagram metadata. It finds cards whose frame changed since the last known frame, re-fits text for resized
  ones, rebuilds only the arrows touching them, stores the new frames, and runs inside one named history step
  ("Fix arrows"). A re-entrancy guard stops it from reacting to its own changes. Remove setup unregisters only our
  handler, leaving other notifiers alone.
- **Rebuilding an arrow** deletes the old arrow layer and draws a new one in the Arrows group, then stores the new
  layer ID. That is simpler and more reliable than editing an existing vector mask.
- **Resized cards:** detected when the shape bounds' size differs from the stored frame. The shape is redrawn at
  the new frame, text sizes are reset to the defaults and the text boxes are re-flowed for the new size.
- **Actions (one script each):** Add Card - Box, Add Card - Rounded, Add Card - Diamond, Add Card - Circle,
  Add Note, Add Child, Connect, Toggle Direction, Fix Arrows, Setup, Remove Setup. Add Child uses the selected
  card's shape type. "Selected card" = the card containing the active layer; Connect reads all selected layers and
  maps each to its card.
- **Placement:** a new free card goes to the first free spot found by searching outward from the canvas centre
  on a grid of the default card size plus gap. Add Child places the child one gap away from the parent in the
  toggle direction, aligned with the parent, then moves it along the cross axis past its siblings and any other
  card it would overlap.
- **Install:** copy the scripts folder into Photoshop's Presets/Scripts (or run via File > Scripts > Browse),
  then run Setup once. The README gets a keyboard-shortcut how-to. No Creative Cloud, plugin or registry change.
- **Existing scripts untouched:** DrawDiagram.jsx and ConnectLayers.jsx stay as they are; sharing code with them
  is M2 work.

## Testing Decisions

- **A good test checks behaviour you can see from outside:** where cards and arrows end up, which layers exist,
  what text they contain. It doesn't check internal helpers or the exact layer-creation calls.
- **Seam 1: geometry core in Node (runs in the cloud session).** The core library is loaded into Node the same
  way the DrawDiagram layout was tested, and scenario tests cover: free-spot placement never overlaps, children
  stack without overlap in both directions, arrows start and end on card outlines for every shape, resized
  frames give text boxes inside the card, and resolution conversion. Plus an SVG render of the scenarios for a
  visual check.
- **Seam 2: Photoshop scenario runner (run by the user, like test/RunDiagramTest.jsx).** One script runs the real
  actions in a new document with no dialogs: add cards of every shape, add children in both directions, connect,
  move and resize cards and then call the notifier handler exactly as Photoshop would, delete a card and an arrow,
  and repeat at 72 and 144 ppi. It writes a log line per scenario (OK/FAIL with the error) and PNGs.
- **One manual check** the runner can't do: after Setup, really drag a card with the Move tool and confirm the
  arrows follow (this proves the notifier is registered).
- **Prior art:** the Node layout harness and test/RunDiagramTest.jsx from DrawDiagram.

## Out of Scope

- Status marking (done / in progress / planned) - decision 0004.
- Tidy / auto-layout of an existing diagram, and importing DrawDiagram's text syntax (M2).
- The optional CEP button panel (M2).
- UXP plugins and anything that needs the Creative Cloud app - decision 0005.
- (Moved into scope 2026-12-01, decision 0007: arrows are right-angled and avoid other cards.)
- Editing card text from a script or dialog; text is edited with Photoshop's Type tool.

## Further Notes

- **First ticket is a notifier smoke test:** register a handler for the move event and confirm it runs on the
  user's Photoshop (Beta) and 2025/2026. Everything else in G2 depends on it. If notifiers don't fire there, G2
  falls back to the Fix Arrows shortcut (one key press) and this spec is revisited.
- An automatic re-attach is its own history step, so undoing a move takes two undo presses (the arrow fix, then
  the move). This is known and accepted for M1.
- The scripts only run when the user acts, so there is no background process.
- 2026-12-01 change (user): arrows use only 90-degree angles (straight, L, Z or U shape, picking one that
  crosses no other card), and selecting a layer is also a trigger for the arrow update (decision 0007).
