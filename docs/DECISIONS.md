# Decisions

Append-only, newest at the bottom.

## 0001: Specs and tickets live in docs/specs/
Work is tracked as local markdown specs and tickets in `docs/specs/` instead of GitHub issues, so the plan lives
with the code.

## 0002: Decision log replaces ADRs
Decisions are appended here as short entries instead of separate files in `docs/adr/`, to keep them in one place.

## 0003: Canvas-first UXP panel for live diagrams
The user wants to keep updating a game diagram live with minimal input. A docked UXP panel can react to layer
moves and keep arrows attached, which one-shot ExtendScript dialogs cannot; the one-time install via the UXP
Developer Tool is accepted.

## 0004: Placeholder cards, no status marking
New cards get a headline and smaller lorem ipsum body to edit on the canvas instead of typing text in the panel.
The user does not want done/in-progress status marking, so it is out of scope.
