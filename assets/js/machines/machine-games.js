// machine-games.js — batch 4 of the Sipser games (posts 6, 10 and 14): games that combine components.
//
//   ```operaciones     activity of post 6: A ∪ B, A ∘ B and A* of two small languages
//     A: a b
//     B: c
//   ```producto        activity of post 6: the product of two DFAs (∩ or ∪); the two DFAs separated by ---
//   ```machine-fusion  Machine Fusion (post 6)  — empty block
//   ```bombeo          activity of post 10: split s = xyz and pump y
//   ```pump-duel       Pump Duel (post 10)      — empty block
//   ```turing          activity of post 14: a Turing machine step by step (cadena: 1011 + the rules)
//   ```tape-robot      Tape Robot (post 14)     — empty block
import { el } from '../data.js';
import { parseAutomaton, accepts, shortlex, dfaProblems } from '../automata/automata.js';
import { createGraphCanvas } from '../automata/graph-canvas.js';
import { createStepPlayer } from '../automata/step-player.js';
import { createChallenge } from '../automata/challenge-runner.js';
import { texts, pick } from '../automata/texts.js';
import { automatonEditor, tableBox } from '../automata/ui.js';
import { product, swapFinals, rename, pairName } from './ops.js';
import { adversarySplit, pump, LANGUAGES } from './pumping.js';
import { parseTuring, runTuring, tapeText, turingAsAutomaton, BLANK } from './turing.js';

export const MACHINE_LEVEL_COUNT = { 'machine-fusion': 3, 'pump-duel': 3, 'tape-robot': 3 };

const box = (title, ...children) => el('div', { class: 'game no-hl' }, el('p', { class: 'game__title' }, title), ...children);
const fill = (text, vars) => Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), text);
const show = (w) => (w === '' ? 'ε' : w);
const option = (src, names) => new RegExp(`^(${names})\\s*:\\s*(.*)$`, 'im').exec(src)?.[2]?.trim();
const withoutOptions = (src, names) => src.split('\n').filter((l) => !new RegExp(`^\\s*(${names})\\s*:`, 'i').test(l)).join('\n');
const sameLanguage = (A, rule, maxLen = 8, alphabet = ['0', '1']) => [...shortlex(alphabet, maxLen)].find((w) => accepts(A, w) !== Boolean(rule(w)));

// The two machines of Machine Fusion
const ENDS_1 = 'tipo: dfa\nalfabeto: 0 1\ninicio: p0\nfinales: p1\np0 0 p0\np0 1 p1\np1 0 p0\np1 1 p1';
const ODD_0 = 'tipo: dfa\nalfabeto: 0 1\ninicio: q0\nfinales: q1\nq0 0 q1\nq0 1 q0\nq1 0 q0\nq1 1 q1';
const HAS_11 = 'tipo: nfa\nalfabeto: 0 1\ninicio: s\nfinales: f\ns 0 s\ns 1 s a\na 1 f\nf 0 f\nf 1 f';

