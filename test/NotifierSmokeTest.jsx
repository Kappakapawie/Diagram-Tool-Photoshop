// Notifier smoke test (ticket 01). Run it twice:
//   1st run: registers temporary notifiers and asks you to do a few things.
//   2nd run: reports which events Photoshop ran the script for (test/out/notifier.txt), then removes them.
#target photoshop

(function () {
    var here = File($.fileName).parent;
    var handler = new File(here + "/SmokeHandler.jsx");
    var beat = new File(Folder.temp + "/ld-notifier-heartbeat.txt");
    var EVENTS = ["move", "Trnf", "Mk  ", "slct"]; // move, transform, make layer, select layer
    var NAMES = { "move": "move", "Trnf": "transform", "Mk  ": "make", "slct": "select" };
    var ours = [], i;
    for (i = 0; i < app.notifiers.length; i++) {
        try { if (File(app.notifiers[i].eventFile).name === "SmokeHandler.jsx") ours.push(i); } catch (e) {}
    }
    if (!ours.length) {
        if (beat.exists) beat.remove();
        if (!handler.exists) { alert("Can't find " + handler.fsName); return; }
        for (i = 0; i < EVENTS.length; i++) app.notifiers.add(EVENTS[i], handler);
        app.notifiersEnabled = true;
        alert("Notifier test, step 1 of 2: done.\n\nNow, in any document:\n" +
              "1. Make a new layer (Layer > New > Layer, or Ctrl+Shift+N, then OK).\n" +
              "2. Paint something on it (Brush tool, one stroke).\n" +
              "3. Move it with the Move tool (V), drag on the canvas.\n" +
              "4. Click another layer in the Layers panel.\n\n" +
              "(The locked Background layer can't be moved, so use the new layer.)\n\nThen run this script again.");
        return;
    }
    var enabled = app.notifiersEnabled, total = app.notifiers.length;
    for (i = ours.length - 1; i >= 0; i--) app.notifiers[ours[i]].remove();
    var fired = "";
    if (beat.exists) { beat.open("r"); fired = beat.read(); beat.close(); beat.remove(); }
    var lines = fired.split(/\r?\n/), seen = {}, list = [];
    for (i = 0; i < lines.length; i++) if (lines[i] && !seen[lines[i]]) { seen[lines[i]] = true; list.push(lines[i]); }
    var moveOk = !!(seen["move"]);
    var report = (moveOk ? "OK" : "FAIL") + " notifier on move\n" +
        "events that fired: " + (list.length ? list.join(", ") : "none") + "\n" +
        "notifiersEnabled: " + enabled + ", notifiers registered: " + total + "\n" +
        "Photoshop " + app.version + ", " + $.os + "\n";
    var log = new File(here + "/out/notifier.txt");
    if (!log.parent.exists) log.parent.create();
    log.open("w"); log.write(report); log.close();
    alert("Notifier test: " + (moveOk ? "OK" : "FAIL") + "\n\n" + report + "\n(saved in test/out/notifier.txt)");
})();
