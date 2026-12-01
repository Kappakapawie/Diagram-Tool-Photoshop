Status: in-progress
Blocked by: None

# 02: Add cards and notes

Milestone M1 - goals G1, G3.

**What to build:** "Add Card" scripts for box, rounded, diamond and circle, and "Add Note". Each adds a card of
fixed default size in free space near the canvas centre, with a bold headline and smaller lorem ipsum body, as plain
layers in a Diagram > Cards group, and remembers the card in document metadata. Works at any resolution.

- [ ] Each shape and the note can be added with one script run.
- [ ] New cards never overlap existing cards.
- [ ] Headline and body are separate editable text layers inside the card.
- [ ] Same result at 72 and 144 ppi.
- [x] Node tests for free-spot placement and text boxes pass.

## Comments
- 2026-12-01: Built. Node tests pass; Photoshop checks are in test/RunLiveTest.jsx, waiting for the user's run.
