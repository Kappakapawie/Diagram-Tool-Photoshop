Status: in-progress
Blocked by: 02

# 03: Direction and auto-follow switches

Milestone M2 - goal G1.

**What to build:** a direction switch showing and changing the active document's child direction, and an
auto-follow switch showing and changing whether the arrow notifier is registered. The panel refreshes its state
when it opens, after every action and when the active document changes.

- [ ] Switches show the real state of the active document / Photoshop.
- [ ] Flipping them does what Toggle Direction / Setup / Remove Setup do.
- [ ] State follows document switches.

## Comments
- 2026-12-01: Built (LD.state/setDirection, LDP.setFollow; refresh on open, after actions, on documentAfterActivate and panel focus). Scenario checks in test/RunLiveTest.jsx.
