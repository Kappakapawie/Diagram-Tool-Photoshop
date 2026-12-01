Status: done
Blocked by: None

# 01: Notifier smoke test

Milestone M1 - goal G2.

**What to build:** a script the user runs twice: the first run registers a temporary notifier for the move event
and asks the user to move any layer; the second run reports whether the notifier fired, then removes it. It proves
that automatic arrow following can work in the user's Photoshop.

- [x] First run registers the notifier and explains the next step.
- [x] Moving a layer records a heartbeat.
- [x] Second run reports OK/FAIL and removes the temporary notifier.

## Comments
- 2026-12-01: Built: test/NotifierSmokeTest.jsx + test/SmokeHandler.jsx. Waiting for the user's run in Photoshop (Beta) and 2025/2026.
- 2026-12-01: User run on Photoshop 25.5.0 (Windows): OK. Events fired: make, select, move. A first run failed because the only layer was the locked Background (no move event); the test now tells the user to move a new layer and reports which events fired.
