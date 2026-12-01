// Notifier handler for the live diagram scripts: Photoshop runs this after every move, transform and delete
// (registered by "Diagram - Setup.jsx"). It returns at once for documents without a live diagram.
//@include "LiveDiagram.jsxinc"

try { LD.onEvent(); } catch (e) { $.global.LD_BUSY = false; }
