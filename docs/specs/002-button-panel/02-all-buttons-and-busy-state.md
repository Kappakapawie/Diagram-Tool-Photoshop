Status: done
Blocked by: 01

# 02: All action buttons + busy state

Milestone M2 - goal G1.

**What to build:** icon buttons with tooltips for every action (4 card shapes, note, child, connect, fix arrows);
while an action runs the panel shows a spinner + "Working..." and disables the buttons; afterwards "Done" or the
message the action would have shown as a pop-up.

- [x] Every action has a button with a tooltip.
- [x] Busy state from click to finish; no double starts.
- [x] Messages appear in the status line, not as pop-ups.
- [x] Browser check of the panel (stub bridge) at panel width.

## Comments
- 2026-12-01: Built. Browser check: all buttons, tooltips, busy state (everything disabled), messages + slow-step line. Waiting for the user's run in Photoshop.
- 2026-12-01: User checked the panel in Photoshop: "everything looks fine". The new style/direction scenarios in test/RunLiveTest.jsx have not been run yet.
