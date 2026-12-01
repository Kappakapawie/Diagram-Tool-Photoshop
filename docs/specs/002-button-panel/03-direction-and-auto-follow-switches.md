Status: done
Blocked by: 02

# 03: Direction and auto-follow switches

Milestone M2 - goal G1.

**What to build:** a direction switch showing and changing the active document's child direction, and an
auto-follow switch showing and changing whether the arrow notifier is registered. The panel refreshes its state
when it opens, after every action and when the active document changes.

- [x] Switches show the real state of the active document / Photoshop.
- [x] Flipping them does what Toggle Direction / Setup / Remove Setup do.
- [x] State follows document switches.

## Comments
- 2026-12-01: Built (LD.state/setDirection, LDP.setFollow; refresh on open, after actions, on documentAfterActivate and panel focus). Scenario checks in test/RunLiveTest.jsx.
- 2026-12-01: User checked the panel in Photoshop: "everything looks fine". The new style/direction scenarios in test/RunLiveTest.jsx have not been run yet.
- 2026-12-01: test/RunLiveTest.jsx on Photoshop 25.5.0: ALL PASSED (74/74), including the style and direction scenarios.
