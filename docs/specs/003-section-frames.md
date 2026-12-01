Status: ready-for-agent
Parked: 2026-12-01 - written from a misunderstanding of "card container"; kept for later (see BACKLOG).
Blocked by: None

# 003: Section frames

- Milestone: **M4: Section frames**
- Goals: **G1** fast adding, **G2** arrows never break (sections and their frames follow moves), **G3** stays editable
- Decisions: 0005 (ExtendScript core), 0007 (right-angled arrows), 0009 (single document properties only)

## Problem Statement

As my game diagram grows, cards about different parts of the game (acts, levels, systems, boss areas) get mixed
up. I want to group cards into titled areas that I can move as one, colour to tell them apart and fold away when
I'm working on something else, without the diagram ever breaking and without extra fiddling.

## Solution

A **section** is a softly tinted, rounded area with a bold title, holding cards. "Add section" wraps the selected
cards (or makes an empty section in free space). Cards join a section explicitly: adding a card or a child while
a section (or a card in it) is selected puts it in that section, and "Move into section" / "Take out of section"
move selected cards in or out. Dragging the section moves all its cards; the frame always auto-fits around its
cards; arrows follow. Sections can be connected like cards, get their own colour from the panel, and can be
collapsed to just their title (hiding their cards) and expanded again.

## User Stories

1. As a game developer, I want to select some cards and add a section around them in one click, so that grouping takes no effort.
2. As a game developer, I want "Add section" with nothing selected to make an empty section in free space, so that I can plan an area before it has cards.
3. As a game developer, I want a new section to have a placeholder title ("Section") I overwrite with the Type tool, so that naming works like cards.
4. As a game developer, I want the section's layer group to be named after its title, so that the Layers panel stays readable.
5. As a game developer, I want a card I add while a section or one of its cards is selected to go into that section, so that filling a section is one click per card.
6. As a game developer, I want "Add child" on a card in a section to put the child in the same section, so that growing a tree stays inside its area.
7. As a game developer, I want "Move into section" for selected cards plus a selected section, so that I can sort existing cards.
8. As a game developer, I want "Take out of section" for selected cards, so that I can undo a grouping.
9. As a game developer, I want dragging a card never to change which section it is in, so that nothing surprising happens while I arrange things.
10. As a game developer, I want dragging a section to move all its cards with it, so that I can rearrange whole areas.
11. As a game developer, I want the section frame to always wrap its cards with a margin, growing and shrinking as I move cards, so that I never resize sections by hand.
12. As a game developer, I want an empty section to keep its size, so that a planned area doesn't collapse to nothing.
13. As a game developer, I want arrows to follow when I move a section, so that connections never break (G2).
14. As a game developer, I want arrows to stay visible where they cross a section, so that the tint never hides connections.
15. As a game developer, I want to connect a section to a card or to another section, so that I can show how areas relate.
16. As a game developer, I want arrows to avoid section titles and not run through other sections' cards, so that the diagram stays readable.
17. As a game developer, I want to pick a colour for the selected section from a few swatches in the panel, so that areas are easy to tell apart.
18. As a game developer, I want a new section's colour to follow the new-card style, so that it matches by default.
19. As a game developer, I want to collapse a selected section to just its title, so that I can focus on other parts.
20. As a game developer, I want arrows to and from hidden cards to be hidden while the section is collapsed, so that no arrows point at nothing.
21. As a game developer, I want arrows connected to the section itself to stay visible when it's collapsed, so that the overview keeps its links.
22. As a game developer, I want expanding to bring the cards and their arrows back exactly as they were, so that collapsing is safe.
23. As a game developer, I want deleting a section's layer group to remove the section and its cards cleanly, so that deleting works like in Photoshop.
24. As a game developer, I want ungrouping or deleting just the frame to turn its cards back into free cards, so that hand edits never break the diagram (G3).
25. As a game developer, I want every section action in the panel and as a keyboard script, so that I can work either way.
26. As a colleague, I want sections to be plain layers (a group with a shape and a text layer), so that I can open the file without anything installed.

## Implementation Decisions

- **Layers:** a section is a layer group inside Diagram > Cards: its frame (vector shape, rounded, theme colour at
  low fill opacity with a thin border, so arrows below stay visible through it), its title (text layer) and the
  card groups of its members. Dragging the section group moves its cards natively.
- **Model:** sections are a new kind of node next to cards: id (group), frame id, title id, frame, colour, collapsed
  flag. Cards get an optional section id. Links connect nodes (card or section). The metadata format gains a
  `section` line and an optional field on `card` lines; old diagrams load unchanged.
- **Auto-fit** (pure geometry): a section's frame = union of its visible member cards + margin, plus a title band
  at the top; an empty section keeps its last frame; a collapsed section shrinks to its title band. Recomputed in
  the same update that re-attaches arrows (Fix Arrows and the notifier), and after every section action.
- **Routing:** nodes are cards and sections. Members of a section are not obstacles for arrows to or from that
  section; other cards and section title bands are.
- **Membership** changes move the card's layer group into / out of the section group (layer ids stay the same).
  Membership is never changed by dragging.
- **Collapse / expand** hides / shows the member card groups and the arrows touching them, and shrinks / restores
  the frame; state stored in the model.
- **Section colour:** a short palette in the panel applies to the selected section's frame (fill + border tint);
  new sections take the new-card style's colours.
- **Actions:** Add Section, Move Into Section, Take Out Of Section, Collapse / Expand Section, Section Colour, plus
  section-aware Add Card / Add Child / Connect. Each has a script (`Diagram - ...`) and a panel button.
- **Reconcile:** a missing section group drops the section (its cards are gone too); a missing frame or title is
  rebuilt; cards whose layers are no longer inside the section group become free cards.

## Testing Decisions

- **Node tests** (core geometry): auto-fit for 1..n members, empty and collapsed sections, margins and title band;
  routes between card <-> section and section <-> section stay right-angled and avoid other nodes; metadata
  round-trip with sections; old metadata still loads.
- **Photoshop scenario runner** (user runs it): add section around cards, add card / child into a section, move in /
  out, drag a section (members move, arrows re-attach, frame refits), move a member (frame refits), connect
  section <-> card, colour, collapse / expand (visibility of cards and arrows), delete a section, ungroup by hand;
  at 72 and 144 ppi.
- **Panel browser check** with the stub bridge for the new buttons and the colour row.

## Out of Scope

- Sections inside sections (nesting) and card layout templates (BACKLOG).
- Membership by dropping cards into a frame.
- Fixing the open "arrows show late after a group move" display problem (applies to section moves too).

## Further Notes

- The open display problem in BACKLOG also affects section moves: frames and arrows are updated at once but may
  only be shown after the next click.
