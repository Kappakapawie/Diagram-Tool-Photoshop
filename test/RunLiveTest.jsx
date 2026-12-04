// Photoshop scenario test for the live diagram scripts (spec 001). No dialogs.
// Runs every action at 72 and 144 ppi, simulates moves / resizes / deletes and calls the notifier handler exactly
// as Photoshop would, then writes test/out/live-log.txt and one PNG per resolution. Closes its documents.
#target photoshop
var LD_QUIET = true;
$.global.LD_TEST_SHAPE = "round"; // answer "which card?" without a window
//@include "../lib/LiveDiagram.jsxinc"

(function () {
    var here = File($.fileName).parent, outDir = new Folder(here + "/out");
    if (!outDir.exists) outDir.create();
    var log = [], fails = 0;

    function check(name, cond, info) {
        log.push((cond ? "OK   " : "FAIL ") + name + (info ? "  (" + info + ")" : ""));
        if (!cond) fails++;
    }
    function step(name, fn) {
        try { fn(); } catch (e) { check(name, false, "error: " + e + (e.line ? " line " + e.line : "")); }
    }
    function model() { return LD.load(); }
    function arrowsOk(m) { // every link has an arrow layer whose bounds match its right-angled route between the current frames
        var bad = [], i, k;
        for (i = 0; i < m.links.length; i++) {
            var l = m.links[i], a = LD.model.card(m, l.from), b = LD.model.card(m, l.to);
            var fa = LD.frameOf(a.shapeId), fb = LD.frameOf(b.shapeId), others = [];
            for (k = 0; k < m.cards.length; k++) if (m.cards[k] !== a && m.cards[k] !== b) others.push(LD.frameOf(m.cards[k].shapeId));
            var pts = LD.geo.route(fa, a.shape, fb, b.shape, others);
            if (!pts) continue;
            var r = LD.frameOf(l.arrow);
            if (!r) { bad.push("missing arrow " + i); continue; }
            var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
            for (k = 0; k < pts.length; k++) { x0 = Math.min(x0, pts[k][0]); y0 = Math.min(y0, pts[k][1]); x1 = Math.max(x1, pts[k][0]); y1 = Math.max(y1, pts[k][1]); }
            var tol = 20;
            if (Math.abs(r.x - x0) > tol || Math.abs(r.y - y0) > tol || Math.abs(r.x + r.w - x1) > tol || Math.abs(r.y + r.h - y1) > tol)
                bad.push("arrow " + i + " off: " + [r.x, r.y, r.w, r.h].join(",") + " vs " + [Math.round(x0), Math.round(y0), Math.round(x1 - x0), Math.round(y1 - y0)].join(","));
        }
        return bad;
    }
    function overlapFree(m) {
        for (var i = 0; i < m.cards.length; i++) for (var j = i + 1; j < m.cards.length; j++)
            if (LD.geo.overlaps(m.cards[i].f, m.cards[j].f, 0)) return false;
        return true;
    }
    var pxScale = 1;

    var oldNewPoints = LD.newPoints();
    LD.setNewPoints("00000010"); // the test expects the default; restored at the end
    var oldRuler = app.preferences.rulerUnits;
    var resList = [72, 144];
    for (var ri = 0; ri < resList.length; ri++) {
        var res = resList[ri], tag = "@" + res + "ppi ";
        pxScale = 1;
        var doc = app.documents.add(1800, 1100, res, "live-test-" + res, NewDocumentMode.RGB, DocumentFill.WHITE);
        app.preferences.rulerUnits = Units.PIXELS;
        var m, ids = {};

        step(tag + "add cards", function () {
            var shapes = ["round", "rect", "diamond", "circle", "note"];
            for (var i = 0; i < shapes.length; i++) LD.addCard(shapes[i]);
            m = model();
            check(tag + "5 cards added", m && m.cards.length === 5, m ? m.cards.length + " cards" : "no model");
            check(tag + "cards don't overlap", overlapFree(m));
            var c0 = m.cards[0];
            check(tag + "card has headline + body text", LD.textOf(c0.headId) === LD.cfg.headline && LD.textOf(c0.bodyId) === LD.cfg.body);
            check(tag + "note has body only", m.cards[4].headId === 0 && LD.textOf(m.cards[4].bodyId) === LD.cfg.noteText);
            var lk = LD.layerById(c0.shapeId).linkedLayers.length, nk = LD.layerById(m.cards[4].shapeId).linkedLayers.length;
            check(tag + "card parts are linked", lk === 2 && nk === 1, "card " + lk + ", note " + nk);
            check(tag + "default card size", Math.abs(c0.f.w - LD.cfg.cardW) <= 2 && Math.abs(c0.f.h - LD.cfg.cardH) <= 2, c0.f.w + "x" + c0.f.h);
            check(tag + "resolution restored", doc.resolution === res, String(doc.resolution));
            for (i = 0; i < shapes.length; i++) ids[shapes[i]] = m.cards[i].id;
        });

        step(tag + "add children (right)", function () {
            LD.selectIds([ids.round]); LD.addChild();
            LD.selectIds([LD.model.card(model(), ids.round).headId]); LD.addChild(); // select via a text layer inside the card
            m = model();
            check(tag + "2 children, 2 links", m.cards.length === 7 && m.links.length === 2, m.cards.length + " cards, " + m.links.length + " links");
            var p = LD.model.card(m, ids.round), k1 = m.cards[5], k2 = m.cards[6];
            check(tag + "children are right of parent", k1.f.x > p.f.x + p.f.w && k2.f.x > p.f.x + p.f.w);
            check(tag + "children don't overlap anything", overlapFree(m));
            check(tag + "new child is selected", LD.model.cardOfLayer(m, LD.activeLayerId()) === k2);
            check(tag + "arrows attached", arrowsOk(m).length === 0, arrowsOk(m).join("; "));
            ids.k1 = k1.id; ids.k2 = k2.id;
        });

        step(tag + "toggle direction + grandchild", function () {
            LD.toggleDirection();
            LD.selectIds([ids.k1]); LD.addChild();
            m = model();
            var k1 = LD.model.card(m, ids.k1), k3 = m.cards[m.cards.length - 1];
            check(tag + "direction is D", m.dir === "D");
            // Add Child always goes right (decision 0012); the direction setting stays stored for the panel
            check(tag + "grandchild right of its parent", k3.f.x > k1.f.x + k1.f.w, k3.f.x + " vs " + (k1.f.x + k1.f.w));
            check(tag + "no overlap after grandchild", overlapFree(m));
            ids.k3 = k3.id;
        });

        step(tag + "connect", function () {
            var before = model().links.length;
            LD.selectIds([ids.rect, ids.circle]); LD.connect();
            var after = model().links.length;
            check(tag + "connect adds one link", after === before + 1, before + " -> " + after);
            LD.selectIds([ids.circle, ids.rect]); LD.connect();
            check(tag + "connect again adds nothing", model().links.length === after);
            LD.selectIds([ids.rect]); LD.connect();
            check(tag + "connect with one card refuses", model().links.length === after && /two or more/.test(LD.lastMessage));
        });

        step(tag + "move a card (notifier)", function () {
            LD.layerById(ids.round).translate(new UnitValue(140, "px"), new UnitValue(90, "px"));
            LD.onEvent();
            m = model();
            var bad = arrowsOk(m);
            check(tag + "arrows follow a moved card", bad.length === 0, bad.join("; "));
            check(tag + "stored frame updated", LD.model.card(m, ids.round).f.x === LD.frameOf(LD.model.card(m, ids.round).shapeId).x);
        });

        step(tag + "move several cards", function () {
            LD.layerById(ids.rect).translate(new UnitValue(-60, "px"), new UnitValue(40, "px"));
            LD.layerById(ids.circle).translate(new UnitValue(-60, "px"), new UnitValue(40, "px"));
            LD.onEvent();
            var bad = arrowsOk(model());
            check(tag + "arrows follow several moved cards", bad.length === 0, bad.join("; "));
        });

        step(tag + "resize a card (notifier)", function () {
            var c = LD.model.card(model(), ids.k2), w0 = c.f.w;
            LD.layerById(ids.k2).resize(150, 150, AnchorPosition.TOPLEFT);
            LD.onEvent();
            m = model(); c = LD.model.card(m, ids.k2);
            check(tag + "card frame grew", c.f.w > w0 * 1.4, w0 + " -> " + c.f.w);
            var t = LD.layerById(c.headId).textItem, px = t.size.as("pt") * doc.resolution / 72;
            check(tag + "headline back at default size", Math.abs(px - LD.cfg.headSize) < 0.6, px.toFixed(2) + " px");
            check(tag + "headline text kept", LD.textOf(c.headId) === LD.cfg.headline);
            check(tag + "resized card still linked", LD.layerById(c.shapeId).linkedLayers.length === 2);
            var hb = LD.frameOf(c.headId);
            check(tag + "text inside resized card", hb && hb.x >= c.f.x && hb.x + hb.w <= c.f.x + c.f.w + 2, hb ? [hb.x, hb.w].join(",") : "no bounds");
            var bad = arrowsOk(m);
            check(tag + "arrows follow a resized card", bad.length === 0, bad.join("; "));
        });

        step(tag + "rename + edit text by hand", function () {
            var c = LD.model.card(model(), ids.rect);
            LD.layerById(ids.rect).name = "renamed by hand";
            LD.layerById(c.headId).textItem.contents = "Boss fight";
            LD.selectNone();
            LD.fixArrows();
            check(tag + "fix arrows leaves nothing selected", LD.selectedIds().length === 0, "ids " + LD.selectedIds().join(","));
            check(tag + "card survives rename", LD.model.card(model(), ids.rect) !== null);
            check(tag + "group renamed after headline", LD.layerById(ids.rect).name === "Boss fight", LD.layerById(ids.rect).name);
        });

        step(tag + "delete a card", function () {
            var before = model();
            var n = 0;
            for (var i = 0; i < before.links.length; i++) if (before.links[i].from === ids.k3 || before.links[i].to === ids.k3) n++;
            LD.layerById(ids.k3).remove();
            LD.onEvent();
            m = model();
            check(tag + "deleted card dropped", LD.model.card(m, ids.k3) === null);
            check(tag + "its arrows removed", m.links.length === before.links.length - n, before.links.length + " -> " + m.links.length);
        });

        step(tag + "delete an arrow by hand", function () {
            var before = model(), arrow = before.links[0].arrow;
            LD.deleteId(arrow);
            LD.onEvent();
            check(tag + "deleted arrow = removed connection", model().links.length === before.links.length - 1);
        });

        step(tag + "style presets + direction setter (panel)", function () {
            var first = model().cards[0];
            LD.selectNone(); // with cards selected, Card style restyles them instead (decision 0025)
            check(tag + "setStyle returns ok", LD.setStyle("Dark", "L") === true && /Dark, size L/.test(LD.lastMessage), LD.lastMessage);
            LD.addCard("round");
            m = model();
            var c = m.cards[m.cards.length - 1];
            check(tag + "document remembers style", m.theme === "Dark" && m.size === "L");
            check(tag + "new card uses the style", c.theme === "Dark" && c.scale === 1.25 && Math.abs(c.f.w - Math.round(LD.cfg.cardW * 1.25)) <= 2, c.theme + " " + c.scale + " " + c.f.w);
            check(tag + "old card keeps its style", LD.model.card(m, first.id).theme === "Light");
            check(tag + "setDirection", LD.setDirection("R") === true && model().dir === "R");
            var st = LD.state();
            check(tag + "state for the panel", /diagram=1/.test(st) && /dir=R/.test(st) && /theme=Dark/.test(st) && /size=L/.test(st), st);
            // with a card selected, the style applies to that card (and the panel shows its style)
            var other = LD.model.card(model(), ids.rect);
            LD.selectIds([first.id]);
            check(tag + "restyle the selected card", LD.setStyle("Mint", "L") === true && /Restyled 1 card/.test(LD.lastMessage), LD.lastMessage);
            var rs = LD.selectedCards(model(), LD.selectedIds());
            check(tag + "restyled card stays selected (not the Dots group)", rs.length === 1 && rs[0].id === first.id, rs.length + " card(s), ids " + LD.selectedIds().join(","));
            m = model();
            var fc = LD.model.card(m, first.id);
            check(tag + "selected card got the style", fc.theme === "Mint" && fc.scale === 1.25, fc.theme + " " + fc.scale);
            check(tag + "other cards keep theirs", LD.model.card(m, ids.rect).theme === other.theme);
            check(tag + "restyled card keeps its text", LD.textOf(fc.headId) !== null && LD.textOf(fc.bodyId) !== null);
            LD.selectIds([first.id]);
            check(tag + "panel shows the selected card's style", /theme=Mint/.test(LD.state()) && /size=L/.test(LD.state()), LD.state());
            LD.selectNone();
            LD.setStyle("Light", "M");
        });

        step(tag + "connection points", function () {
            m = model();
            var i, k, ok = true;
            for (i = 0; i < m.cards.length; i++) {
                var ids0 = m.cards[i].pointIds || [];
                for (k = 0; k < 8; k++) if ((k === 6) !== !!(ids0[k] && LD.exists(ids0[k])) && !LD.model.pointUsed(m, m.cards[i], k)) ok = false;
            }
            check(tag + "new cards have only a bottom point", ok);
            function placed(c, k) { var f = LD.frameOf(c.pointIds[k]), w = LD.geo.pointFrame(c.f, c.shape, k, c.scale, Math.round(LD.cfg.radius * c.scale)); return f && Math.abs(f.x - w.x) <= 1 && Math.abs(f.y - w.y) <= 1; }
            function dragPoint(card, k, x, y) { // like the Move tool: the dragged point is selected, then the notifier runs
                var id = card.pointIds[k], d = LD.frameOf(id);
                LD.selectIds([id]);
                LD.layerById(id).translate(new UnitValue(x - (d.x + d.w / 2), "px"), new UnitValue(y - (d.y + d.h / 2), "px"));
                LD.selectIds([id]);
                LD.onEvent("move");
            }
            function linkOf(mm, a, b) { for (var q = 0; q < mm.links.length; q++) if (mm.links[q].from === a && mm.links[q].to === b) return mm.links[q]; return null; }
            // picker on two selected cards
            LD.selectIds([ids.diamond, ids.note]); LD.togglePoint(4);
            m = model();
            check(tag + "picker switches a point on for the selected cards", LD.model.card(m, ids.diamond).mask.charAt(4) === "1" && LD.model.card(m, ids.note).mask.charAt(4) === "1");
            check(tag + "the switched-on point exists on the canvas", LD.exists(LD.model.card(m, ids.diamond).pointIds[4]) && LD.exists(LD.model.card(m, ids.note).pointIds[4]));
            check(tag + "points layer group is visible", LD.layerById(m.dotsSet).visible === true);
            LD.selectIds([ids.diamond, ids.note]);
            check(tag + "picker state for the panel", /sel=2/.test(LD.pointState()) && LD.pointState().split("bits=")[1].charAt(4) === "1", LD.pointState());
            // the canvas is the truth: a point deleted by hand is switched off when the card is selected
            LD.deleteId(LD.model.card(model(), ids.diamond).pointIds[4]);
            LD.selectIds([ids.diamond]); LD.onEvent("slct");
            check(tag + "a point deleted by hand turns grey in the picker", LD.model.card(model(), ids.diamond).mask.charAt(4) === "0" && LD.pointState().split("bits=")[1].charAt(4) === "0", LD.pointState());
            check(tag + "selection fingerprint for the panel", LD.selectionKey().indexOf(String(ids.diamond)) >= 0);
            LD.selectIds([ids.note]);
            LD.togglePoint(4);
            m = model();
            LD.selectIds([ids.note]);
            check(tag + "setPoint on/off (toggle button from the panel)", LD.setPoint(0, true) === true && LD.exists(LD.model.card(model(), ids.note).pointIds[0]) &&
                  LD.setPoint(0, false) === true && !LD.model.card(model(), ids.note).pointIds[0], LD.lastMessage);
            check(tag + "picker switches it off again", LD.model.card(m, ids.note).mask.charAt(4) === "0" && !LD.model.card(m, ids.note).pointIds[4]);
            LD.selectIds([ids.note]); LD.togglePoint(1); // the note gets a top point too
            // drag the diamond's bottom point near the note's top point
            m = model();
            var dia = LD.model.card(m, ids.diamond), note = LD.model.card(m, ids.note), links0 = m.links.length;
            var top = LD.geo.pointPos(note.f, note.shape, 1);
            dragPoint(dia, 6, top.x + 5, top.y + 8);
            m = model(); var l = linkOf(m, ids.diamond, ids.note);
            check(tag + "drag point onto a card: arrow from that point", l !== null && l.fromPort === 6, l ? l.fromPort + " -> " + l.toPort : "no link");
            check(tag + "arrow ends at the switched-on point nearest the drop", l && l.toPort === 1);
            check(tag + "the dragged point jumps back", placed(LD.model.card(m, ids.diamond), 6));
            check(tag + "arrow is drawn", l && LD.exists(l.arrow));
            // a second arrow between the same two cards (from another point) is allowed; an exact copy is not
            LD.selectIds([ids.diamond]); LD.setPoint(4, true);
            var nLinks = model().links.length;
            dragPoint(LD.model.card(model(), ids.diamond), 4, top.x + 5, top.y + 8);
            check(tag + "two arrows between the same cards are allowed", model().links.length === nLinks + 1, model().links.length + " links");
            dragPoint(LD.model.card(model(), ids.diamond), 4, top.x + 5, top.y + 8);
            check(tag + "an exact copy of an arrow is refused", model().links.length === nLinks + 1 && /already/.test(LD.lastMessage), LD.lastMessage);
            var sp2 = LD.geo.freeSpot(1500, 900, 80, 80, LD.model.frames(model()));
            dragPoint(LD.model.card(model(), ids.diamond), 4, sp2.x + 40, sp2.y + 40); // connected point to empty space: removes that arrow again
            LD.selectIds([ids.diamond]); LD.setPoint(4, false);
            check(tag + "extra arrow removed again", model().links.length === nLinks);
            // switching off a used point keeps it
            LD.selectIds([ids.diamond]); LD.togglePoint(6);
            m = model();
            check(tag + "a used point can't be switched off", LD.exists(LD.model.card(m, ids.diamond).pointIds[6]) && /locked/.test(LD.lastMessage), LD.lastMessage);
            // a connected point dropped near another point of the same card: the arrow end moves to that point
            var noteNow = LD.model.card(model(), ids.note), rightPos = LD.geo.pointPos(noteNow.f, noteNow.shape, 4);
            dragPoint(noteNow, 1, rightPos.x - 4, rightPos.y + 3);
            m = model(); var lr = linkOf(m, ids.diamond, ids.note);
            check(tag + "dropping a connected point near another point of the same card moves the arrow there", lr && lr.toPort === 4, lr ? lr.toPort : "no link");
            check(tag + "the new point exists", LD.exists(LD.model.card(m, ids.note).pointIds[4]));
            noteNow = LD.model.card(m, ids.note); var topPos = LD.geo.pointPos(noteNow.f, noteNow.shape, 1);
            dragPoint(noteNow, 4, topPos.x + 3, topPos.y - 2); // and back to the top point
            check(tag + "moved back to the top point", linkOf(model(), ids.diamond, ids.note).toPort === 1);
            // a connected point is the end of the arrow: drop it on another card -> the arrow moves there
            var circle = LD.model.card(model(), ids.circle), links1 = model().links.length;
            dragPoint(LD.model.card(model(), ids.note), 1, circle.f.x + circle.f.w / 2, circle.f.y + 10);
            m = model();
            var moved = linkOf(m, ids.diamond, ids.circle);
            check(tag + "dragging a connected point onto another card moves the arrow there", moved !== null && linkOf(m, ids.diamond, ids.note) === null && m.links.length === links1, moved ? moved.fromPort + " -> " + moved.toPort : "no moved link");
            check(tag + "no new card when a connected point is dropped", model().cards.length === m.cards.length);
            // and back onto the note, so the steps below still have diamond -> note
            dragPoint(LD.model.card(model(), ids.circle), moved.toPort, top.x + 5, top.y + 8);
            m = model();
            check(tag + "moved back", linkOf(m, ids.diamond, ids.note) !== null);
            // a drop next to a card (not on it) still counts: the hit area reaches dropReach px around the card
            circle = LD.model.card(m, ids.circle);
            var bx = circle.f.x + circle.f.w + Math.round(LD.cfg.dropReach * 0.6), by = circle.f.y + circle.f.h / 2;
            var nearC = LD.geo.dropResolve(m.cards, LD.model.card(m, ids.note), bx, by);
            if (nearC.kind === "card" && nearC.card.id === ids.circle) {
                dragPoint(LD.model.card(m, ids.note), linkOf(m, ids.diamond, ids.note).toPort, bx, by);
                var beside = linkOf(model(), ids.diamond, ids.circle);
                check(tag + "dropping a point next to a card connects to it", beside !== null, beside ? "to point " + beside.toPort : LD.lastMessage);
                if (beside) dragPoint(LD.model.card(model(), ids.circle), beside.toPort, top.x + 5, top.y + 8);
                check(tag + "moved back after the drop beside", linkOf(model(), ids.diamond, ids.note) !== null);
                m = model();
            } else check(tag + "dropping a point next to a card connects to it", true, "skipped: another card is closer there");
            // drop a connected point on empty space -> disconnected
            var spot0 = LD.geo.freeSpot(1500, 150, 100, 100, LD.model.frames(m)), cardsBefore = m.cards.length, linksBefore = m.links.length;
            var lnk = linkOf(m, ids.diamond, ids.note);
            dragPoint(LD.model.card(m, ids.note), lnk.toPort, spot0.x + 50, spot0.y + 50);
            m = model();
            check(tag + "dropping a connected point on empty space disconnects it", linkOf(m, ids.diamond, ids.note) === null && m.links.length === linksBefore - 1 && m.cards.length === cardsBefore);
            // reconnect for the steps below
            dragPoint(LD.model.card(m, ids.diamond), 6, top.x + 5, top.y + 8);
            m = model();
            check(tag + "connected again", linkOf(m, ids.diamond, ids.note) !== null);
            // "which card?" answered with Cancel: no card, and the dragged point is back in its place
            var cardsC = model().cards.length, spotC = LD.geo.freeSpot(300, 900, 260, 150, LD.model.frames(model()));
            $.global.LD_TEST_SHAPE = null;
            dragPoint(LD.model.card(model(), ids.note), 6, spotC.x + 130, spotC.y + 75);
            $.global.LD_TEST_SHAPE = "round";
            m = model();
            check(tag + "cancel in 'which card?' makes no card", m.cards.length === cardsC);
            check(tag + "after cancel the dragged point is back on its card", placed(LD.model.card(m, ids.note), 6));
            // empty-space drop
            var nCards = m.cards.length, spot = LD.geo.freeSpot(300, 900, 260, 150, LD.model.frames(m));
            dragPoint(LD.model.card(m, ids.note), 6, spot.x + 130, spot.y + 75);
            m = model(); var made = m.cards[m.cards.length - 1], l2 = linkOf(m, ids.note, made.id);
            check(tag + "the new card has the chosen shape", made.shape === "round", made.shape);
            check(tag + "drop on empty space: new connected card", m.cards.length === nCards + 1 && l2 && l2.fromPort === 6, m.cards.length + " cards");
            // the chosen points survive a move and a shape change
            LD.layerById(ids.note).translate(new UnitValue(60, "px"), new UnitValue(20, "px"));
            LD.onEvent("move");
            m = model(); note = LD.model.card(m, ids.note); l = linkOf(m, ids.diamond, ids.note);
            check(tag + "points follow a moved card", placed(note, 1) && placed(note, 6));
            check(tag + "arrow keeps its points after a move", l.fromPort === 6 && l.toPort === 1);
            LD.selectIds([ids.note]); LD.addCard("circle");
            m = model(); l = linkOf(m, ids.diamond, ids.note); note = LD.model.card(m, ids.note);
            check(tag + "arrow keeps its points after a shape change", l.fromPort === 6 && l.toPort === 1 && placed(note, 1));
            LD.selectNone();
            LD.setDots(false);
            check(tag + "hiding points leaves nothing selected", LD.selectedIds().length === 0, "ids " + LD.selectedIds().join(","));
            check(tag + "hide points", LD.layerById(model().dotsSet).visible === false);
            LD.setDots(true);
        });

        step(tag + "new-card points setting", function () {
            LD.setNewPoints("11111111");
            check(tag + "setting is stored", LD.newPoints() === "11111111", LD.newPoints());
            LD.selectNone(); LD.addCard("rect");
            m = model();
            var c = m.cards[m.cards.length - 1], n = 0;
            for (var q = 0; q < 8; q++) if (c.pointIds[q] && LD.exists(c.pointIds[q])) n++;
            check(tag + "a new card gets all 8 points when all are blue", c.mask === "11111111" && n === 8, c.mask + ", " + n + " drawn; " + LD.lastMessage);
            LD.setNewPoints("00000010");
        });

        step(tag + "tidy", function () {
            m = model();
            var a = LD.model.card(m, ids.circle), b = null, k2;
            for (k2 = 0; k2 < m.cards.length; k2++) if (m.cards[k2].id !== a.id && !LD.model.linked(m, a.id, m.cards[k2].id)) { b = m.cards[k2]; break; }
            // move a and b to free space (Tidy never moves a card onto another, so b must not land on a card),
            // b just right of a and 30 px lower, then connect a's right point to b's left point
            var others = [];
            for (k2 = 0; k2 < m.cards.length; k2++) if (m.cards[k2].id !== a.id && m.cards[k2].id !== b.id) others.push(m.cards[k2].f);
            var bw = a.f.w + 140 + b.f.w + 40, bh = Math.max(a.f.h, b.f.h + 30) + 80;
            var box = LD.geo.freeSpot(1500, 900, bw, bh, others);
            var af = LD.frameOf(a.shapeId), bf = LD.frameOf(b.shapeId), ax = box.x + 20, ay = box.y + 40;
            LD.layerById(a.id).translate(new UnitValue(ax - af.x, "px"), new UnitValue(ay - af.y, "px"));
            LD.layerById(b.id).translate(new UnitValue(ax + a.f.w + 140 - bf.x, "px"), new UnitValue(ay + 30 - bf.y, "px"));
            LD.onEvent("move");
            m = model(); a = LD.model.card(m, a.id); b = LD.model.card(m, b.id);
            var t = { from: a.id, to: b.id, arrow: 0, fromPort: 4, toPort: 3 };
            LD.run("test link", function (mm) { mm.links.push(t); LD.syncPoints(mm, LD.model.card(mm, a.id)); LD.syncPoints(mm, LD.model.card(mm, b.id)); LD.drawArrow(mm, t); }, { needDiagram: true });
            LD.selectNone();
            check(tag + "tidy runs", LD.tidy() === true, LD.lastMessage);
            check(tag + "tidy leaves nothing selected", LD.selectedIds().length === 0, "ids " + LD.selectedIds().join(","));
            m = model(); a = LD.model.card(m, a.id); b = LD.model.card(m, b.id);
            var pa = LD.geo.pointPos(a.f, a.shape, 4), pb = LD.geo.pointPos(b.f, b.shape, 3);
            check(tag + "tidy lines up the connected points", Math.abs(pa.y - pb.y) < 2, pa.y + " vs " + pb.y);
        });

        step(tag + "global text", function () {
            LD.setText("Georgia-Bold", 24, "Georgia", 15);
            m = model();
            var c = m.cards[0], t = LD.layerById(c.headId).textItem, px = t.size.as("pt") * doc.resolution / 72;
            check(tag + "document text settings stored", m.headFont === "Georgia-Bold" && m.headSize === 24 && m.bodySize === 15);
            check(tag + "every card's headline uses them", t.font === "Georgia-Bold" && Math.abs(px - 24 * c.scale) < 0.8, t.font + " " + px.toFixed(1));
            LD.setText(LD.cfg.headFont, LD.cfg.headSize, LD.cfg.bodyFont, LD.cfg.bodySize);
        });

        step(tag + "export png", function () {
            var f = new File(outDir + "/export-" + res + ".png");
            if (f.exists) f.remove();
            var keep = model().cards[0].id;
            LD.selectIds([keep]);
            check(tag + "export writes a png", LD.exportPng(f) === true && f.exists);
            check(tag + "export keeps the selection", LD.selectedIds().join(",") === String(keep), "ids " + LD.selectedIds().join(","));
            check(tag + "points visible again after export", LD.layerById(model().dotsSet).visible === true);
        });

        step(tag + "flip arrows", function () {
            m = model();
            var l = null, k;
            for (k = 0; k < m.links.length; k++) if (m.links[k].from === ids.diamond && m.links[k].to === ids.note) l = m.links[k];
            LD.selectIds([l.arrow]);
            check(tag + "flip a selected arrow", LD.flip() === true);
            m = model(); var back = false;
            for (k = 0; k < m.links.length; k++) if (m.links[k].from === ids.note && m.links[k].to === ids.diamond) back = true;
            check(tag + "arrow now points the other way", back);
            LD.selectIds([ids.diamond, ids.note]); LD.flip();
            m = model(); var again = false;
            for (k = 0; k < m.links.length; k++) if (m.links[k].from === ids.diamond && m.links[k].to === ids.note) again = true;
            check(tag + "flip via both cards selected", again);
            LD.selectIds([ids.diamond]);
            check(tag + "flip with nothing to flip refuses", LD.flip() === false && /both ends/.test(LD.lastMessage), LD.lastMessage);
        });

        step(tag + "change shape", function () {
            m = model();
            var c = LD.model.card(m, ids.rect), head = LD.textOf(c.headId), cx = c.f.x + c.f.w / 2, links = m.links.length, cards = m.cards.length;
            LD.selectIds([ids.rect]); LD.addCard("circle");
            m = model(); c = LD.model.card(m, ids.rect);
            check(tag + "selected card changed, no new card", c.shape === "circle" && m.cards.length === cards, c.shape + ", " + m.cards.length + " cards");
            check(tag + "changed card keeps text, links and centre", LD.textOf(c.headId) === head && m.links.length === links && Math.abs(c.f.x + c.f.w / 2 - cx) <= 2);
            check(tag + "changed card still linked parts", LD.layerById(c.shapeId).linkedLayers.length === 2);
            LD.selectIds([ids.rect, ids.diamond]); LD.addCard("round");
            m = model();
            check(tag + "several cards change at once", LD.model.card(m, ids.rect).shape === "round" && LD.model.card(m, ids.diamond).shape === "round");
            LD.selectIds([ids.rect]); LD.addCard("note");
            m = model(); c = LD.model.card(m, ids.rect);
            check(tag + "card -> note keeps the headline as first line", c.shape === "note" && c.headId === 0 && String(LD.textOf(c.bodyId)).indexOf(head) === 0, String(LD.textOf(c.bodyId)).substr(0, 30));
            LD.selectIds([ids.rect]); LD.addCard("rect");
            m = model(); c = LD.model.card(m, ids.rect);
            check(tag + "note -> card takes the first line as headline", c.shape === "rect" && LD.textOf(c.headId) === head);
            var before = model().cards.length;
            LD.selectNone(); LD.addCard("round");
            check(tag + "nothing selected adds a card", model().cards.length === before + 1);
            check(tag + "a new card is not left selected", LD.selectedIds().length === 0 || LD.model.cardOfLayer(model(), LD.selectedIds()[0]) === null);
        });

        step(tag + "handler ignores other documents", function () {
            var other = app.documents.add(400, 300, 72, "not-a-diagram", NewDocumentMode.RGB, DocumentFill.WHITE);
            var layers = other.layers.length;
            LD.onEvent();
            check(tag + "plain document untouched", other.layers.length === layers && other.info.instructions === "");
            other.close(SaveOptions.DONOTSAVECHANGES);
            app.activeDocument = doc;
        });

        step(tag + "merged Diagram group (Ctrl+E on it)", function () {
            var oldRoot = model().root;
            function dragPointOf(card, k, x, y) {
                var id = card.pointIds[k], d = LD.frameOf(id);
                LD.selectIds([id]);
                LD.layerById(id).translate(new UnitValue(x - (d.x + d.w / 2), "px"), new UnitValue(y - (d.y + d.h / 2), "px"));
                LD.selectIds([id]); LD.onEvent("move");
            }
            // like Ctrl+E on the group: it becomes one pixel layer named "Diagram" (the DOM's LayerSet.merge() fails
            // in Photoshop (Beta) with "General Photoshop error", so use the menu command)
            LD.selectId(oldRoot, false);
            executeAction(stringIDToTypeID("mergeLayersNew"), new ActionDescriptor(), DialogModes.NO);
            LD.onEvent(); // the notifier must not fail
            LD.selectNone(); LD.addCard("rect");
            m = model();
            check(tag + "after merging, a new Diagram group is made", LD.isGroup(m.root) && LD.isGroup(m.cardsSet) && LD.isGroup(m.arrowsSet) && LD.isGroup(m.dotsSet), LD.lastMessage);
            check(tag + "after merging, adding a card works", m.cards.length === 1 && LD.exists(m.cards[0].shapeId), m.cards.length + " cards");
            var first = m.cards[0];
            LD.selectNone(); LD.addCard("round");
            var k = LD.model.card(model(), first.id);
            LD.selectIds([k.id]); LD.setPoint(4, true);
            k = LD.model.card(model(), first.id); // read again: the point made by setPoint is in the new model
            var sec = model().cards[1];
            dragPointOf(k, 4, sec.f.x + sec.f.w / 2, sec.f.y + sec.f.h / 2);
            check(tag + "after merging, dragging a point connects again", model().links.length === 1, LD.lastMessage);
        });

        step(tag + "save png", function () {
            doc.saveAs(new File(outDir + "/live-" + res + ".png"), new PNGSaveOptions(), true, Extension.LOWERCASE);
        });
        try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (e) {}
    }
    app.preferences.rulerUnits = oldRuler;
    LD.setNewPoints(oldNewPoints);
    $.global.LD_TEST_SHAPE = undefined;
    log.push("");
    log.push(fails ? fails + " FAILED" : "ALL PASSED");
    var f = new File(outDir + "/live-log.txt"); f.encoding = "UTF-8"; f.open("w"); f.write(log.join("\n") + "\n"); f.close();
    if (!$.global.LD_NO_ALERT) alert("Live diagram test: " + (fails ? fails + " failed" : "all passed") + "\nSee test/out/live-log.txt");
})();
