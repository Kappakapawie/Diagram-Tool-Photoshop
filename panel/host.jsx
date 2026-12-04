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

// Check = diagnosis. Times each step that could make Photoshop ask the printer ("Waiting for printer
// connection"); a step that waited shows up as seconds instead of milliseconds. Undoes what it changes.
LDP.check = function () {
    var r = LDP.ensure();
    if (r && r.indexOf("ERR|") === 0) return r;
    var out = [], slow = [];
    function step(name, fn) {
        var t0 = new Date().getTime(), note = "";
        try { fn(); } catch (e) { note = " (error: " + e + ")"; }
        var ms = new Date().getTime() - t0;
        out.push(name + " " + ms + " ms" + note);
        if (ms > 700) slow.push(name);
    }
    if (app.documents.length) {
        var doc = app.activeDocument, old = "";
        step("read File Info", function () { old = String(doc.info.instructions); });
        step("write File Info", function () { doc.info.instructions = old; });
        step("history step", function () { doc.suspendHistory("Live Diagram check", "1"); });
        step("refresh", function () { app.refresh(); });
    } else out.push("(open a document to test File Info)");
    step("progress bar", function () { app.doProgress("Live Diagram check...", "1"); });
    var report = "Photoshop " + app.version + " - core loaded. " + out.join(", ") + ".";
    try {
        var f = new File(LDP.root + "/check.txt");
        f.open("w"); f.write(report + "\n"); f.close();
    } catch (e2) {}
    return (slow.length ? "MSG|Slow (printer?): " + slow.join(", ") + ". " : "OK|") + report;
};

// Runs a core action without pop-ups and returns "OK|text", "MSG|text" (the action said why it didn't run)
// or "ERR|text".
LDP.call = function (action, arg, arg2) {
    var r = LDP.ensure();
    if (r && r.indexOf("ERR|") === 0) return r;
    var LD = $.global.LD;
    if (!LD[action]) return "ERR|unknown action " + action;
    $.global.LD_QUIET = true;
    LD.lastMessage = "";
    var ok = false;
    try { ok = LD[action](arg, arg2); } catch (e) { return "ERR|" + e + (e.line ? " (line " + e.line + ")" : ""); }
    // timing of every step, to find the one that makes Photoshop wait (printer pop-up)
    var slow = LD.slowMarks ? LD.slowMarks(400) : [];
    try { var f = new File(LDP.root + "/timing.txt"); f.open("w"); f.write(action + ": " + LD.timing() + "\n"); f.close(); } catch (eT) {}
    var extra = slow.length ? " | Slow: " + slow.join(", ") : "";
    if (LD.ctx && LD.ctx.err) return "ERR|" + LD.ctx.err + extra;
    return (ok ? "OK|" : "MSG|") + (LD.lastMessage || "Done") + extra;
};

// Panel switches. Each returns the same OK|/MSG|/ERR| result as LDP.call.
LDP.state = function () {
    var r = LDP.ensure();
    if (r && r.indexOf("ERR|") === 0) return r;
    try { return "OK|" + $.global.LD.state(); } catch (e) { return "ERR|" + e; }
};
LDP.setDirection = function (dir) { return LDP.call("setDirection", dir); };
LDP.setStyle = function (theme, size) {
    var r = LDP.ensure();
    if (r && r.indexOf("ERR|") === 0) return r;
    $.global.LD_QUIET = true;
    try { return ($.global.LD.setStyle(theme, size) ? "OK|" : "MSG|") + ($.global.LD.lastMessage || "Done"); } catch (e) { return "ERR|" + e; }
};
LDP.setFollow = function (on) {
    var r = LDP.ensure();
    if (r && r.indexOf("ERR|") === 0) return r;
    $.global.LD_QUIET = true;
    try {
        var LD = $.global.LD, ok = on ? LD.setup(new File(LDP.root + "/lib/OnDiagramEvent.jsx")) : LD.unsetup();
        return (ok ? "OK|" : "MSG|") + (on ? "Arrows follow automatically." : "Automatic following is off. Use Fix arrows after moving cards.");
    } catch (e) { return "ERR|" + e; }
};

LDP.setDots = function (on) {
    var r = LDP.ensure();
    if (r && r.indexOf("ERR|") === 0) return r;
    $.global.LD_QUIET = true;
    try { return ($.global.LD.setDots(on) ? "OK|" : "MSG|") + ($.global.LD.lastMessage || "Done"); } catch (e) { return "ERR|" + e; }
};

LDP.points = function () {
    var r = LDP.ensure();
    if (r && r.indexOf("ERR|") === 0) return r;
    try { return "OK|" + $.global.LD.pointState(); } catch (e) { return "ERR|" + e; }
};
LDP.togglePoint = function (i) { return LDP.call("togglePoint", i); };
LDP.exportPng = function () { return LDP.call("exportPng"); };
LDP.setText = function (hf, hs, bf, bs) {
    var r = LDP.ensure();
    if (r && r.indexOf("ERR|") === 0) return r;
    $.global.LD_QUIET = true;
    try { return ($.global.LD.setText(hf, hs, bf, bs) ? "OK|" : "MSG|") + ($.global.LD.lastMessage || "Done"); } catch (e) { return "ERR|" + e; }
};
LDP.fontCount = function () {
    var r = LDP.ensure();
    if (r && r.indexOf("ERR|") === 0) return r;
    try { return "OK|" + $.global.LD.fontCount(); } catch (e) { return "ERR|could not read the installed fonts: " + e; }
};
LDP.fonts = function (start, count) {
    var r = LDP.ensure();
    if (r && r.indexOf("ERR|") === 0) return r;
    try { return "OK|" + $.global.LD.fontList(start, count); } catch (e) { return "ERR|could not read the installed fonts: " + e; }
};

// Called about once a second. Also catches a selected point or card that was moved without Photoshop telling the
// notifier (LD.pollMoved); then "|moved" makes the key differ, so the panel refreshes the picker.
LDP.selectionKey = function () {
    if (!LDP.loaded()) return "OK|";
    var moved = false;
    try { $.global.LD.kickRedraw(); } catch (eK) {} // an update since the last check (separate call: see LD.kickRedraw)
    try { moved = $.global.LD.pollMoved(); } catch (e0) { $.global.LD_BUSY = false; }
    try { return "OK|" + $.global.LD.selectionKey() + (moved ? "|moved" : ""); } catch (e) { return "OK|"; }
};

LDP.setPoint = function (i, on) { return LDP.call("setPoint", i, on); };

LDP.tidy = function () { return LDP.call("tidy"); };


// Repaint the Arrows and Dots groups if an automatic update asked for it (LD.kickRedraw; display lag).
LDP.kick = function () {
    if (!LDP.loaded()) return "OK|";
    try { return "OK|" + ($.global.LD.kickRedraw() ? "redrawn" : ""); } catch (e) { return "OK|"; }
};
