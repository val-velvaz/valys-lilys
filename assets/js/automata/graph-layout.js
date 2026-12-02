// graph-layout.js — where to put the states and how to draw the arrows so the diagram reads well.
// No DOM here (graph-canvas.js does the drawing), so it can be tested with Node.
//
//   chooseLayout(states, edges, start, W, H) → { pos: Map(state → {x, y}), W }  (W can grow for long chains)
//   routeEdges(pos, edges, start, W, H)      → { paths: [{ edge, d, label: {x, y} }], start: d }
//   overlaps(pos, routed)                    → how many arrows pass over a state (for the tests)
//
// The ideas:
// 1. Layout: several candidates are tried and the one with the fewest problems wins
//    (arrows over states, crossings, states too close). Candidates: "layers" from left to
//    right (start on the left, then the states one step away, two steps away…) and circles
//    with different orders. A seeded random keeps the same automaton always drawn the same way.
// 2. Arrows: if a straight arrow would pass over another state, it curves until it goes around.
//    Two arrows between the same states (there and back) curve to opposite sides.
// 3. Ends: on every state the ends of the arrows are spread around the circle, so two arrows
//    never start or end at the same point. Loops go where there is the most free space.

export const R = 22;                 // radius of a state
const MARGIN_X = 64, MARGIN_TOP = 66, MARGIN_BOTTOM = 56;
const MIN_GAP = 0.42;                // minimum angle (radians, ~24°) between two arrow ends on a state
const CLEAR = R + 9;                 // how far an arrow must stay from the centre of other states

// ---------- small geometry helpers ----------
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
const len = (v) => Math.hypot(v.x, v.y) || 1;
const unit = (v) => { const l = len(v); return { x: v.x / l, y: v.y / l }; };
const onCircle = (c, angle, r) => ({ x: c.x + Math.cos(angle) * r, y: c.y + Math.sin(angle) * r });
const quad = (p0, c, p1, t) => ({ x: (1 - t) ** 2 * p0.x + 2 * (1 - t) * t * c.x + t ** 2 * p1.x, y: (1 - t) ** 2 * p0.y + 2 * (1 - t) * t * c.y + t ** 2 * p1.y });
const round = (n) => Math.round(n * 10) / 10;

