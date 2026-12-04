// Node tests for the pure parts of lib/LiveDiagram.jsxinc (geometry + metadata format).
// Run: node test/node/live-core.test.js   (optional: pass a path to also write an SVG preview)
const fs = require('fs'), path = require('path'), assert = require('assert');
const src = fs.readFileSync(path.join(__dirname, '../../lib/LiveDiagram.jsxinc'), 'utf8');
const LD = new Function(src + ';return LD;')();
const G = LD.geo;
let passed = 0, failed = 0;
function test(name, fn) { try { fn(); passed++; console.log('ok   ' + name); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + e.message); } }
function noOverlap(frames, margin) {
  for (let i = 0; i < frames.length; i++) for (let j = i + 1; j < frames.length; j++)
    assert(!G.overlaps(frames[i], frames[j], margin), `frames ${i} and ${j} overlap: ${JSON.stringify(frames[i])} ${JSON.stringify(frames[j])}`);
}
function onOutline(f, shape, x, y) { // distance of (x,y) from the outline, measured along the ray from the centre
  const cx = f.x + f.w / 2, cy = f.y + f.h / 2, dx = x - cx, dy = y - cy, len = Math.hypot(dx, dy);
  return Math.abs(len - G.clipT(f, shape, dx, dy) * len);
}
const SHAPES = ['rect', 'round', 'diamond', 'circle', 'note'];

test('free cards never overlap (30 cards, every shape)', () => {
  const frames = [];
  for (let i = 0; i < 30; i++) { const s = G.sizeFor(SHAPES[i % 5]); frames.push(G.freeSpot(800, 500, s.w, s.h, frames)); }
  noOverlap(frames, 0);
});

test('first free card is centred on the canvas', () => {
  const s = G.sizeFor('rect'), f = G.freeSpot(800, 500, s.w, s.h, []);
  assert.strictEqual(f.x + f.w / 2, 800); assert.strictEqual(f.y + f.h / 2, 500);
});

for (const dir of ['R', 'D']) {
  test(`children stack without overlap, direction ${dir}`, () => {
    const s = G.sizeFor('round'), parent = G.freeSpot(400, 400, s.w, s.h, []);
    const all = [parent], kids = [];
    for (let i = 0; i < 6; i++) { const f = G.childSpot(parent, s.w, s.h, dir, kids, all); kids.push(f); all.push(f); }
    noOverlap(all, 0);
    for (const k of kids) {
      if (dir === 'R') assert(k.x >= parent.x + parent.w + LD.cfg.gap - 1, 'child not to the right');
      else assert(k.y >= parent.y + parent.h + LD.cfg.gap - 1, 'child not below');
    }
  });
  test(`a child skips over an unrelated card in the way, direction ${dir}`, () => {
    const s = G.sizeFor('rect'), parent = { x: 100, y: 100, w: s.w, h: s.h };
    const blocker = dir === 'R' ? { x: parent.x + s.w + LD.cfg.gap, y: parent.y, w: s.w, h: s.h } : { x: parent.x, y: parent.y + s.h + LD.cfg.gap, w: s.w, h: s.h };
    const f = G.childSpot(parent, s.w, s.h, dir, [], [parent, blocker]);
    noOverlap([parent, blocker, f], 0);
  });
}

test('first child is aligned with its parent', () => {
  const p = { x: 100, y: 100, w: 260, h: 150 };
  const r = G.childSpot(p, 260, 150, 'R', [], [p]); assert.strictEqual(r.y, p.y);
  const d = G.childSpot(p, 260, 150, 'D', [], [p]); assert.strictEqual(d.x, p.x);
});

for (const sa of SHAPES) for (const sb of SHAPES) {
  test(`arrow ${sa} -> ${sb} starts and ends just outside both outlines`, () => {
    const a = Object.assign({ x: 100, y: 100 }, G.sizeFor(sa)), b = Object.assign({ x: 600, y: 420 }, G.sizeFor(sb));
    const l = G.arrowLine(a, sa, b, sb);
    assert(l, 'no arrow');
    assert(onOutline(a, sa, l[0], l[1]) <= LD.cfg.arrowGap + 0.01, 'start not at A outline');
    assert(onOutline(b, sb, l[2], l[3]) <= LD.cfg.arrowGap + 0.01, 'end not at B outline');
  });
}

test('overlapping cards give no arrow', () => {
  assert.strictEqual(G.arrowLine({ x: 0, y: 0, w: 200, h: 100 }, 'rect', { x: 50, y: 20, w: 200, h: 100 }, 'rect'), null);
});

