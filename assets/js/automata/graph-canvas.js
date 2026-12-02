// graph-canvas.js — GraphCanvas: draws an automaton as an SVG diagram.
//
//   const canvas = createGraphCanvas(A, { label: 'DFA multiples of 3' });
//   container.append(canvas.el);
//   canvas.highlight({ active: new Set(['r1']), used: [{ from: 'r0', to: 'r1', symbol: '1' }] });
//   canvas.setAutomaton(B);        // redraw (positions of states that still exist are kept)
//   createGraphCanvas(A, { slots })  // slots: all the states that will appear, to reserve their places
//
// - States are circles; final states have a double circle; the start state has an arrow coming in.
// - Arrows between the same two states are merged: one arrow labelled "0,1".
// - You can drag the states with the mouse or your finger to tidy the drawing.
// - Active states are filled AND drawn with a thicker border, so the difference
//   doesn't depend only on colour.
// Everything is created with createElementNS (no innerHTML), like the rest of the site.

import { arrows } from './automata.js';

const NS = 'http://www.w3.org/2000/svg';
const R = 22;                // radius of a state
const W = 560;               // size of the drawing (the SVG scales to the width of the post)
let uid = 0;

const svg = (tag, attrs = {}, ...children) => {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) node.setAttribute(k, v);
  for (const c of children) node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return node;
};

// States on a circle (or in a row when there are 3 or fewer)
function layout(states, height) {
  const pos = new Map();
  const n = states.length;
  if (n <= 3) {
    states.forEach((q, i) => pos.set(q, { x: (W / (n + 1)) * (i + 1), y: height / 2 + 10 }));
    return pos;
  }
  const rx = W / 2 - 70, ry = height / 2 - 55;
  states.forEach((q, i) => {
    const angle = Math.PI + (2 * Math.PI * i) / n;      // the first state on the left, where the start arrow fits
    pos.set(q, { x: W / 2 + rx * Math.cos(angle), y: height / 2 + 10 + ry * Math.sin(angle) });
  });
  return pos;
}

