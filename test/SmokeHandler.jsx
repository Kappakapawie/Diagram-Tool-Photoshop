// Used by NotifierSmokeTest.jsx: records that Photoshop ran a notifier.
(function () {
    var f = new File(Folder.temp + "/ld-notifier-heartbeat.txt");
    f.open("w"); f.write(String(new Date().getTime())); f.close();
})();