test('arrow polygons: a quad per piece, a square per bend, head tip at the end point', () => {
  const p = G.arrowPolys([[0, 0], [200, 0], [200, 150]]);
  assert.strictEqual(p.length, 4);
  const head = p[p.length - 1]; assert.strictEqual(head[0].x, 200); assert.strictEqual(head[0].y, 150);
});

const rightAngled = pts => pts.slice(1).every((q, i) => Math.abs(q[0] - pts[i][0]) < 0.01 || Math.abs(q[1] - pts[i][1]) < 0.01);
const positions = { right: [600, 100], below: [100, 500], 'below-right': [600, 500], 'above-left': [-500, -400], 'close diagonal': [380, 190] };
for (const sa of SHAPES) for (const sb of SHAPES) for (const [where, [bx, by]] of Object.entries(positions)) {
  test(`route ${sa} -> ${sb} (${where}): right angles, starts and ends at the outlines`, () => {
    const a = Object.assign({ x: 100, y: 100 }, G.sizeFor(sa)), b = Object.assign({ x: bx, y: by }, G.sizeFor(sb));
    const pts = G.route(a, sa, b, sb, []);
    assert(pts && pts.length >= 2, 'no route');
    assert(rightAngled(pts), 'not right-angled: ' + JSON.stringify(pts));
    const s = pts[0], e = pts[pts.length - 1];
    assert(onOutline(a, sa, s[0], s[1]) <= LD.cfg.arrowGap + 0.5, 'start not at A outline ' + JSON.stringify(s));
    assert(onOutline(b, sb, e[0], e[1]) <= LD.cfg.arrowGap + 0.5, 'end not at B outline ' + JSON.stringify(e));
    for (let i = 1; i + 1 < pts.length; i++) {
      assert(!G.segHits(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], b, -2) || i === pts.length - 1, 'route runs through B');
    }
  });
}

test('the sketch: card below-right gets sideways-then-down into its top', () => {
  const a = { x: 0, y: 0, w: 200, h: 150 }, b = { x: 320, y: 360, w: 260, h: 150 };
  const pts = G.route(a, 'round', b, 'round', []);
  assert.strictEqual(pts.length, 3);
  assert.strictEqual(pts[0][0], 200 + LD.cfg.arrowGap); // leaves A's right side
  assert.strictEqual(pts[2][1], 360 - LD.cfg.arrowGap); // enters B's top
});

test('lined-up cards get a straight arrow', () => {
  const a = { x: 0, y: 0, w: 260, h: 150 }, b = { x: 400, y: 0, w: 260, h: 150 };
  assert.strictEqual(G.route(a, 'rect', b, 'rect', []).length, 2);
});

for (const dir of ['R', 'D']) {
  test(`tree routes never cross other cards, direction ${dir}`, () => {
    const s = G.sizeFor('round'), root = { x: 100, y: 100, w: s.w, h: s.h }, cards = [root], links = [];
    const grow = (parent, n) => { const kids = []; for (let i = 0; i < n; i++) { const f = G.childSpot(parent, s.w, s.h, dir, kids, cards); kids.push(f); cards.push(f); links.push([parent, f]); } return kids; };
    const kids = grow(root, 3); grow(kids[0], 2); grow(kids[2], 2);
    for (const [a, b] of links) {
      const others = cards.filter(c => c !== a && c !== b), pts = G.route(a, 'round', b, 'round', others);
      assert(rightAngled(pts), 'not right-angled');
      assert.strictEqual(G.routeHits(pts, others), 0, 'crosses a card: ' + JSON.stringify(pts));
    }
  });
}

for (const shape of SHAPES) for (const size of [[260, 150], [520, 300], [180, 110]]) {
  test(`text boxes stay inside a ${size[0]}x${size[1]} ${shape}`, () => {
    const f = { x: 50, y: 70, w: size[0], h: size[1] }, tb = G.textBoxes(f, shape);
    for (const b of [tb.head, tb.body]) {
      if (!b) continue;
      assert(b.x >= f.x && b.y >= f.y && b.x + b.w <= f.x + f.w + 1 && b.y + b.h <= f.y + f.h + 1, 'box outside card: ' + JSON.stringify(b));
    }
    if (tb.head) assert(tb.body.y >= tb.head.y + tb.head.h, 'body overlaps headline');
  });
}

