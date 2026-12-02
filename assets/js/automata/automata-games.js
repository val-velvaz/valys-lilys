// automata-games.js — the ``` blocks for automata (batch 1 of the Sipser posts).
//
//   ```automata          an automaton + a string you can walk step by step (activity of posts 5 and 7)
//     cadena: 1001       optional: the string shown at the start (word: / Wort: also work)
//     editable: sí       optional: adds a text editor; the diagram and the table follow it
//     modo: subconjuntos optional: shows the NFA → DFA construction step by step (post 8)
//     …automaton in text (see automata.js)
//
//   ```dfa-escape        DFA Escape     (post 5)  — empty block
//   ```clone-maze        Clone Maze     (post 7)  — empty block
//   ```state-explosion   State Explosion (post 8) — empty block
//
// The levels live here, with their texts in es / en / de. Progress is saved per game in
// localStorage, so a solved level keeps its ✓.
import { el } from '../data.js';
import {
  parseAutomaton, accepts, shortestAccepted, counterexample, trace, isAccepting,
  showSet, subsetConstruction, subsetDfa, nthFromEnd, splitWord
} from './automata.js';
import { createGraphCanvas } from './graph-canvas.js';
import { createStepPlayer } from './step-player.js';
import { createChallenge } from './challenge-runner.js';
import { texts, pick } from './texts.js';
import { explorer, automatonEditor, statePicker, tape, tableBox } from './ui.js';

const OPTION = /^(cadena|word|wort|editable|modo|mode|modus)\s*:\s*(.*)$/i;
const box = (title, ...children) => el('div', { class: 'game no-hl' }, el('p', { class: 'game__title' }, title), ...children);
const randomOf = (list) => list[Math.floor(Math.random() * list.length)];

// How many levels each game has (the area page shows "2 / 3 levels")
export const LEVEL_COUNT = { 'dfa-escape': 3, 'clone-maze': 3, 'state-explosion': 3 };

