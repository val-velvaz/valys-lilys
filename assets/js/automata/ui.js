// ui.js — small pieces shared by the automata games:
//   tape(T)              the input as a tape that is consumed symbol by symbol
//   transitionTable(A)   the table version of the diagram (also the text alternative to the SVG)
//   statePicker(states)  buttons to mark a set of states (Clone Maze, State Explosion)
//   automatonEditor()    textarea + live diagram + table, kept in sync
//   explorer(A)          diagram + tape + table + step player for one input string
import { el } from '../data.js';
import { parseAutomaton, targets, EPS, trace, isAccepting, showSet, dfaProblems } from './automata.js';
import { createGraphCanvas } from './graph-canvas.js';
import { createStepPlayer } from './step-player.js';

// ---------- Tape ----------
export function tape(T) {
  const root = el('div', { class: 'tape', role: 'img' });
  return {
    el: root,
    show(read, rest) {
      const cells = [
        ...read.map((s, n) => el('span', { class: `tape__cell is-read${n === read.length - 1 ? ' is-now' : ''}` }, s)),
        ...rest.map((s) => el('span', { class: 'tape__cell' }, s))
      ];
      if (!cells.length) cells.push(el('span', { class: 'tape__cell is-empty' }, 'ε'));
      root.replaceChildren(...cells);
      root.setAttribute('aria-label', `${T.input}: ${[...read, ...rest].join('') || 'ε'}`);
    }
  };
}

// ---------- Transition table ----------
// Collapsible table, open by default (used where building the table is NOT the exercise)
export const tableBox = (A, T) => el('details', { class: 'automata-details', open: true }, el('summary', {}, T.table), transitionTable(A, T).el);

export function transitionTable(A, T) {
  const wrap = el('div', { class: 'table-wrap automata-table' });
  let rows = new Map();
  function draw(B) {
    const cols = [...B.alphabet, ...(B.states.some((q) => targets(B, q, EPS).size) ? [EPS] : [])];
    rows = new Map();
    const body = B.states.map((q) => {
      const tr = el('tr', {},
        el('th', { scope: 'row' }, `${q === B.start ? '→ ' : ''}${B.finals.has(q) ? '★ ' : ''}${q}`),
        cols.map((a) => {
          const to = [...targets(B, q, a)];
          return el('td', {}, B.type === 'nfa' ? (to.length ? `{${to.join(', ')}}` : '∅') : to.join(', ') || '—');
        }));
      rows.set(q, tr);
      return tr;
    });
    wrap.replaceChildren(el('table', {},
      el('caption', { class: 'visually-hidden' }, T.table),
      el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, T.state), cols.map((a) => el('th', { scope: 'col' }, a)))),
      el('tbody', {}, body)));
  }
  draw(A);
  return {
    el: wrap,
    setAutomaton: draw,
    highlight(active) { for (const [q, tr] of rows) tr.classList.toggle('is-active', active.has(q)); }
  };
}

// ---------- Pick a set of states ----------
export function statePicker(states, T, onChange) {
  const chosen = new Set();
  const root = el('div', { class: 'picker', role: 'group', 'aria-label': T.pick });
  const buttons = states.map((q) => el('button', {
    type: 'button', class: 'picker__state', 'aria-pressed': 'false',
    onclick: (e) => {
      if (chosen.has(q)) chosen.delete(q); else chosen.add(q);
      e.currentTarget.setAttribute('aria-pressed', String(chosen.has(q)));
      if (onChange) onChange(chosen);
    }
  }, q));
  root.append(...buttons);
  return {
    el: root,
    get value() { return new Set(chosen); },
    clear() { chosen.clear(); buttons.forEach((b) => b.setAttribute('aria-pressed', 'false')); },
    mark(results) { buttons.forEach((b, n) => b.classList.toggle('is-wrong', results.has(states[n]))); }
  };
}

