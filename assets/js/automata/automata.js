// automata.js — the logic behind the automata games (DFA / NFA). No DOM here, so it can be
// tested with Node:  node --input-type=module -e "import('./assets/js/automata/automata.js')"
//
// An automaton is written as plain text (the same format inside the ``` blocks of a post):
//
//   tipo: dfa                 (or nfa)            type: / Typ: also work
//   alfabeto: 0 1                                  alphabet: / Alphabet:
//   inicio: r0                                     start: / Start:
//   finales: r0                                    final: / accept: / Endzustände:
//   r0 0 r0                   one line per arrow: from  symbol  to [to2 to3 …]
//   r0 1 r1
//   a ε b                     ε (or "eps") is an arrow that reads nothing (only NFA)
//   // comments start with //
//
// States can be any word without spaces. The order in which they first appear is the order
// used to draw them.

export const EPS = 'ε';
const KEYS = {
  type: ['tipo', 'type', 'typ'],
  alphabet: ['alfabeto', 'alphabet'],
  start: ['inicio', 'start'],
  finals: ['finales', 'final', 'finals', 'accept', 'aceptacion', 'aceptación', 'endzustande', 'endzustände'],
  states: ['estados', 'states', 'zustande', 'zustände']
};
const keyOf = (word) => Object.keys(KEYS).find((k) => KEYS[k].includes(word.toLowerCase()));
const edgeKey = (q, a) => `${q}\u0000${a}`;

export function parseAutomaton(src) {
  const A = { type: 'dfa', states: [], alphabet: [], start: null, finals: new Set(), delta: new Map(), errors: [] };
  const addState = (q) => { if (!A.states.includes(q)) A.states.push(q); };
  String(src).split('\n').forEach((raw, n) => {
    const line = raw.replace(/\/\/.*$/, '').trim();
    if (!line) return;
    const kv = /^([^\s:]+)\s*:\s*(.*)$/.exec(line);
    if (kv && keyOf(kv[1])) {
      const words = kv[2].split(/[\s,]+/).filter(Boolean);
      const k = keyOf(kv[1]);
      if (k === 'type') A.type = /^n/i.test(words[0] || '') ? 'nfa' : 'dfa';
      else if (k === 'alphabet') A.alphabet = words.filter((w) => !isEps(w));
      else if (k === 'start') { A.start = words[0] || null; if (A.start) addState(A.start); }
      else if (k === 'finals') words.forEach((q) => A.finals.add(q));
      else if (k === 'states') words.forEach(addState);
      return;
    }
    const parts = line.split(/\s+/);
    if (parts.length < 3) { A.errors.push({ line: n + 1, text: raw.trim(), why: 'short' }); return; }
    const [from, sym, ...to] = parts;
    const a = isEps(sym) ? EPS : sym;
    addState(from);
    to.forEach(addState);
    if (a !== EPS && !A.alphabet.includes(a)) A.alphabet.push(a);
    const k = edgeKey(from, a);
    if (!A.delta.has(k)) A.delta.set(k, new Set());
    to.forEach((q) => A.delta.get(k).add(q));
  });
  A.finals.forEach(addState);   // added last so they don't change the drawing order
  if (!A.start && A.states.length) A.start = A.states[0];
  return A;
}

const isEps = (w) => w === EPS || /^(eps|epsilon)$/i.test(w);

// Back to text (used by the editors, so the diagram and the text stay in sync)
export function toText(A, words = WORDS_ES) {
  const out = [`${words.type}: ${A.type}`, `${words.alphabet}: ${A.alphabet.join(' ')}`, `${words.start}: ${A.start || ''}`,
    `${words.finals}: ${[...A.finals].join(' ')}`];
  for (const [k, set] of A.delta) {
    const [q, a] = k.split('\u0000');
    if (set.size) out.push(`${q} ${a} ${[...set].join(' ')}`);
  }
  return out.join('\n');
}
export const WORDS_ES = { type: 'tipo', alphabet: 'alfabeto', start: 'inicio', finals: 'finales' };

// Where can you go from q reading a? (a Set, maybe empty)
export const targets = (A, q, a) => A.delta.get(edgeKey(q, a)) || new Set();

// Every arrow, grouped by (from, to) so the diagram draws one arrow with "0,1" on it
export function arrows(A) {
  const map = new Map();
  for (const [k, set] of A.delta) {
    const [from, a] = k.split('\u0000');
    for (const to of set) {
      const id = `${from}\u0000${to}`;
      if (!map.has(id)) map.set(id, { from, to, symbols: [] });
      map.get(id).symbols.push(a);
    }
  }
  return [...map.values()];
}

// ε-closure: the set plus everything you reach following only ε arrows (depth-first search)
export function closure(A, set) {
  const out = new Set(set);
  const stack = [...set];
  while (stack.length) {
    const q = stack.pop();
    for (const p of targets(A, q, EPS)) if (!out.has(p)) { out.add(p); stack.push(p); }
  }
  return out;
}

// One step: from a set of active states, read a, then take the ε-closure
export function step(A, set, a) {
  const next = new Set();
  for (const q of set) for (const p of targets(A, q, a)) next.add(p);
  return closure(A, next);
}

export const startSet = (A) => (A.start ? closure(A, [A.start]) : new Set());
export const isAccepting = (A, set) => [...set].some((q) => A.finals.has(q));