test('reading order follows the dominant axis', () => {
  const fr = [{ x: 500, y: 0, w: 10, h: 10 }, { x: 0, y: 20, w: 10, h: 10 }, { x: 250, y: 10, w: 10, h: 10 }];
  assert.deepStrictEqual(G.readingOrder(fr), [1, 2, 0]);
  const col = [{ x: 0, y: 300, w: 10, h: 10 }, { x: 5, y: 0, w: 10, h: 10 }];
  assert.deepStrictEqual(G.readingOrder(col), [1, 0]);
});

test('metadata round-trips', () => {
  const m = LD.model.empty(); m.dir = 'D'; m.root = 3; m.cardsSet = 4; m.arrowsSet = 5;
  m.theme = 'Blueprint'; m.size = 'L'; m.dots = false; m.dotsSet = 6;
  m.points = '10100110'; m.headFont = 'Georgia-Bold'; m.headSize = 24; m.bodyFont = 'Georgia'; m.bodySize = 14;
  m.cards.push({ id: 10, shape: 'diamond', shapeId: 11, headId: 12, bodyId: 13, f: { x: 1, y: 2, w: 300, h: 200 }, theme: 'Dark', scale: 1.25, dotId: 14,
                 mask: '00001010', pointsSet: 40, pointIds: [0, 0, 0, 0, 41, 0, 42, 0] });
  m.cards.push({ id: 20, shape: 'note', shapeId: 21, headId: 0, bodyId: 23, f: { x: 5, y: 6, w: 7, h: 8 }, theme: 'Light', scale: 1, dotId: 0,
                 mask: '00000010', pointsSet: 0, pointIds: [0, 0, 0, 0, 0, 0, 0, 0] });
  m.links.push({ from: 10, to: 20, arrow: 30, color: '#1f4e8c' });
  m.links.push({ from: 20, to: 10, arrow: 31 });
  m.links.push({ from: 10, to: 20, arrow: 32, color: '#2b3a4a', fromPort: 6, toPort: 1 });
  assert.deepStrictEqual(LD.model.parse(LD.model.serialize(m)), m);
});

test('diagrams saved before styles existed still load (Light, size M, no arrow colour)', () => {
  const old = ['LIVEDIAGRAM v1', 'dir R', 'sets 3 4 5', 'card 10 round 11 12 13 1 2 260 150', 'link 10 10 30'].join('\n');
  const m = LD.model.parse(old);
  assert.strictEqual(m.theme, 'Light'); assert.strictEqual(m.size, 'M');
  assert.strictEqual(m.cards[0].theme, 'Light'); assert.strictEqual(m.cards[0].scale, 1);
  assert.strictEqual(m.links[0].color, undefined);
});