export const MACHINE_GAMES = {
  // ---------- Post 6: operations on two small languages ----------
  operaciones(src, key, lang) {
    const W = words(lang);
    const read = (txt) => txt.split(/\s+/).filter(Boolean).map((w) => (w === 'ε' ? '' : w));
    const a = el('input', { class: 'input', value: option(src, 'A') || 'a b', 'aria-label': 'A', autocomplete: 'off', spellcheck: 'false' });
    const b = el('input', { class: 'input', value: option(src, 'B') || 'c', 'aria-label': 'B', autocomplete: 'off', spellcheck: 'false' });
    const out = el('div', { class: 'ops-results' });
    const chips = (list) => el('ul', { class: 'regex-tests' }, list.length ? list.map((w) => el('li', { class: 'regex-test is-in' }, show(w))) : [el('li', { class: 'regex-test' }, '∅')]);
    const sortShortlex = (set) => [...set].sort((x, y) => x.length - y.length || (x < y ? -1 : 1));
    const draw = () => {
      const A = [...new Set(read(a.value))], B = [...new Set(read(b.value))];
      const union = new Set([...A, ...B]);
      const concat = new Set(A.flatMap((x) => B.map((y) => x + y)));
      // A* up to length 4: ε, then keep gluing words of A
      const star = new Set(['']);
      let frontier = [''];
      for (let round = 0; round < 6 && frontier.length; round++) {
        const next = [];
        for (const w of frontier) for (const x of A) { const v = w + x; if (v.length <= 4 && !star.has(v)) { star.add(v); next.push(v); } }
        frontier = next;
      }
      out.replaceChildren(
        el('p', { class: 'regex-col-title' }, 'A ∪ B'), chips(sortShortlex(union)),
        el('p', { class: 'regex-col-title' }, 'A ∘ B'), chips(sortShortlex(concat)),
        el('p', { class: 'regex-col-title' }, fill(W.starUpTo, { n: 4 })), chips(sortShortlex(star)));
    };
    [a, b].forEach((x) => x.addEventListener('input', draw));
    draw();
    return box(W.opsTitle, el('p', { class: 'automata-help' }, W.opsHelp),
      el('div', { class: 'regex-columns' }, el('label', { class: 'automata-edit__label' }, 'A', a), el('label', { class: 'automata-edit__label' }, 'B', b)), out);
  },

  // ---------- Post 6: the product construction ----------
  producto(src, key, lang) {
    const W = words(lang), T = texts(lang);
    const [one, two] = src.split(/^\s*---\s*$/m);
    const A = parseAutomaton(one || ENDS_1), B = parseAutomaton(two || ODD_0);
    const mode = el('select', { class: 'player__speed', 'aria-label': W.operation },
      el('option', { value: 'and' }, `∩ ${W.intersection}`), el('option', { value: 'or' }, `∪ ${W.union}`));
    const view = el('div', {});
    const draw = () => {
      const P = product(A, B, mode.value);
      view.replaceChildren(createGraphCanvas(P, { label: W.productLabel }).el, tableBox(P, T),
        el('p', { class: 'automata-help' }, fill(W.productCount, { a: A.states.length, b: B.states.length, n: P.states.length })));
    };
    mode.addEventListener('change', draw);
    draw();
    return box(W.productTitle,
      el('div', { class: 'twin-trees' },
        el('figure', { class: 'twin' }, createGraphCanvas(A, { label: 'A' }).el, el('figcaption', {}, 'A')),
        el('figure', { class: 'twin' }, createGraphCanvas(B, { label: 'B' }).el, el('figcaption', {}, 'B'))),
      el('div', { class: 'game__row' }, el('span', {}, W.operation), mode), view);
  },

  // ---------- Post 6: Machine Fusion ----------
  'machine-fusion'(src, key, lang) {
    const T = texts(lang), W = words(lang);
    const A = parseAutomaton(ENDS_1), B = parseAutomaton(ODD_0);
    const machines = () => el('div', { class: 'twin-trees' },
      el('figure', { class: 'twin' }, createGraphCanvas(A, { label: 'A' }).el, el('figcaption', {}, `A: ${W.endsIn1}`)),
      el('figure', { class: 'twin' }, createGraphCanvas(B, { label: 'B' }).el, el('figcaption', {}, `B: ${W.odd0}`)));
    const union = (area, api) => {
      const ra = rename(A, 'a'), rb = rename(B, 'b');
      const start = ['tipo: nfa', 'alfabeto: 0 1', 'inicio: s', 'finales: ', ...ra.text.split('\n').slice(4), ...rb.text.split('\n').slice(4)].join('\n');
      const ed = automatonEditor(start, T, { rows: 14 });
      area.append(machines(), ed.el, el('div', { class: 'game__row' }, el('button', { type: 'button', class: 'btn btn--primary', onclick: () => {
        const bad = sameLanguage(ed.automaton, (w) => accepts(A, w) || accepts(B, w));
        if (bad !== undefined) return api.say(fill(accepts(ed.automaton, bad) ? W.extra : W.missing, { w: show(bad) }));
        api.win(W.unionWin);
      } }, T.check)));
    };
    const intersection = (area, api) => {
      // product table: each pair is a row; choose where it goes with 0 and with 1, and whether it's final
      const pairs = A.states.flatMap((p) => B.states.map((q) => pairName(p, q)));
      const choose = new Map(), finals = new Map();
      const rows = pairs.map((pq) => el('tr', {},
        el('th', { scope: 'row' }, `${pq === pairName(A.start, B.start) ? '→ ' : ''}${pq}`),
        ...['0', '1'].map((a) => {
          const sel = el('select', { class: 'player__speed', 'aria-label': `${pq} ${a}` }, el('option', { value: '' }, '?'), pairs.map((x) => el('option', { value: x }, x)));
          choose.set(`${pq}|${a}`, sel);
          return el('td', {}, sel);
        }),
        el('td', {}, (() => { const c = el('input', { type: 'checkbox', 'aria-label': `${pq} ${W.final}` }); finals.set(pq, c); return c; })())));
      const check = () => {
        const lines = ['tipo: dfa', 'alfabeto: 0 1', `inicio: ${pairName(A.start, B.start)}`, `estados: ${pairs.join(' ')}`,
          `finales: ${pairs.filter((x) => finals.get(x).checked).join(' ')}`];
        for (const [k, sel] of choose) { if (!sel.value) return api.say(W.fillAll); const [pq, a] = k.split('|'); lines.push(`${pq} ${a} ${sel.value}`); }
        const P = parseAutomaton(lines.join('\n'));
        const bad = sameLanguage(P, (w) => accepts(A, w) && accepts(B, w));
        if (bad !== undefined) return api.say(fill(accepts(P, bad) ? W.extra : W.missing, { w: show(bad) }));
        api.win(W.productWin);
      };
      area.append(machines(), el('div', { class: 'table-wrap automata-table' }, el('table', {},
        el('thead', {}, el('tr', {}, [W.pair, W.with0, W.with1, W.final].map((h) => el('th', { scope: 'col' }, h)))), el('tbody', {}, rows))),
      el('div', { class: 'game__row' }, el('button', { type: 'button', class: 'btn btn--primary', onclick: check }, T.check)));
    };
    const complement = (area, api) => {
      const N = parseAutomaton(HAS_11), S = swapFinals(N);
      const field = el('input', { class: 'input automata-input', 'aria-label': W.string, placeholder: '0110', autocomplete: 'off', spellcheck: 'false' });
      const go = () => {
        let w = field.value.trim();
        if (w === 'ε') w = '';
        if (!/^[01]*$/.test(w)) return api.say(W.onlyBits);
        const right = !accepts(N, w), got = accepts(S, w);
        if (right === got) return api.say(fill(W.swapOk, { w: show(w), r: got ? W.accepts : W.rejects }));
        api.win(fill(W.swapWin, { w: show(w) }));
      };
      field.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
      area.append(el('div', { class: 'twin-trees' },
        el('figure', { class: 'twin' }, createGraphCanvas(N, { label: 'N' }).el, el('figcaption', {}, `N: ${W.has11}`)),
        el('figure', { class: 'twin' }, createGraphCanvas(S, { label: 'N′' }).el, el('figcaption', {}, `N′: ${W.swapped}`))),
      el('div', { class: 'game__row' }, field, el('button', { type: 'button', class: 'btn btn--primary', onclick: go }, T.check)));
    };
    return createChallenge({
      title: 'Machine Fusion', key, T, lang,
      levels: [
        { label: { es: 'unión', en: 'union', de: 'Vereinigung' }, goal: L.fusion1, hint: L.fusionHint1, mount: union },
        { label: { es: 'intersección', en: 'intersection', de: 'Schnitt' }, goal: L.fusion2, hint: L.fusionHint2, mount: intersection },
        { label: { es: 'complemento', en: 'complement', de: 'Komplement' }, goal: L.fusion3, hint: L.fusionHint3, mount: complement }
      ]
    });
  },

  // ---------- Post 10: split and pump ----------
  bombeo(src, key, lang) {
    const W = words(lang);
    const langSel = el('select', { class: 'input lang-select', 'aria-label': W.language },
      Object.entries(LANGUAGES).map(([id, L]) => el('option', { value: id }, pick(L.name, lang))));
    const s = el('input', { class: 'input automata-input', value: '000111', 'aria-label': 's', autocomplete: 'off', spellcheck: 'false' });
    const xr = el('input', { type: 'range', min: '0', value: '1', class: 'crib-slider', 'aria-label': '|x|' });
    const yr = el('input', { type: 'range', min: '1', value: '1', class: 'crib-slider', 'aria-label': '|y|' });
    const ir = el('input', { type: 'range', min: '0', max: '4', value: '2', class: 'crib-slider', 'aria-label': 'i' });
    const view = el('div', {});
    const draw = () => {
      const w = s.value.replace(/[^01]/g, ''), L = LANGUAGES[langSel.value];
      xr.max = String(Math.max(0, w.length - 1));
      const xl = Math.min(Number(xr.value), w.length - 1);
      yr.max = String(Math.max(1, w.length - xl));
      const yl = Math.min(Number(yr.value), w.length - xl);
      const split = { x: w.slice(0, xl), y: w.slice(xl, xl + yl), z: w.slice(xl + yl) };
      const i = Number(ir.value), out = pump(split, i), inL = L.test(out);
      view.replaceChildren(
        el('p', { class: 'pump-split' }, el('span', { class: 'pump-x' }, show(split.x)), el('span', { class: 'pump-y' }, show(split.y)), el('span', { class: 'pump-z' }, show(split.z))),
        el('p', { class: 'automata-help' }, `|x| = ${xl} · |y| = ${yl} · i = ${i} · s ${L.test(w) ? '∈' : '∉'} L`),
        el('p', { class: 'pump-result' }, `xy${supI(i)}z = `, el('code', {}, show(out)), el('strong', { class: inL ? 'is-in' : 'is-out' }, inL ? ` ✓ ${W.inL}` : ` ✗ ${W.notInL}`)));
    };
    [langSel, s, xr, yr, ir].forEach((x) => x.addEventListener('input', draw));
    draw();
    return box(W.pumpTitle, el('label', { class: 'automata-edit__label' }, W.language, langSel), el('label', { class: 'automata-edit__label' }, 's', s),
      el('label', { class: 'automata-edit__label' }, '|x|', xr), el('label', { class: 'automata-edit__label' }, '|y|', yr), el('label', { class: 'automata-edit__label' }, 'i', ir), view);
  },

  // ---------- Post 10: Pump Duel ----------
  'pump-duel'(src, key, lang) {
    const T = texts(lang), W = words(lang);
    const duel = (id) => (area, api) => {
      const L = LANGUAGES[id];
      const p = L.regular ? 6 : 3 + Math.floor(Math.random() * 3);
      const field = el('input', { class: 'input automata-input', 'aria-label': 's', placeholder: L.sample(p), autocomplete: 'off', spellcheck: 'false' });
      const board = el('div', { class: 'pump-board' });
      const play = () => {
        const s = field.value.trim();
        if (!/^[01]+$/.test(s)) return api.say(W.onlyBits);
        if (!L.test(s)) return api.say(fill(W.notInLanguage, { s }));
        if (s.length < p) return api.say(fill(W.tooShort, { p }));
        const { split, survives } = adversarySplit(s, p, L.test);
        board.replaceChildren(
          el('p', {}, W.adversarySplits),
          el('p', { class: 'pump-split' }, el('span', { class: 'pump-x' }, show(split.x)), el('span', { class: 'pump-y' }, show(split.y)), el('span', { class: 'pump-z' }, show(split.z))),
          el('p', {}, W.chooseI),
          el('div', { class: 'game__row' }, [0, 1, 2, 3, 4].map((i) => el('button', { type: 'button', class: 'btn', onclick: () => {
            const out = pump(split, i);
            if (!L.test(out)) return api.win(fill(W.duelWin, { i, out: show(out) }));
            api.say(survives ? fill(W.adversarySafe, { i, out: show(out) }) : fill(W.stillIn, { i, out: show(out) }));
          } }, `i = ${i}`))));
      };
      field.addEventListener('keydown', (e) => { if (e.key === 'Enter') play(); });
      area.append(
        el('ul', { class: 'pump-rules' }, el('li', {}, fill(W.rule1, { p })), el('li', {}, W.rule2), el('li', {}, W.rule3), el('li', {}, W.rule4)),
        el('p', { class: 'challenge__prompt' }, fill(W.yourTurn, { L: pick(L.name, lang), p })),
        el('div', { class: 'game__row' }, field, el('button', { type: 'button', class: 'btn btn--primary', onclick: play }, W.chooseS),
          el('button', { type: 'button', class: 'btn', onclick: () => (L.regular ? api.win(W.regularWin) : api.say(W.notRegular)) }, W.itsRegular)),
        board);
    };
    return createChallenge({
      title: 'Pump Duel', key, T, lang,
      levels: [
        { goal: L.duel1, hint: L.duelHint1, mount: duel('0n1n') },
        { goal: L.duel2, hint: L.duelHint2, mount: duel('igual-0-1') },
        { goal: L.duel3, hint: L.duelHint3, mount: duel('01-10') }
      ]
    });
  },

  // ---------- Post 14: a Turing machine step by step ----------
  turing(src, key, lang) {
    const W = words(lang), T = texts(lang);
    const M = parseTuring(withoutOptions(src, 'cadena|string|wort'));
    if (!M.start) return null;
    return box(W.tmTitle, createGraphCanvas(turingAsAutomaton(M), { label: W.tmTitle }).el, tmRules(M, W),
      tmRunner(M, option(src, 'cadena|string|wort') || '1011', W, T).el);
  },

  // ---------- Post 14: Tape Robot ----------
  'tape-robot'(src, key, lang) {
    const T = texts(lang), W = words(lang);
    const level = ({ start, cases, judge, par }) => (area, api) => {
      const ed = el('textarea', { class: 'automata-editor', rows: '9', spellcheck: 'false', 'aria-label': W.tmEditor });
      ed.value = start;
      const problems = el('p', { class: 'automata-problems', 'aria-live': 'polite' });
      const graph = el('div', {}), rules = el('div', {}), runBox = el('div', {});
      let M = null;
      const update = () => {
        M = parseTuring(ed.value);
        problems.textContent = M.errors.length ? fill(M.errors[0].why === 'twice' ? W.tmTwice : W.tmLine, { n: M.errors[0].line }) : '';
        graph.replaceChildren(M.states.length ? createGraphCanvas(turingAsAutomaton(M), { label: W.tmTitle }).el : '');
        rules.replaceChildren(tmRules(M, W));
      };
      ed.addEventListener('input', update);
      update();
      const check = el('button', { type: 'button', class: 'btn btn--primary', onclick: () => {
        if (!M?.start || problems.textContent) return api.say(problems.textContent || W.tmEmpty);
        for (const input of cases()) {
          const r = runTuring(M, input);
          const why = r.result === 'loop' ? W.tmLoop : judge(input, r);
          if (why) {
            runBox.replaceChildren(tmRunner(M, input, W, T, { input: false }).el);
            return api.say(fill(why, { w: show(input), out: show(tapeText(r.tape)) }));
          }
        }
        // only the states that do something count (the state where it stops is free)
        const k = new Set([...M.rules.values()].map((r) => r.from)).size;
        api.win(fill(k <= par ? W.tmPar : W.tmOk, { k, par }));
      } }, T.check);
      area.append(el('label', { class: 'automata-edit__label' }, W.tmEditor, ed), el('p', { class: 'automata-help' }, W.tmHelp), problems, graph, rules,
        el('div', { class: 'game__row' }, check), runBox);
    };
    const binary = () => Array.from({ length: 33 }, (_, n) => n.toString(2));
    return createChallenge({
      title: 'Tape Robot', key, T, lang,
      levels: [
        { goal: L.tape1, hint: L.tapeHint1, mount: level({ par: 1, start: 'inicio: q0\n',
          cases: () => ['0', '1', '0110', '111000', '10101', '00000'],
          judge: (w, r) => (tapeText(r.tape) === [...w].map((c) => (c === '0' ? '1' : '0')).join('') ? null : W.tmWrongTape) }) },
        { goal: L.tape2, hint: L.tapeHint2, mount: level({ par: 2, start: 'inicio: q0\n',
          cases: binary,
          judge: (w, r) => (tapeText(r.tape) === (parseInt(w, 2) + 1).toString(2) ? null : W.tmWrongTape) }) },
        { goal: L.tape3, hint: L.tapeHint3, mount: level({ par: 4, start: 'inicio: q0\naceptar: qa\nrechazar: qr\n',
          cases: () => [...shortlex(['0', '1'], 8)],
          judge: (w, r) => {
            const want = w.length % 2 === 0 && w === '0'.repeat(w.length / 2) + '1'.repeat(w.length / 2);
            if (want && r.result !== 'accept') return W.tmShouldAccept;
            if (!want && r.result === 'accept') return W.tmShouldReject;
            return null;
          } }) }
      ]
    });
  }
};

