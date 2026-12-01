// Notifier smoke test (ticket 01). Run it twice:
//   1st run: registers a temporary notifier for "move" and asks you to move any layer.
//   2nd run: tells you whether Photoshop ran the notifier, then removes it again.
#target photoshop

(function () {
    var here = File($.fileName).parent;
    var handler = new File(here + "/SmokeHandler.jsx");
    var beat = new File(Folder.temp + "/ld-notifier-heartbeat.txt");
    var ours = -1, i;
    for (i = 0; i < app.notifiers.length; i++) {
        try { if (File(app.notifiers[i].eventFile).name === "SmokeHandler.jsx") ours = i; } catch (e) {}
    }
    if (ours < 0) {
        if (beat.exists) beat.remove();
        app.notifiers.add("move", handler);
        app.notifiersEnabled = true;
        alert("Notifier test, step 1 of 2: done.\n\nNow move any layer once with the Move tool (any document),\nthen run this script again.");
        return;
    }
    app.notifiers[ours].remove();
    var ok = beat.exists;
    if (beat.exists) beat.remove();
    var log = new File(here + "/out/notifier.txt");
    if (!log.parent.exists) log.parent.create();
    log.open("w"); log.write((ok ? "OK" : "FAIL") + " notifier on move, Photoshop " + app.version + "\n"); log.close();
    alert(ok ? "Notifier test: OK\nPhotoshop ran the script when you moved a layer, so arrows can follow automatically."
             : "Notifier test: FAIL\nPhotoshop did not run the script after the move.\nArrows will need the \"Fix Arrows\" shortcut instead.");
})();