function seeded(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6D2B79F5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function segPointDist(p, a, b) {
  const ab = sub(b, a), ap = sub(p, a);
  const t = Math.max(0, Math.min(1, (ap.x * ab.x + ap.y * ab.y) / (ab.x * ab.x + ab.y * ab.y || 1)));
  return Math.hypot(p.x - (a.x + ab.x * t), p.y - (a.y + ab.y * t));
}
function segmentsCross(a, b, c, d) {
  const o = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
}

// ---------- 1. Layout ----------
// edges: [{ from, to }] (loops are ignored here)
export function chooseLayout(states, edges, start, W, H) {
  const pairs = uniquePairs(edges).filter(([a, b]) => states.includes(a) && states.includes(b));
  if (states.length <= 1) return { pos: new Map(states.map((q) => [q, { x: W / 2, y: H / 2 + 8 }])), W };
  const random = seeded(states.join('|') + pairs.join('|'));
  // the layered layout gets ~100 px per column, so long chains are wider (they scroll on phones)
  const lay = layered(states, pairs, start, W, H);
  const candidates = [lay];
  const first = states.includes(start) ? [start] : [];
  const others = states.filter((q) => q !== start);
  candidates.push(circle([...first, ...others], W, H));
  for (let k = 0; k < 80; k++) candidates.push(circle([...first, ...shuffle(others, random)], W, H));
  let best = null, bestScore = Infinity;
  for (const pos of candidates) {
    const s = score(pos, pairs);
    if (s < bestScore) { best = pos; bestScore = s; }
  }
  return { pos: best, W: best === lay ? lay.width : W };
}

function uniquePairs(edges) {
  const seen = new Set(), out = [];
  for (const e of edges) {
    if (e.from === e.to) continue;
    const k = [e.from, e.to].sort().join('\u0000');
    if (!seen.has(k)) { seen.add(k); out.push([e.from, e.to]); }
  }
  return out;
}

const shuffle = (list, random) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// Start on the left; every column holds the states one more step away (breadth-first search).
function layered(states, pairs, start, W, H) {
  const next = new Map(states.map((q) => [q, []]));
  for (const [a, b] of pairs) { next.get(a).push(b); next.get(b).push(a); }
  const depth = new Map();
  const queue = states.includes(start) ? [start] : [];
  if (queue.length) depth.set(start, 0);
  while (queue.length) {
    const q = queue.shift();
    for (const p of next.get(q)) if (!depth.has(p)) { depth.set(p, depth.get(q) + 1); queue.push(p); }
  }
  const deepest = Math.max(0, ...depth.values());
  for (const q of states) if (!depth.has(q)) depth.set(q, deepest + 1);
  const columns = [];
  for (const q of states) (columns[depth.get(q)] ||= []).push(q);
  const cols = columns.filter(Boolean);
  // order each column by the average place of its neighbours in the previous column (fewer crossings)
  const place = new Map();
  cols.forEach((col, c) => {
    if (c > 0) {
      const avg = (q) => {
        const ys = next.get(q).filter((p) => place.has(p)).map((p) => place.get(p));
        return ys.length ? ys.reduce((s, y) => s + y, 0) / ys.length : 0.5;
      };
      col.sort((a, b) => avg(a) - avg(b));
    }
    col.forEach((q, i) => place.set(q, (i + 1) / (col.length + 1)));
  });
  const pos = new Map();
  const width = Math.max(W, (cols.length - 1) * 100 + 2 * MARGIN_X);
  pos.width = width;
  const usableW = width - 2 * MARGIN_X, usableH = H - MARGIN_TOP - MARGIN_BOTTOM;
  cols.forEach((col, c) => col.forEach((q, i) => {
    // columns with an even number of states are shifted a little so arrows don't line up
    const wobble = col.length > 1 ? 0 : (c % 2 ? 18 : -18);
    pos.set(q, {
      x: MARGIN_X + (cols.length === 1 ? usableW / 2 : (usableW * c) / (cols.length - 1)),
      y: MARGIN_TOP + (col.length === 1 ? usableH / 2 + wobble : (usableH * i) / (col.length - 1))
    });
  }));
  return pos;
}

function circle(order, W, H) {
  const pos = new Map();
  const n = order.length;
  if (n <= 3) {
    order.forEach((q, i) => pos.set(q, { x: MARGIN_X + ((W - 2 * MARGIN_X) * i) / Math.max(1, n - 1), y: (MARGIN_TOP + H - MARGIN_BOTTOM) / 2 }));
    return pos;
  }
  const rx = W / 2 - MARGIN_X, ry = (H - MARGIN_TOP - MARGIN_BOTTOM) / 2;
  const cy = MARGIN_TOP + ry;
  order.forEach((q, i) => {
    const angle = Math.PI + (2 * Math.PI * i) / n;      // the start state on the left
    pos.set(q, { x: W / 2 + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) });
  });
  return pos;
}

function score(pos, pairs) {
  let s = 0;
  const pts = [...pos.entries()];
  for (const [a, b] of pairs) {
    const A = pos.get(a), B = pos.get(b);
    for (const [q, P] of pts) if (q !== a && q !== b && segPointDist(P, A, B) < CLEAR + 4) s += 8;
  }
  for (let i = 0; i < pairs.length; i++) {
    for (let j = i + 1; j < pairs.length; j++) {
      const [a, b] = pairs[i], [c, d] = pairs[j];
      if (a === c || a === d || b === c || b === d) continue;
      if (segmentsCross(pos.get(a), pos.get(b), pos.get(c), pos.get(d))) s += 1;
    }
  }
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    if (Math.hypot(pts[i][1].x - pts[j][1].x, pts[i][1].y - pts[j][1].y) < R * 3.4) s += 20;
  }
  return s;
}

