# PROTOTYPE: smart-object cards (throwaway)

Question: can a card be a smart object (so it only ever moves as a whole) and be edited by **double-clicking**
it, with a small window (Headline + Text) instead of Photoshop's own tab, the change pushed into the smart object?

1. File > Scripts > Browse... > `PROTOTYPE - Smart Card 1 Setup.jsx` (once)
2. `PROTOTYPE - Smart Card 2 Make.jsx` - adds a smart card (run it 2-3 times for a few cards)
3. Double-click a card on the canvas (or its thumbnail in the Layers panel): the tab should close at once and the
   edit window open. Change the texts, OK.
4. Also try `PROTOTYPE - Smart Card 3 Edit.jsx` with a card selected (the shortcut / panel-button way).
5. Drag cards around: they only move as a whole.
6. Send `out/log.txt` (timings) and tell how it felt. `PROTOTYPE - Smart Card 4 Remove Setup.jsx` turns it off.

Not part of the real tools; delete this folder once decided.
