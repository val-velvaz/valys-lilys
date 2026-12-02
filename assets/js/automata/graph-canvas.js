// graph-canvas.js — GraphCanvas: draws an automaton as an SVG diagram.
//
//   const canvas = createGraphCanvas(A, { label: 'DFA multiples of 3' });
//   container.append(canvas.el);
//   canvas.highlight({ active: new Set(['r1']), used: [{ from: 'r0', to: 'r1', symbol: '1' }] });
//   canvas.setAutomaton(B);        // redraw (positions of states that still exist are kept)
//   createGraphCanvas(A, { slots, layoutFrom })  // reserve places for states that appear later
//
// Where the states go and how the arrows bend is decided in graph-layout.js:
// arrows never cross over a state and never share their start or end point.
//
// - States are circles; final states have a double circle; the start state has an arrow coming in.
// - Arrows between the same two states are merged: one arrow labelled "0,1".
// - Arrows that start or end on the same state are spread around it (each has its own point).
// - You can drag the states with the mouse or your finger to tidy the drawing.
// - Active states are filled AND drawn with a thicker border, so the difference
//   doesn't depend only on colour.
// Everything is created with createElementNS (no innerHTML), like the rest of the site.

import { arrows } from './automata.js';
import { chooseLayout, routeEdges, R } from './graph-layout.js';

const NS = 'http://www.w3.org/2000/svg';
const MIN_W = 560;           // width of the drawing (the SVG scales to the width of the post; long chains get wider)
let uid = 0;

const svg = (tag, attrs = {}, ...children) => {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) node.setAttribute(k, v);
  for (const c of children) node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return node;
};

// Height of the drawing: more states, more room (the layout itself is in graph-layout.js)
const heightFor = (n) => (n <= 3 ? 190 : Math.min(460, 170 + n * 24));

export function createGraphCanvas(A, { label = '', height, slots, layoutFrom } = {}) {
  // slots: every state that will ever appear (used by a DFA that grows step by step,
  // so each state already has its place before it is discovered); layoutFrom: the full
  // automaton, so those places are chosen knowing every arrow
  const id = ++uid;
  const H = height || heightFor((slots || A.states).length);
  let W = MIN_W;
  const layout = (B, states) => {
    const out = chooseLayout(states, arrows(B), B.start, MIN_W, H);
    W = out.W;
    root.setAttribute('viewBox', `0 0 ${W} ${H}`);
    // wide drawings keep a readable size and scroll sideways inside their box
    root.style.minWidth = W > MIN_W ? `${Math.round(W * 0.85)}px` : '';
    return out.pos;
  };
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
  let pos = layout(layoutFrom || A, slots || A.states);
  let lit = { active: new Set(), used: [] };
  const moved = new Set();          // states the reader dragged by hand
  const edgeEls = [];
  const nodeEls = new Map();

  function draw() { drawEdges(); drawNodes(); paint(); }

  function drawEdges() {
    edgesLayer.replaceChildren();
    edgeEls.length = 0;
    const routed = routeEdges(pos, arrows(auto).filter((e) => pos.has(e.from) && pos.has(e.to)), auto.start, W, H);
    for (const r of routed.paths) {
      const path = svg('path', { d: r.d, class: 'gc-edge', 'marker-end': `url(#gc-arrow-${id})` });
      const label = { x: Math.max(12, Math.min(W - 12, r.label.x)), y: Math.max(12, Math.min(H - 6, r.label.y)) };
      const text = svg('text', { x: label.x, y: label.y + 4, class: 'gc-label', 'text-anchor': 'middle' }, r.edge.symbols.join(r.edge.symbols.some((x) => /[,→]/.test(x)) ? ' / ' : ','));
      const g = svg('g', { class: 'gc-edge-group' }, path, text);
      edgesLayer.append(g);
      edgeEls.push({ e: r.edge, g, path });
    }
    if (routed.start) edgesLayer.append(svg('path', { d: routed.start, class: 'gc-edge gc-start', 'marker-end': `url(#gc-arrow-${id})` }));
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
      const fresh = layout(B, B.states);
      for (const q of B.states) if (moved.has(q) && pos.has(q)) fresh.set(q, pos.get(q));
      auto = B; pos = fresh; draw();
    }
  };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const short = (q) => (q.length > 12 ? `${q.slice(0, 11)}…` : q);
function toSvg(root, clientX, clientY) {
  const box = root.getBoundingClientRect();
  const vb = root.viewBox.baseVal;
  return { x: ((clientX - box.left) / box.width) * vb.width, y: ((clientY - box.top) / box.height) * vb.height };
}