test('every theme has every colour, as #rrggbb', () => {
  const keys = Object.keys(LD.themes.Light);
  for (const name of LD.themeOrder) {
    assert(LD.themes[name], 'missing theme ' + name);
    for (const k of keys) assert(/^#[0-9a-f]{6}$/i.test(LD.themes[name][k]), name + '.' + k);
  }
});

test('10 themes, and the panel swatches match the core themes exactly', () => {
  assert.strictEqual(LD.themeOrder.length, 10);
  const html = fs.readFileSync(path.join(__dirname, '../../panel/index.html'), 'utf8');
  const list = JSON.parse(html.match(/var THEMES = (\[[\s\S]*?\]);/)[1].replace(/\/\/.*$/gm, ''));
  assert.deepStrictEqual(list.map(t => t[0]), LD.themeOrder, 'names / order');
  for (const [name, fill, stroke] of list) { assert.strictEqual(fill, LD.themes[name].fill, name + ' fill'); assert.strictEqual(stroke, LD.themes[name].stroke, name + ' border'); }
});

test('look() scales sizes and falls back to Light for unknown themes', () => {
  const l = LD.look('Nope', 1.25);
  assert.strictEqual(l.theme, 'Light'); assert.strictEqual(l.headSize, Math.round(LD.cfg.headSize * 1.25));
});

for (const size of Object.keys(LD.sizes)) {
  test(`size ${size}: free cards never overlap and text fits inside`, () => {
    const k = LD.sizes[size], frames = [];
    for (let i = 0; i < 12; i++) { const sh = SHAPES[i % 5], d = G.sizeFor(sh, k), f = G.freeSpot(800, 500, d.w, d.h, frames); frames.push(f);
      const tb = G.textBoxes(f, sh, k);
      for (const bx of [tb.head, tb.body]) if (bx) assert(bx.x >= f.x && bx.y >= f.y && bx.x + bx.w <= f.x + f.w + 1 && bx.y + bx.h <= f.y + f.h + 1, 'text outside ' + sh); }
    noOverlap(frames, 0);
  });
}

test('metadata parser ignores foreign File Info text', () => {
  assert.strictEqual(LD.model.parse('Please print in colour'), null);
  assert.strictEqual(LD.model.parse(''), null);
});

test('cardOfLayer finds the card from any of its layers', () => {
  const m = LD.model.empty();
  m.cards.push({ id: 10, shape: 'rect', shapeId: 11, headId: 12, bodyId: 13, f: { x: 0, y: 0, w: 1, h: 1 } });
  for (const id of [10, 11, 12, 13]) assert.strictEqual(LD.model.cardOfLayer(m, id).id, 10);
  assert.strictEqual(LD.model.cardOfLayer(m, 99), null);
});

test('linked() sees connections in both directions; children() only outgoing', () => {
  const m = LD.model.empty();
  [1, 2, 3].forEach(id => m.cards.push({ id, shape: 'rect', shapeId: 0, headId: 0, bodyId: 0, f: { x: 0, y: 0, w: 1, h: 1 } }));
  m.links.push({ from: 1, to: 2, arrow: 9 });
  assert(LD.model.linked(m, 2, 1)); assert(!LD.model.linked(m, 1, 3));
  assert.strictEqual(LD.model.children(m, 1).length, 1); assert.strictEqual(LD.model.children(m, 2).length, 0);
});

for (const shape of SHAPES) {
  test(`8 points sit on the ${shape} outline, in picker order`, () => {
    const f = Object.assign({ x: 100, y: 80 }, G.sizeFor(shape)), cx = f.x + f.w / 2, cy = f.y + f.h / 2;
    for (let i = 0; i < 8; i++) {
      const p = G.pointPos(f, shape, i), g = G.GRID[i];
      if (shape !== 'round' && shape !== 'note' || !(g[0] && g[1])) assert(onOutline(f, shape === 'note' ? 'rect' : shape === 'round' ? 'rect' : shape, p.x, p.y) < 0.6, `point ${i} off the outline`);
      // outward direction matches the grid
      if (g[0]) assert(Math.sign(p.x - cx) === g[0], `point ${i} x side`); else assert(Math.abs(p.x - cx) < 0.01, `point ${i} centred x`);
      if (g[1]) assert(Math.sign(p.y - cy) === g[1], `point ${i} y side`); else assert(Math.abs(p.y - cy) < 0.01, `point ${i} centred y`);
    }
  });
}

test('rounded corner points sit on the corner arc', () => {
  const f = { x: 0, y: 0, w: 260, h: 150 }, r = LD.cfg.radius, p = G.pointPos(f, 'round', 0, r);
  assert(Math.abs(Math.hypot(p.x - r, p.y - r) - r) < 0.01);
});

test('point frames are centred on the point and scale with the card', () => {
  const f = { x: 0, y: 0, w: 260, h: 150 }, a = G.pointFrame(f, 'rect', 6, 1), b = G.pointFrame(f, 'rect', 6, 1.25);
  assert.strictEqual(a.x + a.w / 2, 130); assert.strictEqual(a.y + a.h / 2, 150); assert(b.w > a.w);
});

test('nearest point: among switched-on points, or all 8 when none are on', () => {
  const f = { x: 0, y: 0, w: 260, h: 150 };
  assert.strictEqual(G.nearestPoint(f, 'rect', 5, 5, []), 0);
  assert.strictEqual(G.nearestPoint(f, 'rect', 5, 5, [4, 6]), 6);
  assert.strictEqual(G.nearestPoint(f, 'rect', 250, 70, [3, 4]), 4);
});

test('near own point: the closest point position within reach, else -1', () => {
  const f = { x: 0, y: 0, w: 260, h: 150 };
  assert.strictEqual(G.nearOwnPoint(f, 'rect', 255, 78, 1), 4, 'right');
  assert.strictEqual(G.nearOwnPoint(f, 'rect', 270, 75, 1), 4, 'just outside the right edge');
  assert.strictEqual(G.nearOwnPoint(f, 'rect', 130, 75, 1), -1, 'middle of the card is not near a point');
  assert.strictEqual(G.nearOwnPoint(f, 'rect', 600, 75, 1), -1, 'far away');
});

const card = (id, x, y, shape = 'round') => ({ id, shape, scale: 1, f: Object.assign({ x, y }, G.sizeFor(shape)) });
const movedOf = (moves, id) => moves.find(m => m.id === id);

function tidyApply(cards, links, max = 120) {
  const out = JSON.parse(JSON.stringify(cards)), mv = G.tidyMoves(out, links, max);
  for (const m of mv) { const c = out.find(x => x.id === m.id); assert(Math.abs(m.dx) <= max && Math.abs(m.dy) <= max, 'move too big'); c.f.x += m.dx; c.f.y += m.dy; }
  return { cards: out, moves: mv };
}
function straight(cards, l) {
  const a = cards.find(c => c.id === l.from), b = cards.find(c => c.id === l.to);
  return G.routePoints(a.f, a.shape, l.fromPort, b.f, b.shape, l.toPort, []).length === 2;
}
function noOverlaps(cards) { for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) assert(!G.overlaps(cards[i].f, cards[j].f, 0), 'cards overlap'); }