// Every frame of a run, for the step player:
//   { i, symbol, active: Set, used: [{from, to, symbol}], read: 'ab', rest: 'ba' }
export function trace(A, word) {
  const syms = splitWord(A, word);
  let active = startSet(A);
  const frames = [{ i: 0, symbol: null, active, used: [], read: [], rest: syms }];
  syms.forEach((a, i) => {
    const used = [];
    const moved = new Set();
    for (const q of active) for (const p of targets(A, q, a)) { used.push({ from: q, to: p, symbol: a }); moved.add(p); }
    const next = closure(A, moved);
    for (const p of next) if (!moved.has(p)) used.push({ from: null, to: p, symbol: EPS });
    active = next;
    frames.push({ i: i + 1, symbol: a, active, used, read: syms.slice(0, i + 1), rest: syms.slice(i + 1) });
  });
  return frames;
}

export const accepts = (A, word) => {
  let set = startSet(A);
  for (const a of splitWord(A, word)) set = step(A, set, a);
  return isAccepting(A, set);
};

// Symbols are usually one character, but "a1" style alphabets are allowed if separated by spaces
export function splitWord(A, word) {
  const w = String(word).trim();
  if (!w || w === EPS) return [];
  if (/\s/.test(w)) return w.split(/\s+/);
  return [...w];
}

// Shortest accepted word (breadth-first search over sets of states). null if there is none.
export function shortestAccepted(A, limit = 5000) {
  const start = startSet(A);
  const seen = new Set([keyOfSet(start)]);
  const queue = [[start, []]];
  while (queue.length && seen.size < limit) {
    const [set, word] = queue.shift();
    if (isAccepting(A, set)) return word.join('');
    for (const a of A.alphabet) {
      const next = step(A, set, a);
      const k = keyOfSet(next);
      if (!seen.has(k)) { seen.add(k); queue.push([next, [...word, a]]); }
    }
  }
  return null;
}

// Problems that make it "not a DFA": a missing arrow, two arrows for the same symbol, ε arrows
export function dfaProblems(A) {
  const out = [];
  for (const q of A.states) {
    for (const a of A.alphabet) {
      const n = targets(A, q, a).size;
      if (n === 0) out.push({ kind: 'missing', state: q, symbol: a });
      if (n > 1) out.push({ kind: 'many', state: q, symbol: a });
    }
    if (targets(A, q, EPS).size) out.push({ kind: 'eps', state: q, symbol: EPS });
  }
  return out;
}

// All words over the alphabet in shortlex order (by length, then alphabetical), up to maxLen
export function* shortlex(alphabet, maxLen) {
  const abc = [...alphabet].sort();
  let level = [''];
  yield '';
  for (let len = 1; len <= maxLen; len++) {
    const next = [];
    for (const w of level) for (const a of abc) { next.push(w + a); yield w + a; }
    level = next;
  }
}

// First word (shortlex) where the automaton and the rule disagree, or null if they agree up to maxLen
export function counterexample(A, rule, maxLen = 8, alphabet = A.alphabet) {
  for (const w of shortlex(alphabet, maxLen)) if (accepts(A, w) !== Boolean(rule(w))) return { word: w, expected: Boolean(rule(w)) };
  return null;
}

// ---------- Subset construction (NFA → DFA) ----------
// A set of NFA states is stored as a bitmask (one bit per state), so comparing sets is
// comparing numbers. Only reachable sets are generated, using a queue.
export const keyOfSet = (set) => [...set].sort().join(',');
export const showSet = (set, order) => `{${[...set].sort((a, b) => (order ? order.indexOf(a) - order.indexOf(b) : a < b ? -1 : 1)).join(', ')}}`;

export function subsetConstruction(A, limit = 4096) {
  const bit = new Map(A.states.map((q, i) => [q, 1n << BigInt(i)]));
  const toMask = (set) => [...set].reduce((m, q) => m | bit.get(q), 0n);
  const fromMask = (m) => new Set(A.states.filter((q) => m & bit.get(q)));
  const start = toMask(startSet(A));
  const found = [start];
  const index = new Map([[start, 0]]);
  const queue = [start];
  const rows = [];   // { from: mask, symbol, to: mask, isNew }
  while (queue.length && found.length <= limit) {
    const m = queue.shift();
    for (const a of A.alphabet) {
      const to = toMask(step(A, fromMask(m), a));
      const isNew = !index.has(to);
      if (isNew) { index.set(to, found.length); found.push(to); queue.push(to); }
      rows.push({ from: m, symbol: a, to, isNew });
    }
  }
  return {
    states: found.map(fromMask),
    start: fromMask(start),
    rows: rows.map((r) => ({ from: fromMask(r.from), symbol: r.symbol, to: fromMask(r.to), isNew: r.isNew })),
    count: found.length,
    finals: found.map(fromMask).filter((s) => isAccepting(A, s))
  };
}

// Turns the result of subsetConstruction into a normal DFA (states named by their sets)
export function subsetDfa(A, sc = subsetConstruction(A)) {
  const name = (s) => showSet(s, A.states);
  const D = { type: 'dfa', states: sc.states.map(name), alphabet: [...A.alphabet], start: name(sc.start),
    finals: new Set(sc.finals.map(name)), delta: new Map(), errors: [] };
  for (const r of sc.rows) D.delta.set(edgeKey(name(r.from), r.symbol), new Set([name(r.to)]));
  return D;
}

// ---------- Ready-made automata used by the games ----------
// "The n-th symbol from the end is 1": an NFA with n + 1 states whose DFA needs 2ⁿ.
export function nthFromEnd(n) {
  const lines = ['tipo: nfa', 'alfabeto: 0 1', 'inicio: q0', `finales: q${n}`, 'q0 0 q0', 'q0 1 q0 q1'];
  for (let i = 1; i < n; i++) lines.push(`q${i} 0 q${i + 1}`, `q${i} 1 q${i + 1}`);
  return parseAutomaton(lines.join('\n'));
}
