Status: in-progress
Blocked by: None

# 01: Minimal panel + Install.bat

Milestone M2 - goal G1.

**What to build:** Install.bat copies a minimal "Live Diagram" panel (with the core library) into the user's CEP
extensions folder and allows unsigned panels for the current user. In Photoshop the panel opens from
Window > Extensions (legacy), shows a status line and two buttons: "Check" (reports the Photoshop version and that
the core loaded) and "Add rounded card" (runs the real action). Proves CEP works on the user's Photoshop.

- [ ] Install.bat runs without admin rights and without Creative Cloud.
- [ ] The panel appears in Window > Extensions (legacy) after a restart.
- [ ] "Check" shows the Photoshop version and "core loaded".
- [ ] "Add rounded card" adds a card and shows the result in the status line (no pop-up).

## Comments
- 2026-12-01: Built (panel/, Install.bat). Browser check with a stub bridge: init, busy state and messages work. Waiting for the user's install in Photoshop.