test('tidy: a sideways arrow with a small offset becomes straight', () => {
  const links = [{ from: 1, to: 2, fromPort: 4, toPort: 3 }], r = tidyApply([card(1, 0, 0), card(2, 400, 37)], links);
  assert(straight(r.cards, links[0]));
});

test('tidy: a downward arrow becomes straight', () => {
  const links = [{ from: 1, to: 2, fromPort: 6, toPort: 1 }], r = tidyApply([card(1, 0, 0), card(2, 25, 300)], links);
  assert(straight(r.cards, links[0]));
});

test('tidy: gaps bigger than twice the limit are left alone', () => {
  assert.strictEqual(G.tidyMoves([card(1, 0, 0), card(2, 400, 300)], [{ from: 1, to: 2, fromPort: 4, toPort: 3 }], 120).length, 0);
});

test('tidy: never moves a card onto another card', () => {
  const cards = [card(1, 0, 0), card(2, 400, 60), card(3, 400, -160)];
  noOverlaps(tidyApply(cards, [{ from: 1, to: 2, fromPort: 4, toPort: 3 }]).cards);
});

test('tidy: a whole chain becomes straight', () => {
  const links = [{ from: 1, to: 2, fromPort: 4, toPort: 3 }, { from: 2, to: 3, fromPort: 4, toPort: 3 }];
  const r = tidyApply([card(1, 0, 0), card(2, 400, 30), card(3, 800, 70)], links);
  for (const l of links) assert(straight(r.cards, l));
});

test('tidy: one card fed by two others in a row (the old version could not)', () => {
  // 1 -> 2 sideways and 3 -> 2 from below: 2 must line up with 1 in y and with 3 in x
  const links = [{ from: 1, to: 2, fromPort: 4, toPort: 3 }, { from: 3, to: 2, fromPort: 1, toPort: 6 }];
  const r = tidyApply([card(1, 0, 0), card(2, 400, 40), card(3, 430, 400)], links);
  for (const l of links) assert(straight(r.cards, l), 'not straight ' + l.from + '->' + l.to);
  noOverlaps(r.cards);
});

test('tidy: a loop of four cards becomes a straight rectangle', () => {
  const links = [{ from: 1, to: 2, fromPort: 4, toPort: 3 }, { from: 2, to: 3, fromPort: 6, toPort: 1 },
                 { from: 3, to: 4, fromPort: 3, toPort: 4 }, { from: 4, to: 1, fromPort: 1, toPort: 6 }];
  const r = tidyApply([card(1, 0, 0), card(2, 420, 25), card(3, 440, 380), card(4, 15, 350)], links);
  for (const l of links) assert(straight(r.cards, l), 'not straight ' + l.from + '->' + l.to);
});

test('tidy: arrows that can never be straight (bottom -> left) are left alone', () => {
  assert.strictEqual(G.tidyMoves([card(1, 0, 0), card(2, 400, 300)], [{ from: 1, to: 2, fromPort: 6, toPort: 3 }], 120).length, 0);
});

test('tidy: arrows without chosen points line up their card centres', () => {
  const r = tidyApply([card(1, 0, 0), card(2, 400, 20)], [{ from: 1, to: 2 }]);
  assert.strictEqual(r.cards[0].f.y + r.cards[0].f.h / 2, r.cards[1].f.y + r.cards[1].f.h / 2);
});

test('masks: list and set', () => {
  assert.deepStrictEqual(G.maskList('10000011'), [0, 6, 7]);
  assert.strictEqual(G.maskSet('00000010', 4, true), '00001010');
  assert.strictEqual(G.maskSet('00001010', 6, false), '00001000');
  assert.strictEqual(LD.cfg.newPoints, '00000010', 'new cards: bottom only');
});