export const AUTOMATA_GAMES = {
  // ---------- generic activity ----------
  automata(src, key, lang) {
    const T = texts(lang);
    const opts = {};
    const body = src.split('\n').filter((line) => {
      const m = OPTION.exec(line.trim());
      if (m) opts[m[1].toLowerCase()] = m[2].trim();
      return !m;
    }).join('\n');
    const A = parseAutomaton(body);
    if (!A.states.length) return null;
    const mode = opts.modo || opts.mode || opts.modus || '';
    const title = A.type === 'nfa' ? 'NFA' : 'DFA';
    if (/^(subconjuntos|subsets|teilmengen)/i.test(mode)) return box(`${title} → DFA`, subsetView(A, T));
    const word = opts.cadena || opts.word || opts.wort || '';
    const editable = /^(s[ií]|yes|ja|true)$/i.test(opts.editable || '') ? body.trim() : false;
    return box(title, explorer(A, T, { word, editable }).el);
  },

  // ---------- DFA Escape (post 5) ----------
  'dfa-escape'(src, key, lang) {
    const T = texts(lang);
    const house = parseAutomaton(houseText(lang));
    const best = shortestAccepted(house);
    const walkLevel = (needShortest) => (area, api) => {
      const ex = explorer(house, T, { word: '', onRun: (w) => judge(w) });
      area.append(ex.el);
      const judge = (w) => {
        if (!w) return;
        if (splitWord(house, w).some((s) => !house.alphabet.includes(s))) return api.say(pick(MSG.onlyDoors, lang));
        if (!accepts(house, w)) return api.say(pick(MSG.stuck, lang));
        if (needShortest && w.length > best.length) return api.say(pick(MSG.shorter, lang));
        api.win(pick(needShortest ? MSG.shortest : MSG.out, lang).replaceAll('{w}', w));
      };
    };
    return createChallenge({
      title: 'DFA Escape', key, T, lang,
      levels: [
        { goal: LEVELS.escape1, hint: LEVELS.escape1hint, mount: walkLevel(false) },
        { goal: LEVELS.escape2, hint: LEVELS.escape2hint, mount: walkLevel(true) },
        {
          label: { es: 'cerrajería', en: 'locksmith', de: 'Schlosserei' },
          goal: LEVELS.escape3, hint: LEVELS.escape3hint,
          mount(area, api) {
            const editor = automatonEditor(LOCK_START, T, { rows: 10 });
            const check = el('button', { type: 'button', class: 'btn btn--primary', onclick: () => {
              const A = editor.automaton;
              const problems = editor.problems;
              if (problems.length) return api.say(`${T.errorsTitle} ${problems[0]}`);
              // the empty string is not a number: whatever the DFA says about it is fine
              const bad = counterexample(A, (w) => (w === '' ? accepts(A, '') : parseInt(w, 2) % 3 === 0), 9, ['0', '1']);
              if (bad) {
                const n = parseInt(bad.word, 2);
                return api.say(pick(bad.expected ? MSG.lockRejects : MSG.lockAccepts, lang).replaceAll('{w}', bad.word).replaceAll('{n}', n));
              }
              const k = A.states.length;
              api.win(pick(k <= 3 ? MSG.lockPerfect : MSG.lockOk, lang).replaceAll('{k}', k));
            } }, T.check);
            area.append(editor.el, el('div', { class: 'game__row' }, check));
          }
        }
      ]
    });
  },

  // ---------- Clone Maze (post 7) ----------
  'clone-maze'(src, key, lang) {
    const T = texts(lang);
    const follow = (text, words, askStart) => (area, api) => {
      const A = parseAutomaton(text);
      const word = randomOf(words);
      area.append(followClones(A, word, askStart, T, lang, api));
    };
    return createChallenge({
      title: 'Clone Maze', key, T, lang,
      levels: [
        { goal: LEVELS.clone1, hint: LEVELS.clone1hint, mount: follow(CONTAINS_101, ['1101', '0110', '10101', '1001'], false) },
        { goal: LEVELS.clone2, hint: LEVELS.clone2hint, mount: follow(WITH_EPS, ['ab', 'aba', 'ba', 'abb'], true) },
        {
          goal: LEVELS.clone3, hint: LEVELS.clone3hint,
          mount(area, api) {
            const editor = automatonEditor(NFA_START, T, { rows: 9 });
            const check = el('button', { type: 'button', class: 'btn btn--primary', onclick: () => {
              const A = editor.automaton;
              if (editor.problems.length) return api.say(`${T.errorsTitle} ${editor.problems[0]}`);
              const bad = counterexample(A, (w) => w.includes('101'), 8, ['0', '1']);
              if (bad) return api.say(pick(bad.expected ? MSG.nfaRejects : MSG.nfaAccepts, lang).replaceAll('{w}', bad.word || 'ε'));
              const dfa = subsetConstruction(A).count;
              api.win(pick(A.states.length <= 4 ? MSG.nfaPerfect : MSG.nfaOk, lang).replaceAll('{k}', A.states.length).replaceAll('{d}', dfa));
            } }, T.check);
            area.append(editor.el, el('div', { class: 'game__row' }, check));
          }
        }
      ]
    });
  },

  // ---------- State Explosion (post 8) ----------
  'state-explosion'(src, key, lang) {
    const T = texts(lang);
    return createChallenge({
      title: 'State Explosion', key, T, lang,
      levels: [
        { goal: LEVELS.boom1, hint: LEVELS.boom1hint, mount: (area, api) => area.append(predictSubsets(parseAutomaton(CONTAINS_101), T, lang, api)) },
        { goal: LEVELS.boom2, hint: LEVELS.boom2hint, mount: (area, api) => area.append(predictCounts(T, lang, api)) },
        { label: { es: 'jefe final', en: 'final boss', de: 'Endgegner' }, goal: LEVELS.boom3, hint: LEVELS.boom3hint, mount: (area, api) => area.append(boss(T, lang, api)) }
      ]
    });
  }
};

