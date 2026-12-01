// Notifier handler for the live diagram scripts: Photoshop runs this after every move, transform, delete and
// layer select (registered by "Diagram - Setup.jsx"). It returns at once for documents without a live diagram.
//@include "LiveDiagram.jsxinc"

try {
    LD.logFile = new File(File($.fileName).parent.parent + "/test/out/events.log");
    var ldEvent = "?";
    try { ldEvent = typeIDToStringID(arguments[1]) || typeIDToCharID(arguments[1]); } catch (e1) {}
    LD.onEvent(ldEvent);
} catch (e) {
    $.global.LD_BUSY = false;
    try { LD.log("handler error: " + e + (e.line ? " line " + e.line : "")); } catch (e2) {}
}
