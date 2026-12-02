// regex.js — formal regular expressions, as in Sipser (p. 63). No JavaScript RegExp:
// RegExp uses programming notation (+, ?, backreferences…) and we want the formal one.
//
//   R ::= a | ε | ∅ | Σ | (R) | R ∪ R | RR | R*
//
//   parseRegex('0*10*', ['0', '1'])  → { ast } or { error: { pos, why } }
//   regexToNfa(ast, alphabet)        → an NFA for automata.js (Thompson's construction,
//                                      the same idea as lemma 1.55 of the book)
//   regexLength('(0 ∪ 1)*')          → 7 (characters without spaces, for Regex Golf)
//
// "|" is accepted as another way of writing ∪, "eps" as ε and "Σ" as "any symbol".
import { parseAutomaton } from '../automata/automata.js';

const UNION = new Set(['∪', '|']);

export function parseRegex(src, alphabet) {
  const text = String(src).replace(/eps/gi, 'ε');
  const chars = [...text];
  let i = 0;
  const skip = () => { while (i < chars.length && /\s/.test(chars[i])) i++; };
  const peek = () => { skip(); return chars[i]; };
  const fail = (why) => { throw Object.assign(new Error(why), { pos: i, why }); };

  function expr() {
    let node = term();
    while (UNION.has(peek())) { i++; node = { t: 'union', a: node, b: term() }; }
    return node;
  }
  function term() {
    let node = null;
    for (;;) {
      const c = peek();
      if (c === undefined || c === ')' || UNION.has(c)) break;
      const f = factor();
      node = node ? { t: 'cat', a: node, b: f } : f;
    }
    if (!node) fail('empty');
    return node;
  }
  function factor() {
    let node = atom();
    while (peek() === '*') { i++; node = { t: 'star', a: node }; }
    return node;
  }
  function atom() {
    const c = peek();
    if (c === '(') {
      i++;
      const node = expr();
      if (peek() !== ')') fail('close');
      i++;
      return node;
    }
    if (c === '*') fail('star');
    i++;
    if (c === 'ε') return { t: 'eps' };
    if (c === '∅') return { t: 'empty' };
    if (c === 'Σ') return { t: 'any' };
    if (alphabet.includes(c)) return { t: 'sym', v: c };
    i--;
    fail('symbol');
  }

  try {
    if (!text.trim()) fail('empty');
    const ast = expr();
    if (peek() !== undefined) fail(peek() === ')' ? 'open' : 'symbol');
    return { ast };
  } catch (e) {
    if (!e.why) throw e;
    return { error: { pos: e.pos, why: e.why, char: chars[e.pos] } };
  }
}

export const regexLength = (src) => [...String(src).replace(/eps/gi, 'ε').replace(/\s+/g, '')].length;

// Thompson's construction: every piece becomes a small NFA with one start and one end,
// and the pieces are glued with ε arrows.
export function regexToNfa(ast, alphabet) {
  let n = 0;
  const lines = [];
  const fresh = () => `q${n++}`;
  const arrow = (from, sym, to) => lines.push(`${from} ${sym} ${to}`);
  function build(node) {
    const s = fresh(), f = fresh();
    switch (node.t) {
      case 'sym': arrow(s, node.v, f); break;
      case 'any': alphabet.forEach((a) => arrow(s, a, f)); break;
      case 'eps': arrow(s, 'ε', f); break;
      case 'empty': break;                         // no arrow: nothing gets through
      case 'union': {
        const a = build(node.a), b = build(node.b);
        arrow(s, 'ε', a.s); arrow(s, 'ε', b.s); arrow(a.f, 'ε', f); arrow(b.f, 'ε', f);
        break;
      }
      case 'cat': {
        const a = build(node.a), b = build(node.b);
        arrow(s, 'ε', a.s); arrow(a.f, 'ε', b.s); arrow(b.f, 'ε', f);
        break;
      }
      case 'star': {
        const a = build(node.a);
        arrow(s, 'ε', f); arrow(s, 'ε', a.s); arrow(a.f, 'ε', a.s); arrow(a.f, 'ε', f);
        break;
      }
      default: break;
    }
    return { s, f };
  }
  const { s, f } = build(ast);
  // number the states in reading order (breadth-first from the start), so q0 is the start
  // and the table and the drawing go along the chain
  const next = new Map();
  for (const l of lines) { const [from, , to] = l.split(' '); (next.get(from) || next.set(from, []).get(from)).push(to); }
  const order = [s];
  for (let i = 0; i < order.length; i++) for (const t of next.get(order[i]) || []) if (!order.includes(t)) order.push(t);
  for (let k = 0; k < n; k++) if (!order.includes(`q${k}`)) order.push(`q${k}`);
  const name = new Map(order.map((q, i) => [q, `q${i}`]));
  const renamed = lines.map((l) => { const [from, sym, to] = l.split(' '); return `${name.get(from)} ${sym} ${name.get(to)}`; });
  const A = parseAutomaton([`tipo: nfa`, `alfabeto: ${alphabet.join(' ')}`, `estados: ${order.map((q) => name.get(q)).join(' ')}`,
    `inicio: ${name.get(s)}`, `finales: ${name.get(f)}`, ...renamed].join('\n'));
  return A;
}

// The expression as a tree (for the activity): [label, children[]]
export function regexTree(node) {
  switch (node.t) {
    case 'sym': return [node.v, []];
    case 'any': return ['Σ', []];
    case 'eps': return ['ε', []];
    case 'empty': return ['∅', []];
    case 'union': return ['∪', flatten(node, 'union').map(regexTree)];
    case 'cat': return ['∘', flatten(node, 'cat').map(regexTree)];
    case 'star': return ['*', [regexTree(node.a)]];
    default: return ['?', []];
  }
}
// a ∪ b ∪ c is drawn as one ∪ with three children instead of a chain of pairs
function flatten(node, type) {
  return node.t === type ? [...flatten(node.a, type), ...flatten(node.b, type)] : [node];
}
