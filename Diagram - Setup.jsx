// Turns on automatic arrow following (run once per computer, and again if you move this folder).
// Part of the live diagram scripts - see README.md. Put it on a keyboard shortcut for one-key use.
#target photoshop
//@include "lib/LiveDiagram.jsxinc"

LD.setup(new File(File($.fileName).parent + "/lib/OnDiagramEvent.jsx"));
