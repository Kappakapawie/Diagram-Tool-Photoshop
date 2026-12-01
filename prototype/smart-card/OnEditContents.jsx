// PROTOTYPE - throwaway. Notifier for Edit Contents (double-click on a smart object).
//@include "../../lib/LiveDiagram.jsxinc"
//@include "SmartCard.jsxinc"
SC.root = File($.fileName).parent;
try { SC.onEditContents(); } catch (e) { SC.log("handler error: " + e + (e.line ? " line " + e.line : "")); }
