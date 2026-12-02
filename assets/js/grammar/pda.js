// pda.js — pushdown automata (Sipser p. 111). No DOM, so it can be tested with Node.
//
// A PDA is written as text, one transition per line:
//   inicio: q0
//   finales: q3
//   q0 ε ε → q1 $       from  reads  pops  →  to  pushes
//   q1 0 ε → q1 0       "ε" = reads / pops / pushes nothing
//   q1 1 0 → q2 ε
// pushes can be several symbols: "q a ε → q XY" leaves X on top.
// It accepts when the input is over and some branch is in a final state (acceptance by final state).
//
//   parsePda(text)            → { start, finals, states, rules, errors }
//   runPda(P, w)              → { accepted, path: [{ state, rest, stack }], explored }
//   pdaAsAutomaton(P)         → an automaton object only for drawing it with GraphCanvas

export const EPS = 'ε';
const isEps = (s) => s === EPS || /^(eps|e)$/i.test(s);

export function parsePda(text) {
  const P = { start: null, finals: new Set(), states: [], rules: [], errors: [] };
  const add = (q) => { if (!P.states.includes(q)) P.states.push(q); };
  String(text).split('\n').forEach((raw, n) => {
    const line = raw.replace(/\/\/.*$/, '').trim();
    if (!line) return;
    const kv = /^(inicio|start|finales|final|finals|accept|endzustände|endzustande)\s*:\s*(.*)$/i.exec(line);
    if (kv) {
      const words = kv[2].split(/[\s,]+/).filter(Boolean);
      if (/^(inicio|start)$/i.test(kv[1])) { P.start = words[0] || null; if (P.start) add(P.start); }
      else words.forEach((q) => { P.finals.add(q); add(q); });
      return;
    }
    const m = /^(\S+)\s+(\S+)\s+(\S+)\s*(?:→|->)\s*(\S+)\s+(\S+)$/.exec(line);
    if (!m) { P.errors.push({ line: n + 1 }); return; }
    const [, from, read, pop, to, push] = m;
    add(from); add(to);
    P.rules.push({ from, read: isEps(read) ? '' : read, pop: isEps(pop) ? '' : pop, to, push: isEps(push) ? '' : push });
  });
  if (!P.start && P.states.length) P.start = P.states[0];
  return P;
}

// Breadth-first search over configurations (state, position, stack).
// The stack is a string with the top at the START. Limits keep wrong PDAs from looping forever.
export function runPda(P, word, { maxStack = 40, maxConfigs = 20000 } = {}) {
  const w = [...word];
  const startCfg = { state: P.start, pos: 0, stack: '', prev: null, rule: null };
  const seen = new Set();
  const queue = [startCfg];
  let explored = 0, deepest = startCfg;
  while (queue.length && explored < maxConfigs) {
    const c = queue.shift();
    const key = `${c.state}|${c.pos}|${c.stack}`;
    if (seen.has(key)) continue;
    seen.add(key);
    explored++;
    if (c.pos > deepest.pos || (c.pos === deepest.pos && c.stack.length > deepest.stack.length)) deepest = c;
    if (c.pos === w.length && P.finals.has(c.state)) return { accepted: true, path: pathOf(c, w), explored };
    for (const r of P.rules) {
      if (r.from !== c.state) continue;
      if (r.read && w[c.pos] !== r.read) continue;
      if (r.pop && !c.stack.startsWith(r.pop)) continue;
      const stack = r.push + c.stack.slice(r.pop.length);
      if (stack.length > maxStack) continue;
      queue.push({ state: r.to, pos: c.pos + (r.read ? 1 : 0), stack, prev: c, rule: r });
    }
  }
  return { accepted: false, path: pathOf(deepest, w), explored };
}

function pathOf(c, w) {
  const out = [];
  for (let x = c; x; x = x.prev) out.unshift({ state: x.state, rest: w.slice(x.pos).join(''), read: w.slice(0, x.pos).join(''), stack: x.stack, rule: x.rule });
  return out;
}

export const pdaAccepts = (P, w) => runPda(P, w).accepted;

export const ruleLabel = (r) => `${r.read || EPS},${r.pop || EPS}→${r.push || EPS}`;

// For GraphCanvas: each transition becomes an arrow labelled "a,X→YZ"
export function pdaAsAutomaton(P) {
  const delta = new Map();
  for (const r of P.rules) {
    const k = `${r.from}\u0000${ruleLabel(r)}`;
    if (!delta.has(k)) delta.set(k, new Set());
    delta.get(k).add(r.to);
  }
  return { type: 'nfa', states: [...P.states], alphabet: [], start: P.start, finals: new Set(P.finals), delta, errors: [] };
}