// ---------- Editor: text ⇄ diagram ⇄ table ----------
// onChange(A, problems) is called every time the text changes.
export function automatonEditor(text, T, { onChange, rows = 9 } = {}) {
  let A = parseAutomaton(text);
  const area = el('textarea', { class: 'automata-editor', rows: String(rows), spellcheck: 'false', autocomplete: 'off', 'aria-describedby': null });
  area.value = text;
  const help = el('p', { class: 'automata-help' }, T.editorHelp);
  const canvas = createGraphCanvas(A, { label: T.diagram, height: 320 });
  const table = transitionTable(A, T);
  const problemsBox = el('ul', { class: 'automata-problems', 'aria-live': 'polite' });
  const root = el('div', { class: 'automata-edit' },
    el('label', { class: 'automata-edit__label' }, T.editor, area), help,
    el('div', { class: 'automata-edit__view' }, canvas.el, table.el), problemsBox);

  const update = () => {
    A = parseAutomaton(area.value);
    canvas.setAutomaton(A);
    table.setAutomaton(A);
    const problems = listProblems(A, T);
    problemsBox.replaceChildren(...problems.map((p) => el('li', {}, p)));
    if (onChange) onChange(A, problems);
  };
  area.addEventListener('input', update);
  update();
  return { el: root, get automaton() { return A; }, get problems() { return listProblems(A, T); }, canvas };
}

export function listProblems(A, T) {
  const out = A.errors.map((e) => T.problems.short(e.line));
  if (A.type === 'dfa') {
    for (const p of dfaProblems(A)) out.push(p.kind === 'eps' ? T.problems.eps(p.state) : T.problems[p.kind](p.state, p.symbol));
  }
  return out;
}

// ---------- Explorer: walk one string through the automaton ----------
export function explorer(A, T, { word = '', input = true, editable = false, onRun } = {}) {
  let auto = A;
  const canvas = createGraphCanvas(auto, { label: T.diagram });
  const table = transitionTable(auto, T);
  const strip = tape(T);
  const verdict = el('p', { class: 'automata-verdict' });
  let current = trace(auto, word);     // the frames being played
  const player = createStepPlayer({
    T,
    frames: current,
    render(f, i) {
      canvas.highlight({ active: f.active, used: f.used });
      table.highlight(f.active);
      strip.show(f.read, f.rest);
      const end = i === current.length - 1;
      verdict.textContent = end ? (isAccepting(auto, f.active) ? T.accept : T.reject) : '';
      verdict.className = `automata-verdict${end ? (isAccepting(auto, f.active) ? ' is-yes' : ' is-no') : ''}`;
    },
    describe: (f, i) => describeFrame(auto, f, i, T)
  });

  const field = el('input', { class: 'input automata-input', value: word, 'aria-label': T.input, autocomplete: 'off', spellcheck: 'false' });
  const runBtn = el('button', { type: 'button', class: 'btn btn--primary', onclick: () => run() }, T.run);
  field.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); });
  const run = () => { current = trace(auto, field.value); player.setFrames(current); player.play(); if (onRun) onRun(field.value.trim()); };

  const root = el('div', { class: 'explorer' },
    canvas.el,
    input ? el('div', { class: 'game__row' }, field, runBtn) : null,
    strip.el, verdict, player.el,
    // the table is open: it says the same as the diagram, in another way
    el('details', { class: 'automata-details', open: true }, el('summary', {}, T.table), table.el));

  if (editable) {
    const ed = el('textarea', { class: 'automata-editor', rows: '8', spellcheck: 'false' });
    ed.value = editable;
    ed.addEventListener('input', () => {
      const B = parseAutomaton(ed.value);
      if (!B.states.length) return;
      auto = B;
      canvas.setAutomaton(B);
      table.setAutomaton(B);
      current = trace(auto, field.value);
      player.setFrames(current);
    });
    root.append(el('details', { class: 'automata-details' }, el('summary', {}, `✎ ${T.editor}`), el('p', { class: 'automata-help' }, T.editorHelp), ed));
  }
  return { el: root, run, field, get automaton() { return auto; }, player };
}

export function describeFrame(A, f, i, T) {
  const set = f.active.size ? showSet(f.active, A.states) : T.none;
  if (i === 0) return `${T.start} ${set}`;
  return `${T.read} ${f.symbol} → ${set}`;
}
