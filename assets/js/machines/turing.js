// turing.js — Turing machines (post 14, Sipser p. 165). No DOM.
//
// Written as text, one rule per line:
//   inicio: q0
//   aceptar: qa          (optional)   rechazar: qr   (optional)
//   q0 0 → q0 1 R        state  reads  →  new state  writes  moves (R / L)
//   q0 _ → q1 _ L        "_" is the blank
// The head starts on the first symbol. The machine stops when no rule fits, or in aceptar/rechazar.
//
//   parseTuring(text)               → { start, accept, reject, states, rules: Map("q|a" → rule), errors }
//   runTuring(M, input, maxSteps)   → { result: 'accept'|'reject'|'halt'|'loop', steps, frames, tape }
//   tapeText(tape)                  → the tape without the blanks at the ends

export const BLANK = '_';

export function parseTuring(text) {
  const M = { start: null, accept: null, reject: null, states: [], rules: new Map(), errors: [] };
  const add = (q) => { if (q && !M.states.includes(q)) M.states.push(q); };
  String(text).split('\n').forEach((raw, n) => {
    const line = raw.replace(/\/\/.*$/, '').trim();
    if (!line) return;
    const kv = /^(inicio|start|aceptar|accept|akzeptieren|rechazar|reject|verwerfen)\s*:\s*(\S*)/i.exec(line);
    if (kv) {
      const q = kv[2] || null;
      if (/^(inicio|start)$/i.test(kv[1])) M.start = q;
      else if (/^(aceptar|accept|akzeptieren)$/i.test(kv[1])) M.accept = q;
      else M.reject = q;
      add(q);
      return;
    }
    const m = /^(\S+)\s+(\S)\s*(?:→|->)\s*(\S+)\s+(\S)\s+([RLrlDIdi])$/.exec(line);
    if (!m) { M.errors.push({ line: n + 1 }); return; }
    const [, from, read, to, write, move] = m;
    add(from); add(to);
    const key = `${from}|${read}`;
    if (M.rules.has(key)) M.errors.push({ line: n + 1, why: 'twice' });
    // R / L, or D (derecha) / I (izquierda) in Spanish
    M.rules.set(key, { from, read, to, write, move: /[RrDd]/.test(move) ? 1 : -1 });
  });
  if (!M.start && M.states.length) M.start = M.states[0];
  return M;
}

export function runTuring(M, input, maxSteps = 2000, keepFrames = 400) {
  const tape = new Map([...String(input)].map((c, i) => [i, c]));
  let state = M.start, head = 0, steps = 0;
  const frames = [];
  const snap = (rule) => { if (frames.length < keepFrames) frames.push({ state, head, tape: new Map(tape), rule }); };
  snap(null);
  for (;;) {
    if (state === M.accept) return { result: 'accept', steps, frames, tape };
    if (state === M.reject) return { result: 'reject', steps, frames, tape };
    const rule = M.rules.get(`${state}|${tape.get(head) ?? BLANK}`);
    if (!rule) return { result: M.accept || M.reject ? 'reject' : 'halt', steps, frames, tape };
    if (steps >= maxSteps) return { result: 'loop', steps, frames, tape };
    tape.set(head, rule.write);
    state = rule.to;
    head += rule.move;
    steps++;
    snap(rule);
  }
}

export function tapeText(tape) {
  const keys = [...tape.keys()].filter((k) => tape.get(k) !== BLANK);
  if (!keys.length) return '';
  const lo = Math.min(...keys), hi = Math.max(...keys);
  let out = '';
  for (let i = lo; i <= hi; i++) out += tape.get(i) ?? BLANK;
  return out;
}

export const turingRuleLabel = (r) => `${r.read}→${r.write},${r.move > 0 ? 'R' : 'L'}`;

// For GraphCanvas: each rule becomes an arrow labelled "0→1,R"
export function turingAsAutomaton(M) {
  const delta = new Map();
  for (const r of M.rules.values()) {
    const k = `${r.from}\u0000${turingRuleLabel(r)}`;
    if (!delta.has(k)) delta.set(k, new Set());
    delta.get(k).add(r.to);
  }
  return { type: 'nfa', states: [...M.states], alphabet: [], start: M.start, finals: new Set([M.accept].filter(Boolean)), delta, errors: [] };
}
