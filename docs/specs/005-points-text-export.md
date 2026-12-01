Status: ready-for-agent
Blocked by: None (builds on spec 004's connector dots)

# 005: Eight connection points, global text settings, export

- Milestone: **M6: Eight connection points, global text, export**
- Goals: **G1** fast adding, **G2** arrows never break, **G3** stays editable
- Decisions: 0007 (right-angled arrows), 0010 (linked card layers), 0011 (connect by dragging a dot)

## Problem Statement

One connector dot per card means arrows always leave from the same side, so I can't say "this arrow goes from the
bottom of the boss card into the left of the reward card". The text looks the same in every diagram and I can't
pick my own fonts or sizes. "Children go" no longer makes sense once I connect by dragging, "Arrows follow" is an
unclear name, and when I want an image of the diagram the dots are in the way.

## Solution

Every card gets **8 connection points**, evenly spread around its outline (top, top-right, right, bottom-right,
bottom, bottom-left, left, top-left). Drag any point onto another card: the arrow starts at that point and ends at
the target's point **nearest to where you dropped it**. Dropping on empty space still makes a new connected card.
The panel gets a **Text** section (headline font + size, text font + size, fonts from the installed fonts) that
applies to every card in the document. "Children go" is removed (Add child places to the right; drag from any
point for other directions), "Arrows follow" becomes **Keep arrows attached**, **Show dots** becomes **Show
points**, and an **Export** button saves a clean PNG without the points.

## User Stories

1. As a game developer, I want 8 connection points on every card, so that arrows can leave and arrive on any side or corner.
2. As a game developer, I want the points evenly spread around the card's real outline (box, rounded, diamond, circle, note), so that they sit on the shape.
3. As a game developer, I want to drag any point onto another card, so that the arrow starts exactly where I grabbed.
4. As a game developer, I want the arrow to end at the target card's point nearest to my drop, so that I decide both ends with one drag.
5. As a game developer, I want arrows made this way to keep their two points when cards move, resize or change shape, so that the layout I chose stays.
6. As a game developer, I want arrows made by Connect or Add child to keep choosing the cleanest sides automatically, so that quick connecting still works.
7. As a game developer, I want every arrow to stay right-angled and avoid other cards, also from corner points, so that the diagram stays tidy.
8. As a game developer, I want dropping a point on empty space to create a connected card whose nearest point faces back, so that new cards connect neatly.
9. As a game developer, I want my older cards (with one dot) to get 8 points after Fix arrows, so that old diagrams upgrade.
10. As a game developer, I want a card's points grouped in one layer group per card, so that the Layers panel stays tidy.
11. As a game developer, I want to set the headline font and size for the whole document, so that every card's headline matches.
12. As a game developer, I want to set the text font and size for the whole document, so that every card's body text matches.
13. As a game developer, I want to pick fonts from the fonts installed on my computer, so that I can use my game's fonts.
14. As a game developer, I want existing cards to re-flow when I change the text settings, so that the whole diagram updates at once.
15. As a game developer, I want card sizes S/M/L to still scale the text, so that small cards stay readable relative to their size.
16. As a game developer, I want the "Children go" switch gone from the panel, so that it isn't confusing now that I drag from any point.
17. As a game developer, I want "Arrows follow" renamed to "Keep arrows attached", so that its meaning is clear.
18. As a game developer, I want a "Show points" switch, so that I can hide the points in the document without exporting.
19. As a game developer, I want an Export button that hides the points, asks where to save, writes a PNG of the whole document and shows the points again, so that I get a clean image in one click.
20. As a game developer, I want Export not to change my PSD, so that I can keep working right after.

## Implementation Decisions

- **Points:** 8 small round shape layers per card in a per-card group inside the Dots group (not linked to the
  card). Positions are pure geometry on the outline: rect/note/rounded at the edge mids and corners (rounded:
  on the corner arc), diamond at the vertices and edge mids, circle/ellipse at every 45 degrees.
- **Detecting a drag** only looks at the point layer that is selected after the move (the Move tool selects what it
  dragged), so the check stays fast with many cards. Moved cards get their points moved along.
- **Links** gain an optional start point and end point (index 0-7; none = automatic). Drops store both; Connect and
  Add child store none and use the current automatic routing.
- **Routing from points:** each point has an outward direction (corner points may leave horizontally or vertically,
  whichever fits). The route = a short straight piece out of the start point, a right-angled connection (L or Z,
  candidates checked against other cards like today), and a short straight piece into the end point. The arrow
  head ends at the end point.
- **Global text:** the document stores headline font + size and text font + size (defaults: today's Arial Bold 20 /
  Arial 13). New cards use them; changing them rebuilds every card's texts (keeping words, frames, links and
  colours); card size S/M/L still scales them. The panel lists installed fonts by name (PostScript names inside).
- **Panel:** remove "Children go" (Add child places to the right; the direction stays in the data for the Toggle
  Direction script); "Keep arrows attached"; "Show points"; a Text section (two font menus + two size fields);
  Export button. Scripts: Diagram - Export PNG.
- **Export:** hide the Dots group, save a PNG copy of the document via a save dialog (suggested name = document name
  + "-diagram.png"), restore the points' visibility. One step, no history entry left behind.

## Testing Decisions

- **Node tests:** 8 point positions per shape (on the outline, evenly spread, order), nearest point to a drop,
  routes from every point pair stay right-angled, start/end at the chosen points and avoid other cards; link
  metadata with and without points; old single-dot metadata still loads; text settings round-trip.
- **Photoshop scenario runner:** cards get 8 points; drag point i of A onto B near B's point j -> link stores i/j and
  the arrow ends there; move/resize/change shape keeps i/j; empty-space drop; older card upgrade via Fix arrows;
  global text change re-flows all cards (font + size on every text layer); export writes a PNG and restores point
  visibility; at 72 and 144 ppi.
- **Panel browser check:** new sections, font menus filled from a stub list, removed switch, renamed labels.
- **Manual check by the user:** drag between different points; pick an installed font; export.

## Out of Scope

- Moving a single point along the outline (points are fixed at the 8 positions).
- Per-card text settings (only global for now).
- Other export formats (PNG only).