// ---------- Clone Maze: mark the active states after every symbol ----------
function followClones(A, word, askStart, T, lang, api) {
  const frames = trace(A, word);
  const canvas = createGraphCanvas(A, { label: T.diagram });
  const strip = tape(T);
  const prompt = el('p', { class: 'challenge__prompt' });
  const picker = statePicker(A.states, T);
  const say = el('p', { class: 'game__msg', 'aria-live': 'polite' });
  const checkBtn = el('button', { type: 'button', class: 'btn btn--primary' }, T.check);
  const row = el('div', { class: 'game__row' }, checkBtn, say);
  const final = el('div', { class: 'game__row', hidden: true },
    el('span', {}, T.reaches),
    el('button', { type: 'button', class: 'btn', onclick: () => answer(true) }, T.yes),
    el('button', { type: 'button', class: 'btn', onclick: () => answer(false) }, T.no));
  let i = askStart ? 0 : 1;
  let mistakes = 0;

  const show = () => {
    const shownFrame = frames[i - 1] || frames[0];
    canvas.highlight({ active: i === 0 ? new Set() : shownFrame.active, used: [] });
    const f = frames[i];
    strip.show(f.read, f.rest);
    prompt.textContent = i === 0 ? `${T.start} ${A.start} + ε… ${T.pick.toLowerCase()}:` : `${T.read} ${f.symbol}. ${T.pick}:`;
    picker.clear();
  };
  checkBtn.addEventListener('click', () => {
    const want = frames[i].active, got = picker.value;
    const same = want.size === got.size && [...want].every((q) => got.has(q));
    if (!same) {
      mistakes++;
      say.textContent = pick(MSG.clonesWrong, lang);
      return;
    }
    say.textContent = '✓';
    canvas.highlight({ active: want, used: frames[i].used });
    if (i < frames.length - 1) { i++; setTimeout(show, 500); return; }
    row.hidden = true;
    picker.el.hidden = true;
    prompt.textContent = '';
    final.hidden = false;
  });
  const answer = (yes) => {
    const right = isAccepting(A, frames[frames.length - 1].active) === yes;
    if (!right) return api.say(pick(MSG.reachWrong, lang));
    api.win(pick(MSG.clonesDone, lang).replaceAll('{w}', word).replaceAll('{m}', mistakes));
  };
  show();
  return el('div', { class: 'explorer' }, canvas.el, tableBox(A, T), strip.el, prompt, picker.el, row, final);
}

// ---------- State Explosion level 1: predict the next subset ----------
function predictSubsets(A, T, lang, api) {
  const sc = subsetConstruction(A);
  const rounds = sc.rows.slice(0, 6);
  const nfa = createGraphCanvas(A, { label: 'NFA' });
  const prompt = el('p', { class: 'challenge__prompt' });
  const picker = statePicker(A.states, T);
  const say = el('p', { class: 'game__msg', 'aria-live': 'polite' });
  const done = el('ul', { class: 'subset-log' });
  let i = 0;
  const show = () => {
    const r = rounds[i];
    nfa.highlight({ active: r.from, used: [] });
    prompt.replaceChildren(`${i + 1}/${rounds.length} · `, el('code', {}, showSet(r.from, A.states)), ` ${T.read} `, el('code', {}, r.symbol), ' → ?');
    picker.clear();
  };
  const check = el('button', { type: 'button', class: 'btn btn--primary', onclick: () => {
    const r = rounds[i], got = picker.value;
    const same = r.to.size === got.size && [...r.to].every((q) => got.has(q));
    if (!same) { say.textContent = pick(MSG.subsetWrong, lang); return; }
    done.append(el('li', {}, el('code', {}, showSet(r.from, A.states)), ` —${r.symbol}→ `, el('code', {}, showSet(r.to, A.states)), r.isNew ? ` (${T.newState})` : ''));
    say.textContent = '✓';
    if (++i < rounds.length) show();
    else { prompt.textContent = ''; picker.el.hidden = true; check.hidden = true; api.win(pick(MSG.subsetDone, lang).replaceAll('{n}', sc.count)); }
  } }, T.check);
  show();
  return el('div', { class: 'explorer' }, nfa.el, tableBox(A, T), prompt, picker.el, el('div', { class: 'game__row' }, check, say), done);
}