test('picker: on for all if any is off, else off except where used', () => {
  let r = G.togglePoints([{ mask: '00000010' }, { mask: '00000000' }], 6);
  assert.deepStrictEqual(r.masks, ['00000010', '00000010']);
  r = G.togglePoints([{ mask: '00000010', used: [0, 0, 0, 0, 0, 0, 1, 0] }, { mask: '00000010' }], 6);
  assert.deepStrictEqual(r.masks, ['00000010', '00000000']); assert.strictEqual(r.kept, 1);
  assert.deepStrictEqual(G.pickerState(['00000010', '00001010']).slice(4, 7), ['mixed', 'off', 'on']);
});

test('picker is the wanted state: a click flips blue/grey, locked points stay blue', () => {
  assert.deepStrictEqual(G.togglePoints([{ mask: '00001000' }], 4).masks, ['00000000']);
  assert.deepStrictEqual(G.togglePoints([{ mask: '00000000' }], 4).masks, ['00001000']);
  const r = G.togglePoints([{ mask: '00001000', used: [0, 0, 0, 0, 1, 0, 0, 0] }], 4);
  assert.deepStrictEqual(r.masks, ['00001000']); assert.strictEqual(r.kept, 1);
});
const PAIRS = [[6, 1], [4, 3], [2, 5], [0, 7], [6, 6], [1, 4]];
for (const [ia, ib] of PAIRS) for (const where of [[500, 0], [0, 400], [500, 400], [-500, -400]]) {
  test(`route from point ${ia} to point ${ib} (target at ${where}): right angles, ends at the points`, () => {
    const a = { x: 0, y: 0, w: 260, h: 150 }, b = { x: where[0], y: where[1], w: 260, h: 150 };
    const pts = G.routePoints(a, 'round', ia, b, 'round', ib, []), s0 = pts[0], e = pts[pts.length - 1];
    assert(rightAngled(pts), 'not right-angled: ' + JSON.stringify(pts));
    const P = G.pointPos(a, 'round', ia), Q = G.pointPos(b, 'round', ib);
    assert(Math.abs(s0[0] - P.x) < 0.01 && Math.abs(s0[1] - P.y) < 0.01, 'start not at point');
    assert(Math.hypot(e[0] - Q.x, e[1] - Q.y) <= LD.cfg.arrowGap + 0.01, 'end not at point');
  });
}

test('route between points goes around a card in the way', () => {
  const a = { x: 0, y: 0, w: 260, h: 150 }, b = { x: 800, y: 0, w: 260, h: 150 }, wall = { x: 400, y: -40, w: 200, h: 230 };
  const pts = G.routePoints(a, 'rect', 4, b, 'rect', 3, [wall]);
  assert.strictEqual(G.routeHits(pts, [wall]), 0, JSON.stringify(pts));
});

test('diagrams from spec 004 (one dot per card) load as "right point on"', () => {
  const old = ['LIVEDIAGRAM v1', 'dir R', 'sets 3 4 5 6', 'card 10 round 11 12 13 1 2 260 150 Light 1 77'].join('\n');
  const c = LD.model.parse(old).cards[0];
  assert.strictEqual(c.mask, '00001000'); assert.strictEqual(c.dotId, 77);
  const older = ['LIVEDIAGRAM v1', 'card 10 round 11 12 13 1 2 260 150'].join('\n');
  assert.strictEqual(LD.model.parse(older).cards[0].mask, LD.cfg.newPoints);
});

test('pointUsed / pointOfLayer', () => {
  const m = LD.model.empty();
  m.cards.push({ id: 10, shape: 'rect', shapeId: 11, headId: 12, bodyId: 13, f: { x: 0, y: 0, w: 1, h: 1 }, pointIds: [0, 0, 0, 0, 0, 0, 55, 0] });
  m.links.push({ from: 10, to: 20, arrow: 1, fromPort: 6, toPort: 2 });
  assert(LD.model.pointUsed(m, m.cards[0], 6)); assert(!LD.model.pointUsed(m, m.cards[0], 4));
  assert.strictEqual(LD.model.pointOfLayer(m, 55).index, 6); assert.strictEqual(LD.model.cardOfLayer(m, 55).id, 10);
});

for (const shape of SHAPES) {
  test(`drop target: inside / outside a ${shape}, never the dot's own card`, () => {
    const t = { id: 2, shape, f: Object.assign({ x: 400, y: 100 }, G.sizeFor(shape)) }, src = { id: 1, shape: 'round', f: { x: 0, y: 100, w: 260, h: 150 } };
    const cx = t.f.x + t.f.w / 2, cy = t.f.y + t.f.h / 2;
    assert.strictEqual(G.dropTarget([src, t], 1, cx, cy), t, 'centre');
    assert.strictEqual(G.dropTarget([src, t], 1, t.f.x + t.f.w + 3, cy), null, 'just outside');
    assert.strictEqual(G.dropTarget([src, t], 1, 130, 175), null, 'own card');
    if (shape === 'diamond' || shape === 'circle') assert.strictEqual(G.dropTarget([src, t], 1, t.f.x + 4, t.f.y + 4), null, 'corner of the bounding box is outside');
  });
}