export function createGraphCanvas(A, { label = '', height, slots } = {}) {
  // slots: every state that will ever appear (used by a DFA that grows step by step,
  // so each state already has its place before it is discovered)
  const id = ++uid;
  const H = height || ((slots || A.states).length <= 3 ? 180 : 300);
  const root = svg('svg', { class: 'graph-canvas', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': label || null });
  const defs = svg('defs', {},
    svg('marker', { id: `gc-arrow-${id}`, viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' },
      svg('path', { d: 'M0,0 L10,5 L0,10 z', class: 'gc-tip' })),
    svg('marker', { id: `gc-arrow-hot-${id}`, viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' },
      svg('path', { d: 'M0,0 L10,5 L0,10 z', class: 'gc-tip gc-tip--hot' })));
  const edgesLayer = svg('g', { class: 'gc-edges' });
  const nodesLayer = svg('g', { class: 'gc-nodes' });
  if (label) root.append(svg('title', {}, label));
  root.append(defs, edgesLayer, nodesLayer);

  let auto = A;
  let pos = layout(slots || A.states, H);
  let lit = { active: new Set(), used: [] };
  const moved = new Set();          // states the reader dragged by hand
  const edgeEls = [];
  const nodeEls = new Map();

  function draw() { drawEdges(); drawNodes(); paint(); }

  function drawEdges() {
    edgesLayer.replaceChildren();
    edgeEls.length = 0;
    const all = arrows(auto);
    const pairs = new Set(all.map((e) => `${e.from}\u0000${e.to}`));

    for (const e of all) {
      const a = pos.get(e.from), b = pos.get(e.to);
      if (!a || !b) continue;
      let d, lx, ly;
      if (e.from === e.to) {
        // loop above the state
        d = `M ${a.x - 9} ${a.y - R + 2} C ${a.x - 38} ${a.y - R - 46}, ${a.x + 38} ${a.y - R - 46}, ${a.x + 9} ${a.y - R + 2}`;
        lx = a.x; ly = a.y - R - 40;
      } else {
        // straight line, or a curve when there is also an arrow coming back
        const bend = pairs.has(`${e.to}\u0000${e.from}`) ? 28 : 0;
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
        const cx = mx + nx * bend * 2, cy = my + ny * bend * 2;
        const from = toward(a, cx, cy, R), to = toward(b, cx, cy, R + 2);
        d = `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`;
        lx = (from.x + 2 * cx + to.x) / 4 + nx * 12;
        ly = (from.y + 2 * cy + to.y) / 4 + ny * 12;
      }
      const path = svg('path', { d, class: 'gc-edge', 'marker-end': `url(#gc-arrow-${id})` });
      const text = svg('text', { x: lx, y: ly + 4, class: 'gc-label', 'text-anchor': 'middle' }, e.symbols.join(','));
      const g = svg('g', { class: 'gc-edge-group' }, path, text);
      edgesLayer.append(g);
      edgeEls.push({ e, g, path });
    }

    // start arrow
    const s = pos.get(auto.start);
    if (s) edgesLayer.append(svg('path', { d: `M ${s.x - R - 34} ${s.y} L ${s.x - R - 2} ${s.y}`, class: 'gc-edge gc-start', 'marker-end': `url(#gc-arrow-${id})` }));
  }

  function drawNodes() {
    nodesLayer.replaceChildren();
    nodeEls.clear();
    for (const q of auto.states) {
      const p = pos.get(q);
      const g = svg('g', { class: `gc-node${auto.finals.has(q) ? ' is-final' : ''}`, transform: `translate(${p.x} ${p.y})` },
        svg('circle', { r: R, class: 'gc-circle' }),
        auto.finals.has(q) ? svg('circle', { r: R - 5, class: 'gc-inner' }) : '',
        svg('text', { class: `gc-name${q.length > 4 ? ' gc-name--long' : ''}`, 'text-anchor': 'middle', y: 4 }, short(q)));
      if (short(q) !== q) g.append(svg('title', {}, q));
      dragable(g, q);
      nodesLayer.append(g);
      nodeEls.set(q, g);
    }
  }

  function paint() {
    for (const [q, g] of nodeEls) g.classList.toggle('is-active', lit.active.has(q));
    for (const { e, g, path } of edgeEls) {
      const hot = lit.used.some((u) => u.from === e.from && u.to === e.to && e.symbols.includes(u.symbol));
      g.classList.toggle('is-hot', hot);
      path.setAttribute('marker-end', `url(#gc-arrow${hot ? '-hot' : ''}-${id})`);
    }
  }

  // Drag a state (pointer events work for mouse, pen and touch)
  function dragable(g, q) {
    g.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      g.setPointerCapture(ev.pointerId);
      const move = (m) => {
        const pt = toSvg(root, m.clientX, m.clientY);
        const p = { x: clamp(pt.x, R + 4, W - R - 4), y: clamp(pt.y, R + 4, H - R - 4) };
        pos.set(q, p);
        moved.add(q);
        g.setAttribute('transform', `translate(${p.x} ${p.y})`);
        drawEdges();      // only the arrows: the state being dragged must stay the same element
        paint();
      };
      const up = () => { g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', up); };
      g.addEventListener('pointermove', move);
      g.addEventListener('pointerup', up);
    });
  }

  draw();
  // the wrapper scrolls sideways on narrow phones, so the labels never get too small to read
  const wrap = document.createElement('div');
  wrap.className = 'graph-canvas-wrap';
  wrap.append(root);
  return {
    el: wrap,
    svg: root,
    highlight(next) { lit = { active: next.active || new Set(), used: next.used || [] }; paint(); },
    setAutomaton(B) {
      if (slots) { auto = B; draw(); return; }
      // new layout for the new set of states, but the states you dragged stay where you left them
      const fresh = layout(B.states, H);
      for (const q of B.states) if (moved.has(q) && pos.has(q)) fresh.set(q, pos.get(q));
      auto = B; pos = fresh; draw();
    }
  };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const short = (q) => (q.length > 12 ? `${q.slice(0, 11)}…` : q);
function toward(p, x, y, r) {
  const len = Math.hypot(x - p.x, y - p.y) || 1;
  return { x: p.x + ((x - p.x) / len) * r, y: p.y + ((y - p.y) / len) * r };
}
function toSvg(root, clientX, clientY) {
  const box = root.getBoundingClientRect();
  const vb = root.viewBox.baseVal;
  return { x: ((clientX - box.left) / box.width) * vb.width, y: ((clientY - box.top) / box.height) * vb.height };
}
