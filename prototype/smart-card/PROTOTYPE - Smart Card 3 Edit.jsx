// PROTOTYPE - throwaway (smart card test). Edits the selected smart card (same as double-clicking it). Put it on a shortcut to test that way.
#target photoshop
//@include "../../lib/LiveDiagram.jsxinc"
//@include "SmartCard.jsxinc"
SC.root = File($.fileName).parent;
SC.edit("shortcut");
