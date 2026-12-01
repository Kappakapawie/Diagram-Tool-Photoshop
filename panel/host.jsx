// Photoshop side of the Live Diagram panel. The panel calls these functions through CEP's evalScript bridge.
// It loads the same core library as the "Diagram - *.jsx" scripts (copied next to this file by Install.bat).

var LDP = LDP || {};

LDP.loaded = function () { return typeof $.global.LD !== "undefined" && $.global.LD && $.global.LD.geo; };

// Load the core from <panel folder>/lib. Called by the panel on start with its own folder path.
// $.evalFile inside a function keeps the file's variables local, so the core's last expression (LD) is
// taken from evalFile's return value and stored globally (the core's own strings like "LD.inner()" need that).
LDP.init = function (extPath) {
    if (extPath) LDP.root = extPath;
    try {
        var f = new File(LDP.root + "/lib/LiveDiagram.jsxinc");
        if (!f.exists) return "ERR|core file not found: " + f.fsName;
        var core = $.evalFile(f);
        if (core && core.geo) $.global.LD = core;
        if (!LDP.loaded()) return "ERR|core file read but LD missing (" + f.fsName + ")";
        return "OK|Ready";
    } catch (e) {
        return "ERR|could not load the core: " + e + (e.line ? " (line " + e.line + ")" : "");
    }
};

LDP.ensure = function () { return LDP.loaded() ? "" : LDP.init(); };

LDP.check = function () {
    var r = LDP.ensure();
    if (r && r.indexOf("ERR|") === 0) return r;
    return "OK|Photoshop " + app.version + " - core loaded";
};

// Runs a core action without pop-ups and returns "OK|text", "MSG|text" (the action said why it didn't run)
// or "ERR|text".
LDP.call = function (action, arg) {
    var r = LDP.ensure();
    if (r && r.indexOf("ERR|") === 0) return r;
    var LD = $.global.LD;
    if (!LD[action]) return "ERR|unknown action " + action;
    $.global.LD_QUIET = true;
    LD.lastMessage = "";
    var ok = false;
    try { ok = LD[action](arg); } catch (e) { return "ERR|" + e + (e.line ? " (line " + e.line + ")" : ""); }
    if (LD.ctx && LD.ctx.err) return "ERR|" + LD.ctx.err;
    return (ok ? "OK|" : "MSG|") + (LD.lastMessage || "Done");
};