const supI = (i) => '⁰¹²³⁴'[i] ?? `^${i}`;

// ---------- Turing pieces ----------
function tmRules(M, W) {
  return el('details', { class: 'automata-details', open: true }, el('summary', {}, W.tmRules),
    el('div', { class: 'table-wrap automata-table' }, el('table', {},
      el('thead', {}, el('tr', {}, [W.state, W.reads, W.to, W.writes, W.moves].map((h) => el('th', { scope: 'col' }, h)))),
      el('tbody', {}, [...M.rules.values()].map((r) => el('tr', {}, [r.from, r.read, r.to, r.write, r.move > 0 ? 'R →' : '← L'].map((c) => el('td', {}, c))))))));
}

function tmRunner(M, input, W, T, { input: showInput = true } = {}) {
  const tapeEl = el('div', { class: 'tape tm-tape', role: 'img' });
  const stateEl = el('p', { class: 'pda-config' });
  const verdict = el('p', { class: 'automata-verdict' });
  let run = runTuring(M, input);
  const player = createStepPlayer({
    T, frames: run.frames,
    render(f, i) {
      const keys = [...f.tape.keys(), f.head];
      const lo = Math.min(0, ...keys) - 1, hi = Math.max(...keys) + 1;
      const cells = [];
      for (let k = lo; k <= hi; k++) {
        const c = f.tape.get(k) ?? BLANK;
        cells.push(el('span', { class: `tape__cell${k === f.head ? ' is-head' : ''}${c === BLANK ? ' is-blank' : ''}` }, c));
      }
      tapeEl.replaceChildren(...cells);
      tapeEl.setAttribute('aria-label', `${W.tape}: ${[...cells].map((x) => x.textContent).join('')}`);
      stateEl.replaceChildren(`${W.state}: `, el('code', {}, f.state));
      const last = i === run.frames.length - 1;
      verdict.textContent = last ? W.results[run.result] : '';
      verdict.className = `automata-verdict${last ? (run.result === 'reject' || run.result === 'loop' ? ' is-no' : ' is-yes') : ''}`;
    },
    describe: (f) => (f.rule ? fill(W.tmStep, { q: f.rule.from, r: f.rule.read, w: f.rule.write, m: f.rule.move > 0 ? 'R' : 'L', to: f.state }) : `${T.start} ${f.state}`)
  });
  const field = el('input', { class: 'input automata-input', value: input, 'aria-label': W.string, autocomplete: 'off', spellcheck: 'false' });
  const go = () => { run = runTuring(M, field.value.trim()); player.setFrames(run.frames); player.play(); };
  return {
    el: el('div', { class: 'pda-runner' },
      showInput ? el('div', { class: 'game__row' }, field, el('button', { type: 'button', class: 'btn btn--primary', onclick: go }, T.run)) : null,
      tapeEl, stateEl, verdict, player.el)
  };
}

