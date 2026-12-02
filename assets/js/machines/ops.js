// ops.js — operations between automata (post 6, Sipser p. 44). No DOM.
//
//   product(A, B, 'and' | 'or')  → the product DFA: each state is a pair "p·q" (p from A, q from B)
//   swapFinals(N)                → the same automaton with final and non-final states swapped
//                                  (right for a DFA, WRONG in general for an NFA: exercise 1.14b)
//   rename(A, prefix)            → the same automaton with every state renamed (a0, a1… / b0, b1…)
import { parseAutomaton, targets, toText } from '../automata/automata.js';

export const pairName = (p, q) => `${p}·${q}`;

export function product(A, B, mode = 'and') {
  const lines = ['tipo: dfa', `alfabeto: ${A.alphabet.join(' ')}`, `inicio: ${pairName(A.start, B.start)}`];
  const finals = [];
  const states = [];
  for (const p of A.states) for (const q of B.states) {
    states.push(pairName(p, q));
    const fa = A.finals.has(p), fb = B.finals.has(q);
    if (mode === 'and' ? fa && fb : fa || fb) finals.push(pairName(p, q));
    // δ((p, q), a) = (δ₁(p, a), δ₂(q, a))
    for (const a of A.alphabet) lines.push(`${pairName(p, q)} ${a} ${pairName([...targets(A, p, a)][0], [...targets(B, q, a)][0])}`);
  }
  lines.splice(3, 0, `estados: ${states.join(' ')}`, `finales: ${finals.join(' ')}`);
  return parseAutomaton(lines.join('\n'));
}

export function swapFinals(N) {
  const text = toText(N).replace(/^finales:.*$/m, `finales: ${N.states.filter((q) => !N.finals.has(q)).join(' ')}`);
  return parseAutomaton(text);
}

export function rename(A, prefix) {
  const name = new Map(A.states.map((q, i) => [q, `${prefix}${i}`]));
  const lines = [`tipo: ${A.type}`, `alfabeto: ${A.alphabet.join(' ')}`, `inicio: ${name.get(A.start)}`, `finales: ${[...A.finals].map((q) => name.get(q)).join(' ')}`];
  for (const [k, set] of A.delta) {
    const [q, a] = k.split('\u0000');
    for (const t of set) lines.push(`${name.get(q)} ${a} ${name.get(t)}`);
  }
  return { A: parseAutomaton(lines.join('\n')), text: lines.join('\n'), name };
}
