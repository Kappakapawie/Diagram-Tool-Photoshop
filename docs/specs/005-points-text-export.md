Status: ready-for-agent
Blocked by: None (builds on spec 004's connector dots)

# 005: Chosen connection points, global text settings, export

- Milestone: **M6: Connection points, global text, export**
- Goals: **G1** fast adding, **G2** arrows never break, **G3** stays editable
- Decisions: 0007 (right-angled arrows), 0010 (linked card layers), 0011 (connect by dragging a dot)

## Problem Statement

One connector dot per card means arrows always leave from the same side, so I can't say "this arrow goes from the
bottom of the boss card into the left of the reward card". But dots on every side of every card would clutter the
diagram and the Layers panel. The text looks the same in every diagram and I can't pick my own fonts or sizes.
"Children go" no longer makes sense once I connect by dragging, "Arrows follow" is an unclear name, and when I want
an image of the diagram the dots are in the way.

## Solution

A card can have up to **8 connection points** (top-left, top, top-right, left, right, bottom-left, bottom,
bottom-right), but only the ones I switch on exist. A small **3x3 point picker** in the panel (the 8 outer squares;
the middle one does nothing) switches points on and off **for the selected cards**; with nothing selected it sets
which points **new cards** get (default: bottom only). A point with arrows attached stays and can't be switched
off; the picker marks it as in use. Drag a point onto another card: the arrow starts at that point and ends at the
target's switched-on point nearest to the drop (the nearest outline point if it has none). Dropping on empty
space still makes a new connected card.

The panel also gets a **Text** section (headline font + size, text font + size, from the installed fonts) for all
cards of the document; "Children go" is removed, "Arrows follow" becomes **Keep arrows attached**, **Show dots**
becomes **Show points**, and **Export** saves a clean PNG without the points.

## User Stories

1. As a game developer, I want new cards to have only a bottom point by default, so that the diagram isn't cluttered.
2. As a game developer, I want a 3x3 point picker in the panel, so that I can see and choose a card's points at a glance.
3. As a game developer, I want clicking a picker square with cards selected to switch that point on or off for all of them, so that I can set up several cards at once.
4. As a game developer, I want the picker to show the selected cards' points (on, off, or mixed when they differ), so that I know what I'm changing.
5. As a game developer, I want the picker with nothing selected to set the points of cards I create from now on, so that I can pick my usual setup once.
6. As a game developer, I want a point with arrows attached to stay when I switch it off, marked as in use in the picker, so that no connection ever changes unexpectedly.
7. As a game developer, I want the status line to say which points were kept because they're in use, so that I understand why.
8. As a game developer, I want the points to sit evenly on the card's real outline (box, rounded, diamond, circle, note), so that they look right on every shape.
9. As a game developer, I want to drag any point onto another card, so that the arrow starts exactly where I grabbed.
10. As a game developer, I want the arrow to end at the target's switched-on point nearest to my drop (or the nearest outline position if it has none), so that I decide both ends with one drag.
11. As a game developer, I want an arrow's chosen points to stay when cards move, resize or change shape, so that the layout I chose stays.
12. As a game developer, I want arrows made by Connect or Add child to choose the cleanest sides automatically, so that quick connecting still works.
13. As a game developer, I want every arrow to stay right-angled and avoid other cards, also from corner points, so that the diagram stays tidy.
14. As a game developer, I want dropping a point on empty space to create a connected card (with the new-card points), so that growing the diagram stays one drag.
15. As a game developer, I want older cards to keep working (their one dot becomes a right point), so that old diagrams upgrade.
16. As a game developer, I want a card's points in one layer group per card, so that the Layers panel stays tidy.
17. As a game developer, I want to set the headline font and size for the whole document, so that every card's headline matches.
18. As a game developer, I want to set the text font and size for the whole document, so that every card's body text matches.
19. As a game developer, I want to pick fonts from the fonts installed on my computer, so that I can use my game's fonts.
20. As a game developer, I want existing cards to re-flow when I change the text settings, so that the whole diagram updates at once.
21. As a game developer, I want card sizes S/M/L to still scale the text, so that small cards stay in proportion.
22. As a game developer, I want "Children go" gone from the panel, so that it isn't confusing now that I drag from points.
23. As a game developer, I want "Arrows follow" renamed to "Keep arrows attached", so that its meaning is clear.
24. As a game developer, I want a "Show points" switch, so that I can hide the points in the document without exporting.
25. As a game developer, I want an Export button that hides the points, asks where to save, writes a PNG of the document and shows the points again, so that I get a clean image in one click.
26. As a game developer, I want Export not to change my PSD, so that I can keep working right after.

## Implementation Decisions

- **Point positions** (pure geometry) on the outline: box / note at the edge mids and corners, rounded on the corner
  arc, diamond at the vertices and edge mids, circle / ellipse every 45 degrees. Index order: 0 top-left, 1 top,
  2 top-right, 3 left, 4 right, 5 bottom-left, 6 bottom, 7 bottom-right (the picker's reading order).
- **Per card** the model stores which points are on (a set of indexes) and their layer ids, in one group per card
  inside the Dots group (not linked to the card). The document stores the points for new cards (default: bottom).
  Older cards with one dot become "right point on".
- **Picker logic:** with cards selected, a square shows on / off / mixed; a click switches it on for all selected
  cards if any has it off, else off for all, except where the point has arrows (kept, reported). With nothing
  selected the click edits the new-card setting. The panel asks the core for the selected cards' point state after
  every action and on selection changes it can see (document switch, panel focus).
- **Links** gain an optional start point and end point (index, or none = automatic). Drops store both; Connect and
  Add child store none and keep today's automatic routing. A point is "in use" when a link refers to it.
- **Drag detection** only looks at the point layer selected after the move, so the check stays fast with many cards.
  Moved cards get their points moved along.
- **Routing from points:** each point has an outward direction (corners may leave horizontally or vertically,
  whichever fits). Route = a short straight piece out of the start point, a right-angled L or Z connection checked
  against other cards like today, and a short straight piece into the end point, where the head ends.
- **Global text:** the document stores headline font + size and text font + size (defaults Arial Bold 20 / Arial 13);
  new cards use them; changing them rebuilds every card's texts (words, frames, links and colours kept); S/M/L
  scales them. Installed fonts listed by name (PostScript names inside).
- **Panel:** remove "Children go" (Add child places to the right; the direction stays in the data for the Toggle
  Direction script); "Keep arrows attached"; "Show points"; point picker; Text section; Export button. Scripts:
  Diagram - Export PNG.
- **Export:** hide the Dots group, save a PNG copy via a save dialog (suggested name: document name +
  "-diagram.png"), restore the points' visibility.

## Testing Decisions

- **Node tests:** point positions per shape and index (on the outline, even, order); picker logic (on / off / mixed,
  in-use points kept, new-card setting); nearest switched-on point to a drop; routes for point pairs right-angled,
  start/end at the chosen points, avoiding other cards; link and point metadata round-trip; old single-dot data
  loads as "right point on"; text settings round-trip.
- **Photoshop scenario runner:** new cards get only a bottom point; picker on selected cards (one, several, mixed);
  switching off a used point keeps it; drag point i of A onto B near B's point j -> arrow i -> j; it survives
  move / resize / shape change; empty-space drop; global text re-flows all cards; export writes a PNG and restores
  point visibility; at 72 and 144 ppi.
- **Panel browser check:** picker states, font menus from a stub list, removed switch, renamed labels.
- **Manual check by the user:** pick points, drag between points, choose an installed font, export.

## Out of Scope

- Hover-to-show points (Photoshop doesn't tell scripts where the mouse is).
- Moving a point freely along the outline (8 fixed positions).
- Per-card text settings; other export formats.