// ---------- Level texts ----------
const L = {
  fusion1: { es: 'Une las dos máquinas en un NFA que acepte A ∪ B. Ya están sus flechas: añade un estado nuevo s que salte con ε al inicio de cada una, y pon los finales.', en: 'Join the two machines into an NFA that accepts A ∪ B. Their arrows are already there: add a new state s that jumps with ε to the start of each, and set the finals.', de: 'Verbinde die beiden Maschinen zu einem NFA für A ∪ B. Ihre Pfeile sind schon da: füge einen neuen Zustand s hinzu, der mit ε zum Start jeder Maschine springt, und setze die Endzustände.' },
  fusionHint1: { es: 'Dos líneas «s ε a0» y «s ε b0», y en finales los finales de las dos: a1 b1.', en: 'Two lines "s ε a0" and "s ε b0", and in finals the finals of both: a1 b1.', de: 'Zwei Zeilen „s ε a0" und „s ε b0", und als Endzustände die beider Maschinen: a1 b1.' },
  fusion2: { es: 'Construcción producto: cada estado es un par (estado de A · estado de B). Completa a dónde va cada par con 0 y con 1, y marca los finales de A ∩ B.', en: 'Product construction: each state is a pair (state of A · state of B). Fill in where each pair goes with 0 and with 1, and tick the finals of A ∩ B.', de: 'Produktkonstruktion: jeder Zustand ist ein Paar (Zustand von A · Zustand von B). Trag ein, wohin jedes Paar mit 0 und mit 1 geht, und markiere die Endzustände von A ∩ B.' },
  fusionHint2: { es: 'δ((p, q), a) = (δ₁(p, a), δ₂(q, a)): mueve cada mitad en su máquina. Un par es final si las DOS mitades lo son.', en: 'δ((p, q), a) = (δ₁(p, a), δ₂(q, a)): move each half in its own machine. A pair is final if BOTH halves are.', de: 'δ((p, q), a) = (δ₁(p, a), δ₂(q, a)): bewege jede Hälfte in ihrer Maschine. Ein Paar ist Endzustand, wenn BEIDE Hälften es sind.' },
  fusion3: { es: 'La trampa: N acepta las cadenas que contienen 11. N′ es N con los finales intercambiados. ¿N′ acepta el complemento? Encuentra una cadena donde N′ se equivoque.', en: 'The trap: N accepts the strings that contain 11. N′ is N with the finals swapped. Does N′ accept the complement? Find a string where N′ is wrong.', de: 'Die Falle: N akzeptiert die Wörter mit 11. N′ ist N mit vertauschten Endzuständen. Akzeptiert N′ das Komplement? Finde ein Wort, bei dem N′ falsch liegt.' },
  fusionHint3: { es: 'Un NFA acepta si ALGÚN camino termina en final. Busca una cadena con 11: algún clon de N′ puede quedarse en s, que ahora es final.', en: 'An NFA accepts if SOME path ends in a final state. Look for a string with 11: some clone of N′ can stay in s, which is now final.', de: 'Ein NFA akzeptiert, wenn IRGENDEIN Weg im Endzustand endet. Such ein Wort mit 11: ein Klon von N′ kann in s bleiben, das jetzt Endzustand ist.' },
  duel1: { es: 'Demuestra que 0ⁿ1ⁿ no es regular ganando el duelo: elige una cadena; el adversario la divide como más le convenga; tú eliges i.', en: 'Prove that 0ⁿ1ⁿ is not regular by winning the duel: choose a string; the adversary splits it as it likes best; you choose i.', de: 'Zeig, dass 0ⁿ1ⁿ nicht regulär ist, indem du das Duell gewinnst: wähl ein Wort; der Gegner teilt es, wie es ihm am besten passt; du wählst i.' },
  duelHint1: { es: 'Con s = 0ᵖ1ᵖ, como |xy| ≤ p, y solo puede tener ceros. ¿Qué pasa con i = 2?', en: 'With s = 0ᵖ1ᵖ, since |xy| ≤ p, y can only have zeros. What happens with i = 2?', de: 'Mit s = 0ᵖ1ᵖ kann y wegen |xy| ≤ p nur Nullen enthalten. Was passiert bei i = 2?' },
  duel2: { es: 'Ahora: igual número de 0 y de 1. Ojo: con una mala cadena, el adversario siempre gana.', en: 'Now: as many 0s as 1s. Careful: with a bad string, the adversary always wins.', de: 'Jetzt: gleich viele 0 und 1. Vorsicht: mit einem schlechten Wort gewinnt immer der Gegner.' },
  duelHint2: { es: '(01)ᵖ no sirve: el adversario elige y = 01 y bombear no cambia nada. Busca una cadena donde los primeros p símbolos sean todos iguales.', en: '(01)ᵖ doesn\'t work: the adversary picks y = 01 and pumping changes nothing. Look for a string whose first p symbols are all the same.', de: '(01)ᵖ geht nicht: der Gegner wählt y = 01, und Pumpen ändert nichts. Such ein Wort, dessen erste p Symbole alle gleich sind.' },
  duel3: { es: '«Tantas subcadenas 01 como 10». ¿Puedes ganar? Si no puedes, quizá el lenguaje sea regular: dilo con el botón.', en: '"As many 01 substrings as 10". Can you win? If you can\'t, maybe the language is regular: say so with the button.', de: '„So viele Teilwörter 01 wie 10". Kannst du gewinnen? Wenn nicht, ist die Sprache vielleicht regulär: sag es mit dem Knopf.' },
  duelHint3: { es: 'Cada vez que pasas de 0 a 1 tienes que volver de 1 a 0 para empatar… Escribe unas cuantas cadenas: ¿cómo empiezan y cómo terminan las que entran?', en: 'Every time you go from 0 to 1 you must come back from 1 to 0 to even it out… Write a few strings: how do the ones that get in start and end?', de: 'Jedes Mal, wenn du von 0 zu 1 wechselst, musst du von 1 zu 0 zurück, um auszugleichen … Schreib ein paar Wörter: wie fangen die an und hören auf, die drin sind?' },
  tape1: { es: 'Programa un robot que invierta todos los bits (0 → 1, 1 → 0) y se detenga. Con el menor número de estados posible.', en: 'Program a robot that flips every bit (0 → 1, 1 → 0) and stops. With as few states as possible.', de: 'Programmiere einen Roboter, der alle Bits umdreht (0 → 1, 1 → 0) und anhält. Mit möglichst wenigen Zuständen.' },
  tapeHint1: { es: 'Un solo estado: con 0 escribe 1 y avanza; con 1 escribe 0 y avanza. Al llegar al blanco no hay regla, así que se detiene.', en: 'One state: on 0 write 1 and move right; on 1 write 0 and move right. At the blank there is no rule, so it stops.', de: 'Ein Zustand: bei 0 schreib 1 und geh rechts; bei 1 schreib 0 und geh rechts. Beim Leerzeichen gibt es keine Regel, also hält er.' },
  tape2: { es: 'Suma 1 a un número binario (1011 → 1100, 111 → 1000). El cabezal empieza en el primer bit.', en: 'Add 1 to a binary number (1011 → 1100, 111 → 1000). The head starts on the first bit.', de: 'Addiere 1 zu einer Binärzahl (1011 → 1100, 111 → 1000). Der Kopf beginnt beim ersten Bit.' },
  tapeHint2: { es: 'Estado 1: ve a la derecha hasta el blanco y retrocede uno. Estado 2: mientras leas 1, escribe 0 y ve a la izquierda (llevas 1); con 0 o con blanco, escribe 1 y para.', en: 'State 1: go right to the blank and step back. State 2: while you read 1, write 0 and go left (carry 1); on 0 or blank, write 1 and stop.', de: 'Zustand 1: geh nach rechts bis zum Leerzeichen und einen zurück. Zustand 2: solange du 1 liest, schreib 0 und geh links (Übertrag); bei 0 oder Leerzeichen schreib 1 und halte.' },
  tape3: { es: 'Decide 0ⁿ1ⁿ: termina en qa si la cadena es 0ⁿ1ⁿ y en qr (o sin regla) si no. Tacha los símbolos por parejas.', en: 'Decide 0ⁿ1ⁿ: end in qa if the string is 0ⁿ1ⁿ and in qr (or with no rule) if not. Cross the symbols off in pairs.', de: 'Entscheide 0ⁿ1ⁿ: ende in qa, wenn das Wort 0ⁿ1ⁿ ist, sonst in qr (oder ohne Regel). Streich die Symbole paarweise.' },
  tapeHint3: { es: 'Tacha un 0 (escribe X), ve a la derecha hasta el primer 1 y táchalo (Y), vuelve a la izquierda hasta la X y repite. Si ya no quedan 0, comprueba que solo queden Y.', en: 'Cross off a 0 (write X), go right to the first 1 and cross it off (Y), go back left to the X and repeat. When no 0s are left, check that only Ys remain.', de: 'Streich eine 0 (schreib X), geh rechts zur ersten 1 und streich sie (Y), geh zurück zum X und wiederhole. Wenn keine 0 mehr da ist, prüf, dass nur noch Y übrig sind.' }
};

