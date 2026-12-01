Status: ready-for-agent
Blocked by: None

# 002: Button panel

- Milestone: **M2: Button panel**
- Goals: **G1** fast adding (one click on a visible button instead of remembering shortcuts), **G3** stays editable
  (the panel adds no new layer types; scripts keep working without it)
- Decisions: 0005 (ExtendScript core, optional CEP panel, no Creative Cloud), 0006 (never change resolution)

## Problem Statement

The live diagram scripts work, but using them means opening File > Scripts or setting up a dozen keyboard
shortcuts. I can't see which direction new children go or whether automatic arrow following is on, and when an
action takes a moment Photoshop looks frozen, so I click tools that then don't react. I want everything on one
small panel next to my Layers panel, installed without Creative Cloud.

## Solution

A docked "Live Diagram" panel (Window > Extensions (legacy) > Live Diagram) with small icon buttons and tooltips:
add rounded / box / diamond / circle card, add note, add child, connect, fix arrows. Below them: a switch for the
child direction (right / below), a switch for automatic arrow following (on / off), a style picker (colour theme
and card size for new cards) and a status line that shows a spinner and "Working..." while an action runs.
Installing is double-clicking Install.bat; Uninstall.bat removes it again.

## User Stories

1. As a game developer, I want a panel I can dock next to Layers, so that all diagram actions are always in view.
2. As a game developer, I want one icon button per card shape, so that adding a card is one click.
3. As a game developer, I want buttons for Add Note, Add Child, Connect and Fix Arrows, so that every action is one click.
4. As a game developer, I want a tooltip on every icon, so that I know what a button does without labels.
5. As a game developer, I want the panel to be narrow, so that it fits in Photoshop's side dock.
6. As a game developer, I want a direction switch that shows the current direction of the open document, so that I know where the next child goes.
7. As a game developer, I want flipping the direction switch to change it for the document, so that the keyboard script Add Child follows it too.
8. As a game developer, I want an auto-follow switch that shows whether automatic arrow following is on, so that I don't need the Setup scripts.
9. As a game developer, I want turning auto-follow on or off from the panel to do exactly what Setup / Remove Setup do, so that both ways stay in step.
10. As a game developer, I want a spinner and "Working..." in the panel while an action runs, so that I know Photoshop is busy and wait before switching tools.
11. As a game developer, I want the status line to show "Done" or the error message afterwards, so that I see what happened without a pop-up.
12. As a game developer, I want buttons to be disabled while an action runs, so that I can't start a second action by double-clicking.
13. As a game developer, I want to pick a colour theme for new cards from a few presets, so that a diagram can look consistent and match my game.
14. As a game developer, I want to pick a card size (small / medium / large) for new cards, so that dense or roomy diagrams are both easy.
15. As a game developer, I want the chosen style to be remembered by the document, so that the keyboard scripts and Add Child use the same style.
16. As a game developer, I want existing cards to keep their look when I change the preset, so that changing the style never rewrites my diagram.
17. As a game developer, I want the panel to update its switches when I switch documents, so that it always shows the active document's settings.
18. As a game developer, I want messages that used to be pop-ups (e.g. "Select two cards") to appear in the panel's status line when I use the panel, so that I'm not interrupted.
19. As a game developer, I want to install the panel by double-clicking Install.bat, without admin rights or Creative Cloud, so that setup takes seconds.
20. As a game developer, I want Uninstall.bat to remove the panel and its setting, so that I can undo the install.
21. As a game developer, I want the keyboard-shortcut scripts to keep working whether or not the panel is installed, so that I can use both.
22. As a colleague, I want a diagram made with the panel to be plain layers like before, so that I can open it without anything installed.

## Implementation Decisions

- **CEP panel, no third-party libraries.** An HTML/CSS/JS panel with a manifest for Photoshop (host PHXS/PHSP,
  versions 22 and up, CSXS runtime 9+). It talks to Photoshop through CEP's built-in evalScript bridge directly,
  without Adobe's CSInterface library. Icons are inline SVG in the panel.
- **One core, two front ends.** The panel's host script includes the same core library as the scripts, so every
  button calls the same action function as the matching script. The core gets a small "panel mode": instead of an
  alert, an action returns a short result (ok / message) that the panel shows in its status line.
- **Busy state.** evalScript calls back when the action is finished; the panel shows the spinner and disables the
  buttons from click to callback. Photoshop's progress bar (from spec 001's busy feedback) still appears for long
  actions.
- **Document settings.** Direction already lives in the diagram metadata; the style preset is added to it as one
  more line (theme name + size). New cards, Add Child and the keyboard scripts read it; when missing, the current
  defaults apply. The metadata format stays backward compatible (old diagrams load unchanged).
- **Presets.** A small fixed list in the core settings: e.g. Light (current look), Dark, Warm, Blueprint, Mono,
  each a set of fill / border / text / line colours; sizes S / M / L scale the default card size (and font sizes
  slightly). Applying a preset only affects cards made afterwards.
- **Auto-follow switch** calls the existing Setup / Remove Setup functions (with the handler inside the installed
  panel folder) and reads whether our notifier is registered to show its state.
- **Panel refresh.** The panel re-reads direction, preset and auto-follow state when it opens, after every action
  and when the active document changes (CEP's document-activated event).
- **Install.bat / Uninstall.bat** (Windows, current user only): copy the panel folder (with the core library and
  notifier handler) into the user's CEP extensions folder and set the "allow unsigned panels" setting
  (PlayerDebugMode) for the CSXS versions Photoshop 2022-2026 use. No admin rights; no Creative Cloud. The README
  explains the macOS equivalent briefly (not tested).

## Testing Decisions

- **Seam 1: Node tests of the core** (existing): metadata round-trip with the new style line, old metadata
  without it still loads, presets resolve to complete colour sets, card sizes per preset stay non-overlapping.
- **Seam 2: Photoshop scenario runner** (existing, run by the user): the same actions called the way the panel
  calls them (panel mode) return results instead of alerts; direction / preset / auto-follow state round-trip
  through the document.
- **Panel UI check in a browser here:** the panel page is opened in headless Chromium with a stub evalScript
  bridge, to check the layout at panel width, tooltips, the busy state and the switches (screenshots).
- **One manual check by the user:** install with Install.bat, open the panel in Photoshop, click every button.

## Out of Scope

- Panel-driven arrow following and the parked "arrows show late" display problem (user decision).
- Editing existing cards' style from the panel; Tidy and text import (M2b); smart objects (M3).
- A signed .zxp package or any installer that needs Creative Cloud.
- macOS install script (README note only).

## Further Notes

- CEP is Adobe's older panel technology; it still runs in Photoshop 2024 (25.x) but Adobe could remove it some
  day. That is why the scripts stay fully usable on their own.
- First ticket: a minimal panel with one button, installed via Install.bat, to prove CEP loads on the user's
  Photoshop before building the rest.