// ---------- 2 + 3. Arrows ----------
// edges: [{ from, to, symbols }] (arrows() from automata.js)
export function routeEdges(pos, edges, start, W = 560, H = 400) {
  const ends = new Map([...pos.keys()].map((q) => [q, []]));   // q → [{ angle, set(angle) }]
  const pairs = new Set(edges.map((e) => `${e.from}\u0000${e.to}`));
  const routed = [];

  for (const e of edges) {
    const a = pos.get(e.from), b = pos.get(e.to);
    if (!a || !b || e.from === e.to) continue;
    const u = unit(sub(b, a)), n = { x: -u.y, y: u.x };
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const twoWay = pairs.has(`${e.to}\u0000${e.from}`);
    const base = twoWay ? 30 : 0;
    // try more and more curve until the arrow doesn't pass over another state
    let best = null;
    for (const extra of [0, 30, -30, 60, -60, 95, -95, 130, -130]) {
      const bend = base + extra;
      if (twoWay && bend < 12) continue;                 // keep its side: the way back uses the other one
      const ctrl = { x: mid.x + n.x * bend * 2, y: mid.y + n.y * bend * 2 };
      const hits = hitsOn(pos, e, a, ctrl, b) + (leaves(a, ctrl, b, W, H) ? 1 : 0);
      if (!best || hits < best.hits || (hits === best.hits && Math.abs(extra) < Math.abs(best.extra))) best = { bend, ctrl, hits, extra };
      if (!hits) break;
    }
    const r = { edge: e, bend: best.bend, ctrl: best.ctrl, n, a, b, sa: angleTo(a, best.ctrl), ea: angleTo(b, best.ctrl) };
    ends.get(e.from).push({ angle: r.sa, set: (x) => { r.sa = x; } });
    ends.get(e.to).push({ angle: r.ea, set: (x) => { r.ea = x; } });
    routed.push(r);
  }

  // start arrow: from the left, unless spreading moves it
  let startAngle = Math.PI;
  if (pos.has(start)) ends.get(start).push({ angle: startAngle, set: (x) => { startAngle = x; } });

  // loops: in the biggest free gap of their state
  const loops = [];
  for (const e of edges) {
    if (e.from !== e.to || !pos.has(e.from)) continue;
    const c = pos.get(e.from);
    const taken = ends.get(e.from).map((x) => x.angle);
    // stay away from the neighbours too, not only from the arrow ends
    for (const [q, p] of pos) if (q !== e.from && Math.hypot(p.x - c.x, p.y - c.y) < 150) taken.push(angleTo(c, p));
    // …and from the edges of the drawing, so the loop and its label are not cut off
    const room = R + 70;
    if (c.x > W - room) taken.push(0, -0.6, 0.6);
    if (c.x < room) taken.push(Math.PI, Math.PI - 0.6, Math.PI + 0.6);
    if (c.y < room) taken.push(-Math.PI / 2, -Math.PI / 2 - 0.6, -Math.PI / 2 + 0.6);
    if (c.y > H - room) taken.push(Math.PI / 2, Math.PI / 2 - 0.6, Math.PI / 2 + 0.6);
    const angle = biggestGap(taken, -Math.PI / 2);
    const loop = { edge: e, c, angle };
    ends.get(e.from).push({ angle: angle - 0.38, set: (x) => { loop.a1 = x; } }, { angle: angle + 0.38, set: (x) => { loop.a2 = x; } });
    loop.a1 = angle - 0.38; loop.a2 = angle + 0.38;
    loops.push(loop);
  }

  for (const list of ends.values()) spread(list);

  const paths = routed.map((r) => {
    const p0 = onCircle(r.a, r.sa, R), p1 = onCircle(r.b, r.ea, R + 2);
    const ctrl = r.bend ? r.ctrl : { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 };
    const m = quad(p0, ctrl, p1, 0.5);
    const side = r.bend >= 0 ? 1 : -1;
    return { edge: r.edge, d: `M ${round(p0.x)} ${round(p0.y)} Q ${round(ctrl.x)} ${round(ctrl.y)} ${round(p1.x)} ${round(p1.y)}`,
      label: { x: m.x + r.n.x * 13 * side, y: m.y + r.n.y * 13 * side }, curve: [p0, ctrl, p1] };
  });
  for (const l of loops) {
    const p0 = onCircle(l.c, l.a1, R), p1 = onCircle(l.c, l.a2, R + 2);
    const c1 = onCircle(l.c, l.angle - 0.62, R + 48), c2 = onCircle(l.c, l.angle + 0.62, R + 48);
    const label = onCircle(l.c, l.angle, R + 36);   // just past the top of the loop
    paths.push({ edge: l.edge, d: `M ${round(p0.x)} ${round(p0.y)} C ${round(c1.x)} ${round(c1.y)}, ${round(c2.x)} ${round(c2.y)}, ${round(p1.x)} ${round(p1.y)}`, label, loop: true });
  }
  let startD = null;
  if (pos.has(start)) {
    const c = pos.get(start);
    const p0 = onCircle(c, startAngle, R + 36), p1 = onCircle(c, startAngle, R + 2);
    startD = `M ${round(p0.x)} ${round(p0.y)} L ${round(p1.x)} ${round(p1.y)}`;
  }
  return { paths, start: startD };
}

