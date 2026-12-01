// Photoshop side of the Live Diagram panel. The panel calls these functions through CEP's evalScript bridge.
// It loads the same core library as the "Diagram - *.jsx" scripts (copied next to this file by Install.bat).

var LDP = LDP || {};

// Load the core from <panel folder>/lib. Called by the panel on start with its own folder path.
LDP.init = function (extPath) {
    try {
        LDP.root = extPath;
        $.evalFile(new File(extPath + "/lib/LiveDiagram.jsxinc"));
        return "OK|core loaded";
    } catch (e) {
        return "ERR|could not load the core: " + e;
    }
};

LDP.check = function () {
    var core = (typeof LD !== "undefined" && LD.geo) ? "core loaded" : "core NOT loaded";
    return "OK|Photoshop " + app.version + " - " + core;
};

// Runs a core action without pop-ups and returns "OK|text", "MSG|text" (the action said why it didn't run)
// or "ERR|text".
LDP.call = function (action, arg) {
    if (typeof LD === "undefined" || !LD[action]) return "ERR|unknown action " + action;
    LD_QUIET = true;
    LD.lastMessage = "";
    var ok = false;
    try { ok = LD[action](arg); } catch (e) { return "ERR|" + e + (e.line ? " (line " + e.line + ")" : ""); }
    if (LD.ctx && LD.ctx.err) return "ERR|" + LD.ctx.err;
    return (ok ? "OK|" : "MSG|") + (LD.lastMessage || "Done");
};