// ---------- State Explosion level 2: how many reachable states? ----------
function predictCounts(T, lang, api) {
  const cases = [
    { name: { es: 'termina en 01', en: 'ends with 01', de: 'endet auf 01' }, A: parseAutomaton(ENDS_01) },
    { name: { es: 'contiene 101', en: 'contains 101', de: 'enthält 101' }, A: parseAutomaton(CONTAINS_101) },
    { name: { es: 'el 2.º símbolo desde el final es 1', en: 'the 2nd symbol from the end is 1', de: 'das 2. Symbol vom Ende ist 1' }, A: nthFromEnd(2) }
  ];
  let i = 0;
  const root = el('div', { class: 'explorer' });
  const show = () => {
    const c = cases[i];
    const field = el('input', { class: 'input automata-input', type: 'number', min: '1', max: '64', 'aria-label': T.prediction });
    const say = el('p', { class: 'game__msg', 'aria-live': 'polite' });
    const reveal = el('div', {});
    const go = el('button', { type: 'button', class: 'btn btn--primary', onclick: () => {
      const n = Number(field.value);
      if (!n) return;
      const real = subsetConstruction(c.A).count;
      reveal.replaceChildren(subsetView(c.A, T, { compact: true }));
      if (n !== real) { say.textContent = pick(MSG.countWrong, lang).replaceAll('{n}', real); return; }
      say.textContent = '✓';
      go.disabled = true;
      if (++i < cases.length) root.append(el('div', { class: 'game__row' }, el('button', { type: 'button', class: 'btn', onclick: show }, '→')));
      else api.win(pick(MSG.countDone, lang));
    } }, T.check);
    root.replaceChildren(
      el('p', { class: 'challenge__prompt' }, `${i + 1}/${cases.length} · NFA «${pick(c.name, lang)}» (${c.A.states.length} ${T.state}s). ${pick(MSG.howMany, lang)}`),
      createGraphCanvas(c.A, { label: 'NFA' }).el, tableBox(c.A, T),
      el('div', { class: 'game__row' }, field, go, say), reveal);
  };
  show();
  return root;
}

// ---------- State Explosion boss: the n-th symbol from the end ----------
function boss(T, lang, api) {
  const root = el('div', { class: 'explorer' });
  const n = 3 + Math.floor(Math.random() * 2);   // 3 or 4
  const A = nthFromEnd(n);
  const field = el('input', { class: 'input automata-input', type: 'number', min: '1', max: '256', 'aria-label': T.prediction });
  const say = el('p', { class: 'game__msg', 'aria-live': 'polite' });
  const reveal = el('div', {});
  const go = el('button', { type: 'button', class: 'btn btn--primary', onclick: () => {
    const guess = Number(field.value);
    if (!guess) return;
    const real = subsetConstruction(A).count;
    reveal.replaceChildren(subsetView(A, T, { compact: true }));
    if (guess !== real) { say.textContent = pick(MSG.bossWrong, lang).replaceAll('{n}', real); return; }
    api.win(pick(MSG.bossDone, lang).replaceAll('{n}', n).replaceAll('{k}', n + 1).replaceAll('{d}', real));
  } }, T.check);
  root.append(
    el('p', { class: 'challenge__prompt' }, pick(MSG.bossAsk, lang).replaceAll('{n}', n).replaceAll('{k}', n + 1)),
    createGraphCanvas(A, { label: 'NFA' }).el, tableBox(A, T),
    el('div', { class: 'game__row' }, field, go, say), reveal);
  return root;
}

// ---------- Subset construction, step by step (activity of post 8) ----------
export function subsetView(A, T, { compact = false } = {}) {
  const sc = subsetConstruction(A);
  const D = subsetDfa(A, sc);
  const name = (s) => showSet(s, A.states);
  const nfa = compact ? null : createGraphCanvas(A, { label: 'NFA' });
  const dfa = createGraphCanvas({ ...D, states: [D.start], delta: new Map(), finals: new Set() }, { label: 'DFA', slots: D.states, layoutFrom: D });
  const counter = el('p', { class: 'subset-counter' });
  const log = el('ol', { class: 'subset-log' });
  // frame k = after k rows of the table
  const frames = Array.from({ length: sc.rows.length + 1 }, (_, k) => k);
  const player = createStepPlayer({
    T, frames,
    render(k) {
      const rows = sc.rows.slice(0, k);
      const found = [D.start, ...rows.filter((r) => r.isNew).map((r) => name(r.to))];
      const partial = { type: 'dfa', states: D.states.filter((q) => found.includes(q)), alphabet: D.alphabet, start: D.start,
        finals: new Set(found.filter((q) => D.finals.has(q))), delta: new Map(), errors: [] };
      rows.forEach((r) => partial.delta.set(`${name(r.from)}\u0000${r.symbol}`, new Set([name(r.to)])));
      dfa.setAutomaton(partial);
      const last = rows[rows.length - 1];
      dfa.highlight({ active: new Set(last ? [name(last.to)] : [D.start]), used: last ? [{ from: name(last.from), to: name(last.to), symbol: last.symbol }] : [] });
      if (nfa) nfa.highlight({ active: last ? last.to : sc.start, used: [] });
      counter.textContent = `${T.subsets}: ${found.length} · ${T.pending}: ${found.length - Math.floor(k / A.alphabet.length)}`;
      log.replaceChildren(...rows.map((r) => el('li', { class: r.isNew ? 'is-new' : null },
        el('code', {}, name(r.from)), ` —${r.symbol}→ `, el('code', {}, name(r.to)), r.isNew ? ` ✦ ${T.newState}` : '')));
    },
    describe(k) {
      if (!k) return `${T.start} ${name(sc.start)}`;
      const r = sc.rows[k - 1];
      return `${name(r.from)} ${T.read.toLowerCase()} ${r.symbol} → ${name(r.to)}${r.isNew ? ` (${T.newState})` : ''}`;
    }
  });
  if (compact) player.go(frames.length - 1);
  return el('div', { class: `subset-view${compact ? ' subset-view--compact' : ''}` },
    el('div', { class: 'subset-view__pair' }, nfa ? nfa.el : null, nfa ? tableBox(A, T) : null, dfa.el),
    counter, player.el, el('details', { class: 'automata-details', open: compact ? null : true }, el('summary', {}, T.table), log));
}