// Does the curve (or its label, next to the middle) go outside the drawing?
function leaves(a, ctrl, b, W, H) {
  for (let t = 0; t <= 1; t += 0.1) {
    const p = quad(a, ctrl, b, t);
    if (p.x < 10 || p.x > W - 10 || p.y < 10 || p.y > H - 10) return true;
  }
  return false;
}

const angleTo = (from, to) => Math.atan2(to.y - from.y, to.x - from.x);

function hitsOn(pos, e, a, ctrl, b) {
  let hits = 0;
  for (const [q, p] of pos) {
    if (q === e.from || q === e.to) continue;
    for (let t = 0.08; t <= 0.92; t += 0.06) {
      const pt = quad(a, ctrl, b, t);
      if (Math.hypot(pt.x - p.x, pt.y - p.y) < CLEAR) { hits++; break; }
    }
  }
  return hits;
}

// The middle of the widest empty angle around a state
function biggestGap(angles, fallback) {
  if (!angles.length) return fallback;
  const a = angles.map(norm).sort((x, y) => x - y);
  let best = fallback, width = -1;
  for (let i = 0; i < a.length; i++) {
    const from = a[i], to = i + 1 < a.length ? a[i + 1] : a[0] + 2 * Math.PI;
    if (to - from > width) { width = to - from; best = from + (to - from) / 2; }
  }
  return best;
}
const norm = (x) => { let a = x % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a; };

// Push apart the ends that are closer than MIN_GAP (going round the circle)
function spread(list) {
  if (list.length < 2) return;
  const items = list.map((x) => ({ ...x, angle: norm(x.angle) }));
  for (let round = 0; round < 40; round++) {
    items.sort((p, q) => p.angle - q.angle);
    let moved = false;
    for (let i = 0; i < items.length; i++) {
      const cur = items[i], nxt = items[(i + 1) % items.length];
      let gap = nxt.angle - cur.angle;
      if (i === items.length - 1) gap += 2 * Math.PI;
      if (gap < MIN_GAP) {
        const push = (MIN_GAP - gap) / 2 + 0.001;
        cur.angle = norm(cur.angle - push);
        nxt.angle = norm(nxt.angle + push);
        moved = true;
      }
    }
    if (!moved) break;
  }
  items.forEach((x) => x.set(x.angle));
}

// For the tests: how many arrows still pass over a state that is not one of their ends
export function overlaps(pos, routed) {
  let n = 0;
  for (const p of routed.paths) {
    if (p.loop) continue;
    const [p0, c, p1] = p.curve;
    for (const [q, s] of pos) {
      if (q === p.edge.from || q === p.edge.to) continue;
      for (let t = 0.05; t <= 0.95; t += 0.05) {
        const pt = quad(p0, c, p1, t);
        if (Math.hypot(pt.x - s.x, pt.y - s.y) < R + 2) { n++; break; }
      }
    }
  }
  return n;
}

// For the tests: the smallest angle between two arrow ends on the same state
export function closestEnds(routed, pos) {
  let min = Infinity;
  const at = new Map();
  for (const p of routed.paths) {
    const pts = p.loop ? [] : [[p.edge.from, p.curve[0]], [p.edge.to, p.curve[2]]];
    for (const [q, pt] of pts) {
      const c = pos.get(q);
      (at.get(q) || at.set(q, []).get(q)).push(Math.atan2(pt.y - c.y, pt.x - c.x));
    }
  }
  for (const list of at.values()) {
    const a = list.map(norm).sort((x, y) => x - y);
    for (let i = 0; i < a.length; i++) {
      const gap = (i + 1 < a.length ? a[i + 1] : a[0] + 2 * Math.PI) - a[i];
      if (a.length > 1) min = Math.min(min, gap);
    }
  }
  return min;
}
