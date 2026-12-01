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

test('arrow polygons: a line quad and a head whose tip is the end point', () => {
  const p = G.arrowPolys([0, 0, 200, 0]);
  assert.strictEqual(p.length, 2); assert.strictEqual(p[1][0].x, 200); assert.strictEqual(p[1][0].y, 0);
});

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
  m.cards.push({ id: 10, shape: 'diamond', shapeId: 11, headId: 12, bodyId: 13, f: { x: 1, y: 2, w: 300, h: 200 } });
  m.cards.push({ id: 20, shape: 'note', shapeId: 21, headId: 0, bodyId: 23, f: { x: 5, y: 6, w: 7, h: 8 } });
  m.links.push({ from: 10, to: 20, arrow: 30 });
  assert.deepStrictEqual(LD.model.parse(LD.model.serialize(m)), m);
});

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

// optional SVG preview: a tree in both directions, built only with the geometry functions
if (process.argv[2]) {
  let svg = '';
  const draw = (cards, links, ox) => {
    const P = subs => subs.map(sp => { let d = 'M' + sp[0].x + ',' + sp[0].y; for (let i = 0; i < sp.length; i++) { const a = sp[i], b = sp[(i + 1) % sp.length]; d += ` C${a.r[0]},${a.r[1]} ${b.l[0]},${b.l[1]} ${b.x},${b.y}`; } return d + 'Z'; }).join(' ');
    let g = `<g transform="translate(${ox},0)">`;
    for (const [a, b] of links) { const l = G.arrowLine(cards[a].f, cards[a].shape, cards[b].f, cards[b].shape); if (l) g += `<path d="${P(G.arrowPolys(l))}" fill="#2b3a4a"/>`; }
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