test('drop reach: inside, just outside, far away, and the nearest card wins', () => {
  const card = (id, x, y, shape = 'round') => ({ id, shape, scale: 1, f: Object.assign({ x, y }, G.sizeFor(shape)) });
  const src = card(1, 0, 0), b = card(2, 500, 0), c = card(3, 500, 400);
  const at = (x, y) => G.dropResolve([src, b, c], src, x, y);
  assert.strictEqual(at(600, 75).card.id, 2, 'inside B');
  assert.strictEqual(at(500 - 30, 75).card.id, 2, '30 px left of B still counts');
  assert.strictEqual(at(500 - 60, 75).kind, 'empty', '60 px away is empty space');
  assert.strictEqual(at(280, 75).kind, 'own', 'just outside its own card: own');
  assert.strictEqual(at(630, 150 + 25).card.id, 2, 'between B and C, 25 px below B');
  assert.strictEqual(at(630, 400 - 20).card.id, 3, 'between B and C, 20 px above C');
  for (const shape of ['diamond', 'circle']) {
    const d = card(4, 500, 0, shape), r = G.dropResolve([src, d], src, d.f.x + 6, d.f.y + 6);
    assert.strictEqual(r.card && r.card.id, 4, shape + ' corner of its box is within reach');
  }
});

test('selection poll: a selected point or card that moved without an event is noticed', () => {
  const m = LD.model.empty(), f = Object.assign({ x: 100, y: 100 }, G.sizeFor('round'));
  const c = { id: 10, shape: 'round', scale: 1, shapeId: 11, headId: 12, bodyId: 13, f, pointIds: [0, 0, 0, 0, 0, 0, 20, 0] };
  m.cards.push(c);
  const r = Math.round(LD.cfg.radius), home = G.pointFrame(f, 'round', 6, 1, r), frames = {};
  const reset = () => { frames[11] = Object.assign({}, f); frames[20] = Object.assign({}, home); };
  const old = LD.frameOf;
  LD.frameOf = id => frames[id] || null;
  try {
    reset();
    assert.strictEqual(LD.selectionMoved(m, [20]), false, 'point at home');
    assert.strictEqual(LD.selectionMoved(m, [11]), false, 'card in place');
    assert.strictEqual(LD.selectionMoved(m, [999]), false, 'not a diagram layer');
    frames[20] = Object.assign({}, home, { x: home.x + 2 });
    assert.strictEqual(LD.selectionMoved(m, [20]), false, 'point nudged by less than its size');
    frames[20] = Object.assign({}, home, { x: home.x - 300, y: home.y - 200 });
    assert.strictEqual(LD.selectionMoved(m, [20]), true, 'point dragged away');
    reset(); frames[11] = Object.assign({}, f, { x: f.x + 50 });
    assert.strictEqual(LD.selectionMoved(m, [11]), true, 'card moved');
    assert.strictEqual(LD.selectionMoved(m, [999, 11]), true, 'card moved, among other selected layers');
  } finally { LD.frameOf = old; }
});

test('flip rule on 5 selected elements (A->B->C, D->E)', () => {
  const m = LD.model.empty();
  'ABCDE'.split('').forEach((n, i) => m.cards.push({ id: 10 * (i + 1), shape: 'rect', shapeId: 10 * (i + 1) + 1, headId: 10 * (i + 1) + 2, bodyId: 10 * (i + 1) + 3, dotId: 10 * (i + 1) + 4, f: { x: 0, y: 0, w: 1, h: 1 } }));
  m.links.push({ from: 10, to: 20, arrow: 100 }, { from: 20, to: 30, arrow: 101 }, { from: 40, to: 50, arrow: 102 });
  const arrows = sel => LD.model.flipTargets(m, sel).map(l => l.arrow).sort();
  assert.deepStrictEqual(arrows([10, 20, 30, 40, 50]), [100, 101, 102], 'all 5 cards');
  assert.deepStrictEqual(arrows([10, 20, 40]), [100], 'A, B, D');
  assert.deepStrictEqual(arrows([10, 30]), [], 'A, C not connected');
  assert.deepStrictEqual(arrows([101, 40, 50]), [101, 102], 'arrow B->C + D + E');
  assert.deepStrictEqual(arrows([12, 23]), [100], 'cards selected through their text layers');
  assert.deepStrictEqual(arrows([14, 24]), [100], 'cards selected through their dots');
});