// ---------- Automata used by the levels ----------
const CONTAINS_101 = `tipo: nfa
alfabeto: 0 1
inicio: s
finales: f
s 0 s
s 1 s a
a 0 b
b 1 f
f 0 f
f 1 f`;

const WITH_EPS = `tipo: nfa
alfabeto: a b
inicio: p
finales: s
p a p
p ε q
q b r
r a s
r b q
s ε p`;

const ENDS_01 = `tipo: nfa
alfabeto: 0 1
inicio: q0
finales: q2
q0 0 q0 q1
q0 1 q0
q1 1 q2`;

const LOCK_START = `tipo: dfa
alfabeto: 0 1
inicio: r0
finales: r0
// r0 = el resto es 0, r1 = el resto es 1, r2 = el resto es 2
r0 0 r0
r0 1 r1
`;

const NFA_START = `tipo: nfa
alfabeto: 0 1
inicio: s
finales: f
s 0 s
s 1 s
`;

// The house of DFA Escape: rooms are states, doors are the symbols a and b
function houseText(lang) {
  const R = {
    es: ['entrada', 'pasillo', 'cocina', 'biblio', 'sotano', 'jardin', 'salida'],
    en: ['hall', 'corridor', 'kitchen', 'library', 'cellar', 'garden', 'exit'],
    de: ['Flur', 'Gang', 'Küche', 'Bücherei', 'Keller', 'Garten', 'Ausgang']
  }[lang] || [];
  const [hall, corridor, kitchen, library, cellar, garden, exit] = R.length ? R : ['entrada', 'pasillo', 'cocina', 'biblio', 'sotano', 'jardin', 'salida'];
  return `tipo: dfa
alfabeto: a b
inicio: ${hall}
finales: ${exit}
${hall} a ${corridor}
${hall} b ${kitchen}
${corridor} a ${kitchen}
${corridor} b ${library}
${kitchen} a ${cellar}
${kitchen} b ${hall}
${library} a ${hall}
${library} b ${garden}
${garden} a ${exit}
${garden} b ${corridor}
${cellar} a ${cellar}
${cellar} b ${cellar}
${exit} a ${exit}
${exit} b ${exit}`;
}

