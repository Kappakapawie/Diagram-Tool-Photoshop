Status: ready-for-agent
Blocked by: None

# 004: Connector dots, change shape, flip arrows

- Milestone: **M5: Faster editing on the canvas**
- Goals: **G1** fast adding (one drag = one arrow or a new connected card), **G2** arrows never break, **G3** stays editable
- Decisions: 0005 (ExtendScript + notifiers), 0007 (right-angled arrows), 0010 (linked card layers)

## Problem Statement

Connecting cards needs selecting two cards and clicking Connect, and the direction is decided by reading order, so
I often get arrows the wrong way round and there's no easy way to fix them. And when I want a card to be a
different shape I have to make a new card and copy the text over.

## Solution

Every card gets a small **connector dot** on its edge (right edge when children go right, bottom edge when they go
below). Drag the dot with the Move tool and drop it on another card: an arrow is drawn from the dot's card to
that card, and the dot jumps back. Drop it on empty space: a new connected card appears there. A **⇄ Flip** button
reverses the selected arrows. The panel's **Add** row becomes **Add / change**: with cards selected, a shape
button changes them to that shape instead of adding a new card. A **Show dots** switch hides the dots for
screenshots and exports.

## User Stories

1. As a game developer, I want a small dot on every card, so that I can see where to start an arrow.
2. As a game developer, I want to drag the dot onto another card to connect them, so that making an arrow is one drag.
3. As a game developer, I want the arrow to point from the dot's card to the card I dropped it on, so that the direction is simply the way I dragged.
4. As a game developer, I want the dot to jump back to its card after the drop, so that it's ready for the next arrow.
5. As a game developer, I want dropping the dot on empty space to create a new connected card there (same shape, current style), so that growing a diagram is one drag.
6. As a game developer, I want dropping the dot on a card it's already connected to (either way) to do nothing, so that I don't get duplicate arrows.
7. As a game developer, I want dropping the dot back on its own card to do nothing, so that a mis-drag is harmless.
8. As a game developer, I want the dot to sit on the right edge when children go right and on the bottom edge when they go below, so that it's where arrows usually leave.
9. As a game developer, I want the dot to move with its card, so that it's always on the card.
10. As a game developer, I want dots not to be linked to the card, so that dragging a dot never moves the card.
11. As a game developer, I want a Show dots switch in the panel, so that I can hide them for screenshots and exports.
12. As a game developer, I want older cards to get a dot after Fix arrows, so that existing diagrams work too.
13. As a game developer, I want a ⇄ Flip button that reverses every selected arrow and every arrow whose two cards are both selected, so that I can fix directions, also for several arrows at once.
14. As a game developer, I want Flip to say what to select when nothing it can flip is selected, so that I know what to do.
15. As a game developer, I want the Add row to be called "Add / change", so that its second use is visible.
16. As a game developer, I want a shape button to change all selected cards to that shape, so that I don't have to rebuild cards.
17. As a game developer, I want a changed card to keep its texts, connections, colours and centre position, so that changing a shape changes only the shape.
18. As a game developer, I want a card changed into a note to keep its headline as the note's first line, and a note changed into a card to use its first line as the headline, so that no text is lost.
19. As a game developer, I want a shape button with no card selected to add a new card as before, so that adding still works.
20. As a game developer, I want shape changes and flips to be one undo step each, so that undo stays predictable.
21. As a game developer, I want keyboard scripts for Flip and Show/hide dots too, so that I can work without the panel.

## Implementation Decisions

- **Dots** are small round vector shape layers, one per card, in a "Dots" group at the top of the Diagram group,
  not linked to the card. Their size follows the card's scale. The model stores each card's dot layer id and a
  "dots shown" flag.
- **Drag detection** happens in the existing sync (notifier + Fix arrows): a dot whose centre is away from its place
  on the card while the card itself didn't move is a drop. The drop point is the dot's centre; the target is the card
  under it (any shape: by its outline); otherwise a new card is created centred on the drop point (source card's
  shape, document style) and connected. The dot is then put back. A dot that moved together with its card (card
  moved) is just re-placed. A missing dot is rebuilt.
- **Direction toggle** re-places every dot (right or bottom edge).
- **Flip** acts on: selected arrow layers, plus links whose two cards are both selected. It swaps from/to and redraws.
- **Change shape** (Add Card with cards selected): each selected card is rebuilt with the new shape in its group,
  centred where it was; its size is the new shape's default size times the card's current size relative to its old
  shape's default; links, theme and scale are kept; touching arrows are re-routed. Note conversions as in story 18.
- **Panel:** heading "Add / change"; tooltips say "Add (or change selected cards to) ..."; Build row gets ⇄ Flip;
  Settings get a "Show dots" switch. New scripts: Diagram - Flip Arrows, Diagram - Show Or Hide Dots.

## Testing Decisions

- **Node tests:** dot position per direction and scale; drop target lookup by outline for every shape (inside / just
  outside / on the source card); new-card placement around a drop point; flip selection rule (selected arrows +
  both-ends cards) on a 5-element example; change-shape sizing and note text conversion.
- **Photoshop scenario runner:** cards get dots; simulate a drag by moving a dot onto another card and calling the
  handler (arrow created, dot back); drop on empty space (new card + arrow); drop on an already connected card
  (nothing); move a card (dot follows); toggle direction (dots move); hide dots; Flip (single, chain, refusal);
  change shape for one and for several cards, card <-> note; at 72 and 144 ppi.
- **Panel browser check** for the new heading, Flip button and dots switch.
- **Manual check by the user:** drag a dot with the Move tool (Auto-Select on) onto a card and onto empty space.

## Out of Scope

- Following the mouse while dragging (a live rubber-band arrow): Photoshop doesn't let scripts see the drag itself.
- Two-way / no-head arrows (only Flip for now).
- The open "shows late after a group move" display problem (may also delay showing the new arrow after a drop).

## Further Notes

- Needs the Move tool's Auto-Select option on, so that clicking a dot grabs the dot.