const WORDS = {
  es: {
    opsTitle: 'operaciones con lenguajes', opsHelp: 'Escribe las cadenas de A y de B separadas por espacios (ε = cadena vacía).', starUpTo: 'A* (hasta longitud {n})',
    productTitle: 'construcción producto', operation: 'operación', intersection: 'intersección', union: 'unión', productLabel: 'DFA producto',
    productCount: 'A tiene {a} estados y B tiene {b}: el producto tiene {a} × {b} = {n}.',
    endsIn1: 'termina en 1', odd0: 'número impar de 0', has11: 'contiene 11', swapped: 'N con los finales intercambiados',
    extra: 'Tu máquina acepta «{w}», y no debería.', missing: 'Tu máquina rechaza «{w}», y debería aceptarla.',
    unionWin: '¡Unión lista! Con un estado nuevo y dos flechas ε, el NFA prueba las dos máquinas a la vez.',
    pair: 'par', with0: 'con 0', with1: 'con 1', final: 'final', fillAll: 'Completa todas las casillas antes de comprobar.',
    productWin: '¡Producto correcto! Las dos máquinas avanzan a la vez y solo se acepta si las dos aceptan.',
    string: 'cadena', onlyBits: 'Solo 0 y 1 (o ε).', accepts: 'acepta', rejects: 'rechaza',
    swapOk: 'Con «{w}» N′ {r}, y eso es correcto. Busca otra.', swapWin: '¡Pillado! Con «{w}», N′ se equivoca. En un NFA, intercambiar finales no da el complemento: primero hay que convertirlo en DFA.',
    language: 'lenguaje', pumpTitle: 'divide y bombea', inL: 'está en el lenguaje', notInL: 'NO está en el lenguaje',
    rule1: 'El adversario elige p = {p}.', rule2: 'Tú eliges s, en el lenguaje y con |s| ≥ p.', rule3: 'El adversario divide s = xyz con |xy| ≤ p y |y| > 0.', rule4: 'Tú eliges i: ganas si xyⁱz no está en el lenguaje.',
    yourTurn: 'Lenguaje: {L}. Elige s (al menos {p} símbolos).', chooseS: 'elegir s', itsRegular: 'este lenguaje es regular',
    notInLanguage: '«{s}» no está en el lenguaje.', tooShort: 's necesita al menos {p} símbolos.',
    adversarySplits: 'El adversario divide así (x · y · z):', chooseI: 'Elige i:',
    duelWin: '¡Ganaste! Con i = {i} sale «{out}», que no está en el lenguaje: no puede ser regular.',
    adversarySafe: 'Con i = {i} sale «{out}», que sigue dentro. Con esta división el adversario aguanta cualquier i: prueba con otra cadena.',
    stillIn: 'Con i = {i} sale «{out}», que sigue dentro. Prueba otro i.',
    regularWin: '¡Bien visto! Es regular: «tantas 01 como 10» es lo mismo que «empieza y termina con el mismo símbolo». El lema no sirve para demostrar que algo SÍ es regular.',
    notRegular: 'Mmm, no: este lenguaje no es regular. Sigue intentando ganar el duelo.',
    tmTitle: 'máquina de Turing', tmRules: 'reglas', state: 'estado', reads: 'lee', to: 'pasa a', writes: 'escribe', moves: 'se mueve', tape: 'cinta',
    results: { accept: '✔ acepta', reject: '✘ rechaza', halt: '■ se detuvo', loop: '∞ no se detiene (límite de pasos)' },
    tmStep: '{q} lee {r}, escribe {w}, va a {m} y pasa a {to}',
    tmEditor: 'tus reglas (estado lee → nuevo estado escribe R/L)', tmHelp: 'Ejemplo: q0 0 → q0 1 R. «_» es el blanco. Se detiene cuando no hay regla, o en aceptar/rechazar.',
    tmLine: 'La línea {n} no se entiende: usa «q0 0 → q0 1 R».', tmTwice: 'La línea {n} repite estado y símbolo: una máquina de Turing es determinista.', tmEmpty: 'Escribe las reglas.',
    tmLoop: 'Con «{w}» tu robot no se detiene.', tmWrongTape: 'Con «{w}» la cinta queda «{out}». Míralo abajo, paso a paso.',
    tmShouldAccept: 'Tu máquina no acepta «{w}», y debería.', tmShouldReject: 'Tu máquina acepta «{w}», y no debería.',
    tmPar: '¡Robot perfecto con {k} estado(s)!', tmOk: 'Funciona con {k} estados. ¿Puedes con {par}?'
  },
  en: {
    opsTitle: 'operations on languages', opsHelp: 'Type the strings of A and B separated by spaces (ε = empty string).', starUpTo: 'A* (up to length {n})',
    productTitle: 'product construction', operation: 'operation', intersection: 'intersection', union: 'union', productLabel: 'product DFA',
    productCount: 'A has {a} states and B has {b}: the product has {a} × {b} = {n}.',
    endsIn1: 'ends with 1', odd0: 'odd number of 0s', has11: 'contains 11', swapped: 'N with the finals swapped',
    extra: 'Your machine accepts "{w}", and it shouldn\'t.', missing: 'Your machine rejects "{w}", and it should accept it.',
    unionWin: 'Union done! With a new state and two ε arrows, the NFA tries both machines at once.',
    pair: 'pair', with0: 'with 0', with1: 'with 1', final: 'final', fillAll: 'Fill in every cell before checking.',
    productWin: 'Correct product! Both machines move at once and it accepts only if both accept.',
    string: 'string', onlyBits: 'Only 0 and 1 (or ε).', accepts: 'accepts', rejects: 'rejects',
    swapOk: 'With "{w}" N′ {r}, and that\'s right. Find another.', swapWin: 'Caught it! With "{w}", N′ is wrong. In an NFA, swapping finals doesn\'t give the complement: first convert it to a DFA.',
    language: 'language', pumpTitle: 'split and pump', inL: 'is in the language', notInL: 'is NOT in the language',
    rule1: 'The adversary chooses p = {p}.', rule2: 'You choose s, in the language, with |s| ≥ p.', rule3: 'The adversary splits s = xyz with |xy| ≤ p and |y| > 0.', rule4: 'You choose i: you win if xyⁱz is not in the language.',
    yourTurn: 'Language: {L}. Choose s (at least {p} symbols).', chooseS: 'choose s', itsRegular: 'this language is regular',
    notInLanguage: '"{s}" is not in the language.', tooShort: 's needs at least {p} symbols.',
    adversarySplits: 'The adversary splits it like this (x · y · z):', chooseI: 'Choose i:',
    duelWin: 'You won! With i = {i} you get "{out}", which is not in the language: it can\'t be regular.',
    adversarySafe: 'With i = {i} you get "{out}", still inside. With this split the adversary survives any i: try another string.',
    stillIn: 'With i = {i} you get "{out}", still inside. Try another i.',
    regularWin: 'Well spotted! It is regular: "as many 01 as 10" is the same as "starts and ends with the same symbol". The lemma can\'t prove that something IS regular.',
    notRegular: 'Hmm, no: this language is not regular. Keep trying to win the duel.',
    tmTitle: 'Turing machine', tmRules: 'rules', state: 'state', reads: 'reads', to: 'goes to', writes: 'writes', moves: 'moves', tape: 'tape',
    results: { accept: '✔ accepts', reject: '✘ rejects', halt: '■ halted', loop: '∞ doesn\'t halt (step limit)' },
    tmStep: '{q} reads {r}, writes {w}, moves {m} and goes to {to}',
    tmEditor: 'your rules (state reads → new state writes R/L)', tmHelp: 'Example: q0 0 → q0 1 R. "_" is the blank. It stops when no rule fits, or in accept/reject.',
    tmLine: 'Line {n} can\'t be read: use "q0 0 → q0 1 R".', tmTwice: 'Line {n} repeats a state and symbol: a Turing machine is deterministic.', tmEmpty: 'Write the rules.',
    tmLoop: 'With "{w}" your robot doesn\'t stop.', tmWrongTape: 'With "{w}" the tape ends as "{out}". Watch it below, step by step.',
    tmShouldAccept: 'Your machine doesn\'t accept "{w}", and it should.', tmShouldReject: 'Your machine accepts "{w}", and it shouldn\'t.',
    tmPar: 'Perfect robot with {k} state(s)!', tmOk: 'It works with {k} states. Can you do it with {par}?'
  },
  de: {
    opsTitle: 'Operationen mit Sprachen', opsHelp: 'Schreib die Wörter von A und B mit Leerzeichen getrennt (ε = leeres Wort).', starUpTo: 'A* (bis Länge {n})',
    productTitle: 'Produktkonstruktion', operation: 'Operation', intersection: 'Schnitt', union: 'Vereinigung', productLabel: 'Produkt-DFA',
    productCount: 'A hat {a} Zustände und B hat {b}: das Produkt hat {a} × {b} = {n}.',
    endsIn1: 'endet auf 1', odd0: 'ungerade Anzahl von 0', has11: 'enthält 11', swapped: 'N mit vertauschten Endzuständen',
    extra: 'Deine Maschine akzeptiert „{w}", sollte es aber nicht.', missing: 'Deine Maschine verwirft „{w}", sollte es aber akzeptieren.',
    unionWin: 'Vereinigung fertig! Mit einem neuen Zustand und zwei ε-Pfeilen probiert der NFA beide Maschinen gleichzeitig.',
    pair: 'Paar', with0: 'mit 0', with1: 'mit 1', final: 'End', fillAll: 'Füll alle Felder aus, bevor du prüfst.',
    productWin: 'Richtiges Produkt! Beide Maschinen laufen gleichzeitig, und akzeptiert wird nur, wenn beide akzeptieren.',
    string: 'Wort', onlyBits: 'Nur 0 und 1 (oder ε).', accepts: 'akzeptiert', rejects: 'verwirft',
    swapOk: 'Bei „{w}" {r} N′, und das stimmt. Such ein anderes.', swapWin: 'Erwischt! Bei „{w}" liegt N′ falsch. Bei einem NFA ergibt das Vertauschen der Endzustände nicht das Komplement: erst in einen DFA umwandeln.',
    language: 'Sprache', pumpTitle: 'teilen und pumpen', inL: 'ist in der Sprache', notInL: 'ist NICHT in der Sprache',
    rule1: 'Der Gegner wählt p = {p}.', rule2: 'Du wählst s, in der Sprache, mit |s| ≥ p.', rule3: 'Der Gegner teilt s = xyz mit |xy| ≤ p und |y| > 0.', rule4: 'Du wählst i: du gewinnst, wenn xyⁱz nicht in der Sprache ist.',
    yourTurn: 'Sprache: {L}. Wähl s (mindestens {p} Symbole).', chooseS: 's wählen', itsRegular: 'diese Sprache ist regulär',
    notInLanguage: '„{s}" ist nicht in der Sprache.', tooShort: 's braucht mindestens {p} Symbole.',
    adversarySplits: 'Der Gegner teilt so (x · y · z):', chooseI: 'Wähl i:',
    duelWin: 'Gewonnen! Mit i = {i} kommt „{out}" heraus, das nicht in der Sprache ist: sie kann nicht regulär sein.',
    adversarySafe: 'Mit i = {i} kommt „{out}" heraus, noch drin. Mit dieser Teilung übersteht der Gegner jedes i: probier ein anderes Wort.',
    stillIn: 'Mit i = {i} kommt „{out}" heraus, noch drin. Probier ein anderes i.',
    regularWin: 'Gut erkannt! Sie ist regulär: „so viele 01 wie 10" heißt „beginnt und endet mit demselben Symbol". Mit dem Lemma kann man nicht zeigen, dass etwas regulär IST.',
    notRegular: 'Hm, nein: diese Sprache ist nicht regulär. Versuch weiter, das Duell zu gewinnen.',
    tmTitle: 'Turingmaschine', tmRules: 'Regeln', state: 'Zustand', reads: 'liest', to: 'geht nach', writes: 'schreibt', moves: 'bewegt', tape: 'Band',
    results: { accept: '✔ akzeptiert', reject: '✘ verwirft', halt: '■ angehalten', loop: '∞ hält nicht an (Schrittgrenze)' },
    tmStep: '{q} liest {r}, schreibt {w}, geht {m} und wechselt nach {to}',
    tmEditor: 'deine Regeln (Zustand liest → neuer Zustand schreibt R/L)', tmHelp: 'Beispiel: q0 0 → q0 1 R. „_" ist das Leerzeichen. Sie hält, wenn keine Regel passt, oder in akzeptieren/verwerfen.',
    tmLine: 'Zeile {n} ist unverständlich: nutze „q0 0 → q0 1 R".', tmTwice: 'Zeile {n} wiederholt Zustand und Symbol: eine Turingmaschine ist deterministisch.', tmEmpty: 'Schreib die Regeln.',
    tmLoop: 'Bei „{w}" hält dein Roboter nicht an.', tmWrongTape: 'Bei „{w}" steht am Ende „{out}" auf dem Band. Sieh es dir unten Schritt für Schritt an.',
    tmShouldAccept: 'Deine Maschine akzeptiert „{w}" nicht, sollte es aber.', tmShouldReject: 'Deine Maschine akzeptiert „{w}", sollte es aber nicht.',
    tmPar: 'Perfekter Roboter mit {k} Zustand/Zuständen!', tmOk: 'Es klappt mit {k} Zuständen. Schaffst du es mit {par}?'
  }
};
const words = (lang) => WORDS[lang] || WORDS.es;
