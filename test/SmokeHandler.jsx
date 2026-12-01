// Used by NotifierSmokeTest.jsx: records each event Photoshop ran a notifier for.
(function (args) {
    var name = "?";
    try {
        var id = args[1];
        name = typeIDToStringID(id) || typeIDToCharID(id);
    } catch (e) {}
    var f = new File(Folder.temp + "/ld-notifier-heartbeat.txt");
    f.open("a"); f.writeln(name); f.close();
})(arguments);