test('change shape keeps the centre and scales with a resized card', () => {
  const f = { x: 100, y: 100, w: 520, h: 300 }; // a rounded card resized 2x
  const n = G.changeFrame(f, 'round', 'diamond', 1), d = G.sizeFor('diamond', 1);
  assert.strictEqual(n.w, d.w * 2); assert.strictEqual(n.h, d.h * 2);
  assert(Math.abs(n.x + n.w / 2 - 360) <= 0.5 && Math.abs(n.y + n.h / 2 - 250) <= 0.5);
});

test('card <-> note keeps every bit of text', () => {
  assert.deepStrictEqual(G.convertText('round', 'note', 'Boss', 'Has two phases'), { head: null, body: 'Boss\nHas two phases' });
  assert.deepStrictEqual(G.convertText('note', 'rect', null, 'Boss\nHas two phases\nand a pet'), { head: 'Boss', body: 'Has two phases\nand a pet' });
  assert.deepStrictEqual(G.convertText('rect', 'circle', 'A', 'B'), { head: 'A', body: 'B' });
  assert.strictEqual(G.convertText('note', 'rect', null, 'Only line').head, 'Only line');
});

// optional SVG preview: a tree in both directions, built only with the geometry functions
if (process.argv[2]) {
  let svg = '';
  const draw = (cards, links, ox) => {
    const P = subs => subs.map(sp => { let d = 'M' + sp[0].x + ',' + sp[0].y; for (let i = 0; i < sp.length; i++) { const a = sp[i], b = sp[(i + 1) % sp.length]; d += ` C${a.r[0]},${a.r[1]} ${b.l[0]},${b.l[1]} ${b.x},${b.y}`; } return d + 'Z'; }).join(' ');
    let g = `<g transform="translate(${ox},0)">`;
    for (const [a, b] of links) { const others = cards.filter((c, i) => i !== a && i !== b).map(c => c.f); const r = G.route(cards[a].f, cards[a].shape, cards[b].f, cards[b].shape, others); if (r) g += `<path d="${P(G.arrowPolys(r))}" fill="#2b3a4a"/>`; }
    for (const c of cards) {
      const note = c.shape === 'note';
      g += `<path d="${P([G.shapePoints(c.f, c.shape)])}" fill="${note ? '#fff4b8' : '#fff'}" stroke="${note ? 'none' : '#2b3a4a'}" stroke-width="2"/>`;
      const tb = G.textBoxes(c.f, c.shape), anchor = tb.align === 'center' ? 'middle' : 'start';
      const tx = b => tb.align === 'center' ? b.x + b.w / 2 : b.x;
      if (tb.head) g += `<text x="${tx(tb.head)}" y="${tb.head.y + 18}" font-family="Arial" font-weight="bold" font-size="20" text-anchor="${anchor}">Headline</text>`;
      g += `<text x="${tx(tb.body)}" y="${tb.body.y + 13}" font-family="Arial" font-size="13" fill="#3d4b59" text-anchor="${anchor}">Lorem ipsum dolor sit…</text>`;
    }
    return g + '</g>';
  };
  for (const [dir, ox] of [['R', 0], ['D', 1150]]) {
    const cards = [], links = [];
    const add = (shape, f) => { cards.push({ shape, f }); return cards.length - 1; };
    const s = G.sizeFor('round');
    const root = add('circle', Object.assign({ x: 60, y: 60 }, G.sizeFor('circle')));
    const kids = [];
    for (let i = 0; i < 3; i++) {
      const f = G.childSpot(cards[root].f, s.w, s.h, dir, kids.map(k => cards[k].f), cards.map(c => c.f));
      const k = add(i === 1 ? 'diamond' : 'round', Object.assign(f, i === 1 ? G.sizeFor('diamond') : {})); kids.push(k); links.push([root, k]);
    }
    const gk = G.childSpot(cards[kids[0]].f, s.w, s.h, dir, [], cards.map(c => c.f));
    links.push([kids[0], add('rect', gk)]);
    const n = G.freeSpot(500, 900, 260, 120, cards.map(c => c.f)); add('note', n);
    svg += draw(cards, links, ox);
  }
  fs.writeFileSync(process.argv[2], `<svg xmlns="http://www.w3.org/2000/svg" width="2300" height="1300" style="background:#fff">${svg}</svg>`);
}
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
