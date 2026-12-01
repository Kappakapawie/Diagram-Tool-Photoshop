Status: done
Blocked by: None

# 01: Minimal panel + Install.bat

Milestone M2 - goal G1.

**What to build:** Install.bat copies a minimal "Live Diagram" panel (with the core library) into the user's CEP
extensions folder and allows unsigned panels for the current user. In Photoshop the panel opens from
Window > Extensions (legacy), shows a status line and two buttons: "Check" (reports the Photoshop version and that
the core loaded) and "Add rounded card" (runs the real action). Proves CEP works on the user's Photoshop.

- [x] Install.bat runs without admin rights and without Creative Cloud.
- [x] The panel appears in Window > Extensions (legacy) after a restart.
- [x] "Check" shows the Photoshop version and "core loaded".
- [x] "Add rounded card" adds a card and shows the result in the status line (no pop-up).

## Comments
- 2026-12-01: Built (panel/, Install.bat). Browser check with a stub bridge: init, busy state and messages work. Waiting for the user's install in Photoshop.
- 2026-12-01: User: panel installs and opens (CEP works), but 'core NOT loaded' / 'unknown action addCard': $.evalFile inside LDP.init kept the core local. Fixed by storing evalFile's return value (the core ends with `LD;`) in $.global.LD; actions re-load the core if needed.
- 2026-12-01: User confirmed: panel loads, Add rounded card works, no printer dialog (after decision 0009).
