Status: ready-for-agent
Blocked by: None

# 01: Notifier smoke test

Milestone M1 - goal G2.

**What to build:** a script the user runs twice: the first run registers a temporary notifier for the move event
and asks the user to move any layer; the second run reports whether the notifier fired, then removes it. It proves
that automatic arrow following can work in the user's Photoshop.

- [ ] First run registers the notifier and explains the next step.
- [ ] Moving a layer records a heartbeat.
- [ ] Second run reports OK/FAIL and removes the temporary notifier.

## Comments