// ---------- Texts of the levels ----------
const LEVELS = {
  escape1: { es: 'Cada cuarto es un estado y cada puerta lleva una letra. Escribe una cadena de puertas (con a y b) que te saque por la salida.', en: 'Each room is a state and each door has a letter. Type a string of doors (with a and b) that gets you to the exit.', de: 'Jeder Raum ist ein Zustand, jede Tür hat einen Buchstaben. Schreib eine Folge von Türen (mit a und b), die dich zum Ausgang bringt.' },
  escape1hint: { es: 'Mira el diagrama: sigue las flechas desde la flecha de inicio hasta el cuarto con doble círculo. Cuidado con el sótano.', en: 'Look at the diagram: follow the arrows from the start arrow to the room with a double circle. Beware of the cellar.', de: 'Schau aufs Diagramm: folge den Pfeilen vom Startpfeil bis zum Raum mit Doppelkreis. Vorsicht vor dem Keller.' },
  escape2: { es: 'Ahora encuentra la salida más corta posible.', en: 'Now find the shortest possible way out.', de: 'Finde jetzt den kürzesten Weg nach draußen.' },
  escape2hint: { es: 'Una búsqueda en anchura (BFS) prueba primero todos los caminos de 1 puerta, luego los de 2… El primero que llega es el más corto.', en: 'A breadth-first search (BFS) tries all paths of 1 door first, then 2… The first one that arrives is the shortest.', de: 'Eine Breitensuche (BFS) probiert erst alle Wege mit 1 Tür, dann mit 2 … Der erste, der ankommt, ist der kürzeste.' },
  escape3: { es: 'Construye el DFA que abra exactamente con los binarios múltiplos de 3 (0, 11, 110, 1001…). Completa las flechas que faltan.', en: 'Build the DFA that opens exactly for binary multiples of 3 (0, 11, 110, 1001…). Fill in the missing arrows.', de: 'Bau den DFA, der genau bei binären Vielfachen von 3 öffnet (0, 11, 110, 1001 …). Ergänze die fehlenden Pfeile.' },
  escape3hint: { es: 'Cada estado es un resto (0, 1 o 2). Leer un bit b convierte el resto r en (2r + b) mod 3. Ejemplo: desde r1, leer 0 da 2·1 + 0 = 2 → r2.', en: 'Each state is a remainder (0, 1 or 2). Reading a bit b turns remainder r into (2r + b) mod 3. Example: from r1, reading 0 gives 2·1 + 0 = 2 → r2.', de: 'Jeder Zustand ist ein Rest (0, 1 oder 2). Ein Bit b macht aus Rest r den Rest (2r + b) mod 3. Beispiel: von r1 mit 0 kommt 2·1 + 0 = 2 → r2.' },
  clone1: { es: 'NFA para «contiene 101». Tras cada símbolo, marca qué estados siguen vivos. Al final, di si algún clon llegó a la meta.', en: 'NFA for "contains 101". After each symbol, mark which states are still alive. At the end, say whether any clone reached the goal.', de: 'NFA für „enthält 101". Markiere nach jedem Symbol, welche Zustände noch leben. Sag am Ende, ob ein Klon das Ziel erreicht hat.' },
  clone1hint: { es: 'Mira cada estado activo por separado: ¿a dónde lo llevan sus flechas con ese símbolo? Si no tiene flecha, ese clon muere. Junta todos los destinos.', en: 'Look at each active state separately: where do its arrows with that symbol go? If it has none, that clone dies. Put all the destinations together.', de: 'Schau jeden aktiven Zustand einzeln an: wohin führen seine Pfeile mit diesem Symbol? Hat er keinen, stirbt der Klon. Sammle alle Ziele.' },
  clone2: { es: 'Ahora hay flechas ε: crean clones sin leer nada. Marca también los estados del inicio.', en: 'Now there are ε arrows: they create clones without reading anything. Also mark the starting states.', de: 'Jetzt gibt es ε-Pfeile: sie erzeugen Klone, ohne etwas zu lesen. Markiere auch die Startzustände.' },
  clone2hint: { es: 'Después de mover los clones con el símbolo, sigue todas las flechas ε desde los estados a los que llegaste (y desde los nuevos, otra vez). Eso es el cierre ε.', en: 'After moving the clones with the symbol, follow every ε arrow from the states you reached (and from the new ones, again). That is the ε-closure.', de: 'Nachdem die Klone mit dem Symbol gezogen sind, folge allen ε-Pfeilen von den erreichten Zuständen (und von den neuen, wieder). Das ist der ε-Abschluss.' },
  clone3: { es: 'Diseña el NFA más pequeño para «contiene 101». Se prueba con todas las cadenas de hasta 8 símbolos. ¿Lo logras con 4 estados?', en: 'Design the smallest NFA for "contains 101". It is tested with every string up to 8 symbols. Can you do it with 4 states?', de: 'Entwirf den kleinsten NFA für „enthält 101". Getestet wird mit allen Wörtern bis 8 Symbole. Schaffst du es mit 4 Zuständen?' },
  clone3hint: { es: 's se queda leyendo cualquier cosa; con un 1 un clon «apuesta» que ahí empieza el 101. Cada estado siguiente espera el próximo símbolo. La meta acepta todo lo que venga después.', en: 's keeps reading anything; with a 1 a clone "bets" that 101 starts there. Each next state waits for the next symbol. The goal accepts anything that comes after.', de: 's liest einfach alles; bei einer 1 „wettet" ein Klon, dass dort 101 beginnt. Jeder nächste Zustand wartet aufs nächste Symbol. Das Ziel akzeptiert alles danach.' },
  boom1: { es: 'Construcción de subconjuntos: para cada estado del DFA (un conjunto de estados del NFA) y cada símbolo, predice el siguiente subconjunto.', en: 'Subset construction: for each DFA state (a set of NFA states) and each symbol, predict the next subset.', de: 'Teilmengenkonstruktion: sag für jeden DFA-Zustand (eine Menge von NFA-Zuständen) und jedes Symbol die nächste Teilmenge voraus.' },
  boom1hint: { es: 'Es lo mismo que en Clone Maze: junta a dónde va cada estado del conjunto con ese símbolo.', en: 'It is the same as in Clone Maze: put together where each state of the set goes with that symbol.', de: 'Wie bei Clone Maze: sammle, wohin jeder Zustand der Menge mit diesem Symbol geht.' },
  boom2: { es: 'Predice cuántos estados alcanzables tendrá el DFA de cada NFA. Después verás la construcción.', en: 'Predict how many reachable states the DFA of each NFA will have. Then you will see the construction.', de: 'Sag voraus, wie viele erreichbare Zustände der DFA jedes NFA hat. Danach siehst du die Konstruktion.' },
  boom2hint: { es: 'El máximo es 2ᵏ (k = estados del NFA), pero solo cuentan los subconjuntos a los que se llega desde el inicio.', en: 'The maximum is 2ᵏ (k = NFA states), but only the subsets you can reach from the start count.', de: 'Das Maximum ist 2ᵏ (k = NFA-Zustände), aber nur die vom Start erreichbaren Teilmengen zählen.' },
  boom3: { es: '«El n-ésimo símbolo desde el final es 1». Al NFA le bastan n + 1 estados. ¿Y al DFA?', en: '"The n-th symbol from the end is 1". The NFA needs only n + 1 states. And the DFA?', de: '„Das n-te Symbol vom Ende ist 1". Dem NFA reichen n + 1 Zustände. Und dem DFA?' },
  boom3hint: { es: 'El DFA no puede adivinar cuándo termina la cadena: tiene que recordar los últimos n símbolos. ¿Cuántas combinaciones de n bits hay?', en: 'The DFA can\'t guess when the string ends: it has to remember the last n symbols. How many combinations of n bits are there?', de: 'Der DFA kann nicht raten, wann das Wort endet: er muss sich die letzten n Symbole merken. Wie viele Kombinationen von n Bits gibt es?' }
};

