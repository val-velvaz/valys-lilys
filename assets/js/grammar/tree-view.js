// tree-view.js — TreeView: draws a derivation tree as SVG, and lets it grow click by click.
//
//   const view = createTreeView({ label: 'árbol' });
//   box.append(view.el);
//   view.draw(tree, { next: node, diff: node });   // next = the bud to expand now, diff = marked in pink
//
// A tree is { sym, children } (grammar.js). Variables are rounded boxes ("buds" while they
// have no children yet, drawn dashed), terminals are circles ("leaves"), ε is a grey leaf.
// Layout: the leaves are spread from left to right in reading order, and each parent sits
// above the middle of its children, so the leaves read the string from left to right.
import { isVar, EPS } from './grammar.js';

const NS = 'http://www.w3.org/2000/svg';
const GAP_X = 46, GAP_Y = 62, PAD = 30;

const svg = (tag, attrs = {}, ...children) => {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) node.setAttribute(k, v);
  for (const c of children) node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return node;
};

export function createTreeView({ label = '' } = {}) {
  const root = svg('svg', { class: 'tree-view', role: 'img', 'aria-label': label || null });
  const wrap = document.createElement('div');
  wrap.className = 'graph-canvas-wrap tree-view-wrap';
  wrap.append(root);

  function draw(tree, { next = null, diff = null } = {}) {
    root.replaceChildren();
    if (!tree) return;
    // 1. x of every leaf in order, x of parents = middle of their children
    let leaf = 0, depth = 0;
    const place = new Map();
    (function walk(node, d) {
      depth = Math.max(depth, d);
      if (!node.children.length) place.set(node, { x: PAD + leaf++ * GAP_X, y: PAD + d * GAP_Y });
      else {
        node.children.forEach((c) => walk(c, d + 1));
        const xs = node.children.map((c) => place.get(c).x);
        place.set(node, { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: PAD + d * GAP_Y });
      }
    }(tree, 0));
    const W = Math.max(320, PAD * 2 + (leaf - 1) * GAP_X), H = PAD * 2 + depth * GAP_Y;
    root.setAttribute('viewBox', `0 0 ${W} ${H}`);
    root.style.minWidth = `${Math.min(W, 900)}px`;
    // 2. lines first, nodes on top
    const lines = svg('g', { class: 'tv-lines' }), nodes = svg('g', { class: 'tv-nodes' });
    for (const [node, p] of place) {
      for (const c of node.children) {
        const q = place.get(c);
        lines.append(svg('line', { x1: p.x, y1: p.y + 14, x2: q.x, y2: q.y - 14, class: 'tv-line' }));
      }
      const bud = isVar(node.sym) && !node.children.length;
      const cls = ['tv-node', isVar(node.sym) ? 'is-var' : node.sym === EPS ? 'is-eps' : 'is-term', bud ? 'is-bud' : '', node === next ? 'is-next' : '', node === diff ? 'is-diff' : ''].filter(Boolean).join(' ');
      const shape = isVar(node.sym)
        ? svg('rect', { x: -16, y: -14, width: 32, height: 28, rx: 9 })
        : svg('circle', { r: 14 });
      nodes.append(svg('g', { class: cls, transform: `translate(${p.x} ${p.y})` }, shape,
        svg('text', { 'text-anchor': 'middle', y: 5 }, node.sym)));
    }
    root.append(lines, nodes);
    if (label) root.prepend(svg('title', {}, label));
  }
  return { el: wrap, draw };
}

// A bud (variable without children) in reading order: the next one to expand in a leftmost derivation
export function leftmostBud(tree) {
  if (!tree) return null;
  if (isVar(tree.sym) && !tree.children.length) return tree;
  for (const c of tree.children) { const b = leftmostBud(c); if (b) return b; }
  return null;
}

// The sentential form of a growing tree: leaves and buds from left to right
export const formOf = (t) => (t.children.length ? t.children.map(formOf).join('') : t.sym === EPS ? '' : t.sym);

// First node (in reading order) where the two trees chose a different rule
export function firstDiff(a, b) {
  if (!a || !b) return { a, b };
  const rule = (t) => t.children.map((c) => c.sym).join(' ');
  if (a.sym !== b.sym || rule(a) !== rule(b)) return { a, b };
  for (let i = 0; i < a.children.length; i++) {
    const d = firstDiff(a.children[i], b.children[i]);
    if (d) return d;
  }
  return null;
}