const MSG = {
  onlyDoors: { es: 'Solo hay puertas a y b.', en: 'There are only doors a and b.', de: 'Es gibt nur die Türen a und b.' },
  stuck: { es: 'Esa cadena no te saca: mira en qué cuarto acabaste.', en: 'That string doesn\'t get you out: look at the room where you ended.', de: 'Dieses Wort bringt dich nicht raus: schau, in welchem Raum du gelandet bist.' },
  shorter: { es: 'Sales, pero hay un camino más corto.', en: 'You get out, but there is a shorter way.', de: 'Du kommst raus, aber es gibt einen kürzeren Weg.' },
  out: { es: '¡Saliste con «{w}»!', en: 'You got out with "{w}"!', de: 'Du bist mit „{w}" rausgekommen!' },
  shortest: { es: '«{w}» es el camino más corto. Eso es lo que encuentra una BFS.', en: '"{w}" is the shortest way. That\'s what a BFS finds.', de: '„{w}" ist der kürzeste Weg. Genau das findet eine BFS.' },
  lockAccepts: { es: 'Tu DFA abre con {w} (= {n}), pero {n} no es múltiplo de 3.', en: 'Your DFA opens with {w} (= {n}), but {n} is not a multiple of 3.', de: 'Dein DFA öffnet bei {w} (= {n}), aber {n} ist kein Vielfaches von 3.' },
  lockRejects: { es: 'Tu DFA no abre con {w} (= {n}), y {n} sí es múltiplo de 3.', en: 'Your DFA doesn\'t open with {w} (= {n}), and {n} is a multiple of 3.', de: 'Dein DFA öffnet bei {w} (= {n}) nicht, obwohl {n} ein Vielfaches von 3 ist.' },
  lockPerfect: { es: '¡Cerradura perfecta con {k} estados! Cada estado es un resto.', en: 'Perfect lock with {k} states! Each state is a remainder.', de: 'Perfektes Schloss mit {k} Zuständen! Jeder Zustand ist ein Rest.' },
  lockOk: { es: 'Funciona con {k} estados. ¿Te atreves con solo 3?', en: 'It works with {k} states. Can you do it with only 3?', de: 'Es klappt mit {k} Zuständen. Schaffst du es mit nur 3?' },
  clonesWrong: { es: 'No es ese conjunto. Revisa cada clon por separado.', en: 'That\'s not the set. Check each clone separately.', de: 'Das ist nicht die Menge. Prüf jeden Klon einzeln.' },
  reachWrong: { es: 'Mira los estados activos del final: ¿alguno tiene doble círculo?', en: 'Look at the final active states: does any have a double circle?', de: 'Schau die aktiven Zustände am Ende an: hat einer einen Doppelkreis?' },
  clonesDone: { es: 'Seguiste a todos los clones de «{w}» (errores: {m}).', en: 'You followed every clone of "{w}" (mistakes: {m}).', de: 'Du hast alle Klone von „{w}" verfolgt (Fehler: {m}).' },
  nfaAccepts: { es: 'Tu NFA acepta «{w}», que no contiene 101.', en: 'Your NFA accepts "{w}", which doesn\'t contain 101.', de: 'Dein NFA akzeptiert „{w}", das kein 101 enthält.' },
  nfaRejects: { es: 'Tu NFA rechaza «{w}», que sí contiene 101.', en: 'Your NFA rejects "{w}", which contains 101.', de: 'Dein NFA verwirft „{w}", das 101 enthält.' },
  nfaPerfect: { es: '¡NFA mínimo con {k} estados! Su DFA tiene {d} estados alcanzables.', en: 'Minimal NFA with {k} states! Its DFA has {d} reachable states.', de: 'Minimaler NFA mit {k} Zuständen! Sein DFA hat {d} erreichbare Zustände.' },
  nfaOk: { es: 'Funciona con {k} estados (su DFA: {d}). ¿Puedes con 4?', en: 'It works with {k} states (its DFA: {d}). Can you do it with 4?', de: 'Es klappt mit {k} Zuständen (sein DFA: {d}). Schaffst du es mit 4?' },
  subsetWrong: { es: 'Ese no es el siguiente subconjunto. Revisa a dónde va cada estado.', en: 'That\'s not the next subset. Check where each state goes.', de: 'Das ist nicht die nächste Teilmenge. Prüf, wohin jeder Zustand geht.' },
  subsetDone: { es: '¡Bien! Siguiendo así hasta vaciar los pendientes, el DFA completo tiene {n} estados.', en: 'Nice! Going on until nothing is pending, the full DFA has {n} states.', de: 'Gut! Macht man weiter, bis nichts mehr offen ist, hat der ganze DFA {n} Zustände.' },
  howMany: { es: '¿Cuántos estados alcanzables tendrá su DFA?', en: 'How many reachable states will its DFA have?', de: 'Wie viele erreichbare Zustände hat sein DFA?' },
  countWrong: { es: 'Eran {n}. Mira la construcción e inténtalo otra vez.', en: 'It was {n}. Look at the construction and try again.', de: 'Es waren {n}. Schau dir die Konstruktion an und versuch es nochmal.' },
  countDone: { es: 'Acertaste los tres. A veces se generan muchos menos de 2ᵏ subconjuntos.', en: 'You got all three. Sometimes far fewer than 2ᵏ subsets are generated.', de: 'Alle drei richtig. Oft entstehen viel weniger als 2ᵏ Teilmengen.' },
  bossAsk: { es: 'Con n = {n}, el NFA tiene {k} estados. ¿Cuántos estados alcanzables tendrá su DFA?', en: 'With n = {n}, the NFA has {k} states. How many reachable states will its DFA have?', de: 'Mit n = {n} hat der NFA {k} Zustände. Wie viele erreichbare Zustände hat sein DFA?' },
  bossWrong: { es: 'Fueron {n}. Pista: es una potencia de 2.', en: 'It was {n}. Hint: it is a power of 2.', de: 'Es waren {n}. Tipp: es ist eine Zweierpotenz.' },
  bossDone: { es: '¡Jefe vencido! {k} estados en el NFA, {d} = 2^{n} en el DFA: tiene que recordar los últimos {n} símbolos.', en: 'Boss defeated! {k} states in the NFA, {d} = 2^{n} in the DFA: it has to remember the last {n} symbols.', de: 'Endgegner besiegt! {k} Zustände im NFA, {d} = 2^{n} im DFA: er muss sich die letzten {n} Symbole merken.' }
};

