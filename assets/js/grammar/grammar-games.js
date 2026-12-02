// grammar-games.js — batch 3 of the Sipser games (posts 11, 12 and 13).
//
//   ```gramatica        activity of post 11: derive a string by choosing rules; the tree grows
//     objetivo: aabb    (optional) the string to reach
//     S → aSb | ε       the grammar (one variable per line)
//   ```grammar-garden   Grammar Garden (post 11)  — empty block
//   ```arboles          activity of post 12: every tree of a string and its value
//     cadena: a+a×a     (optional)
//     E → E+E | E×E | a
//   ```twin-trees       Twin Trees (post 12)      — empty block
//   ```pila             activity of post 13: a pushdown automaton step by step, with the stack as plates
//     cadena: 0011      (optional) + the PDA (see pda.js)
//   ```stack-chef       Stack Chef (post 13)      — empty block
import { el } from '../data.js';
import { createChallenge } from '../automata/challenge-runner.js';
import { createStepPlayer } from '../automata/step-player.js';
import { createGraphCanvas } from '../automata/graph-canvas.js';
import { texts } from '../automata/texts.js';
import { parseGrammar, parseTrees, accepts, allStrings, sameTree, evaluate, isVar, EPS } from './grammar.js';
import { parsePda, runPda, pdaAsAutomaton, ruleLabel } from './pda.js';
import { createTreeView, leftmostBud, formOf, firstDiff } from './tree-view.js';

export const GRAMMAR_LEVEL_COUNT = { 'grammar-garden': 3, 'twin-trees': 3, 'stack-chef': 3 };

const box = (title, ...children) => el('div', { class: 'game no-hl' }, el('p', { class: 'game__title' }, title), ...children);
const fill = (text, vars) => Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), text);
const randomOf = (list) => list[Math.floor(Math.random() * list.length)];
const show = (w) => (w === '' ? EPS : w);
const option = (src, names) => new RegExp(`^(${names})\\s*:\\s*(.*)$`, 'im').exec(src)?.[2]?.trim();
const withoutOptions = (src, names) => src.split('\n').filter((l) => !new RegExp(`^\\s*(${names})\\s*:`, 'i').test(l)).join('\n');

export const GRAMMAR_GAMES = {
  // ---------- Post 11: derive by choosing rules ----------
  gramatica(src, key, lang) {
    const W = words(lang);
    const G = parseGrammar(withoutOptions(src, 'objetivo|target|ziel'));
    if (!G.start) return null;
    const target = option(src, 'objetivo|target|ziel') ?? null;
    return box(W.deriveTitle, deriver(G, target, W, null).el);
  },

  // ---------- Post 11: Grammar Garden ----------
  'grammar-garden'(src, key, lang) {
    const T = texts(lang), W = words(lang);
    const grow = (grammar, targets) => (area, api) => {
      const target = randomOf(targets);
      area.append(deriver(parseGrammar(grammar), target, W, () => api.win(fill(W.gardenWin, { w: show(target) }))).el);
    };
    return createChallenge({
      title: 'Grammar Garden', key, T, lang,
      levels: [
        { goal: L.garden1, hint: L.gardenHint1, mount: grow('S → 0S0 | 1S1 | 0 | 1 | ε', ['0110', '10101', '1001', '01010', '110011']) },
        { goal: L.garden2, hint: L.gardenHint2, mount: grow('S → (S) | SS | ε', ['(())', '()()', '(()())', '(())()']) },
        { goal: L.garden3, hint: L.gardenHint3, mount: (area, api) => area.append(grammarTask({
          start: 'E → ', W, T,
          good: ['a', 'a+a', 'a×a', '(a)', 'a+a×a', '(a+a)×a'], bad: ['', '+', 'a+', 'aa', '(a', 'a×+a', ')a('],
          check(G) {
            const ref = parseGrammar('E → E+T | T\nT → T×F | F\nF → (E) | a');
            for (const w of allStrings(['a', '+', '×', '(', ')'], 5)) {
              if (accepts(G, w) !== accepts(ref, w)) return fill(accepts(ref, w) ? W.missing : W.extra, { w: show(w) });
            }
            return null;
          },
          onWin: () => api.win(W.gardenWin3), api
        })) }
      ]
    });
  },

  // ---------- Post 12: every tree of a string ----------
  arboles(src, key, lang) {
    const W = words(lang);
    const G = parseGrammar(withoutOptions(src, 'cadena|string|wort'));
    if (!G.start) return null;
    const field = el('input', { class: 'input automata-input', value: option(src, 'cadena|string|wort') || 'a+a×a', 'aria-label': W.string, autocomplete: 'off', spellcheck: 'false' });
    const keys = keyboard([...G.terminals], (s) => { field.value += s; draw(); });
    const out = el('div', { class: 'twin-trees' });
    const say = el('p', { class: 'automata-verdict', 'aria-live': 'polite' });
    const draw = () => {
      const trees = parseTrees(G, field.value.replace(/\s+/g, ''), 4);
      say.textContent = !trees.length ? W.notInLanguage : trees.length === 1 ? W.oneTree : fill(W.manyTrees, { n: trees.length >= 4 ? '4+' : trees.length });
      say.className = `automata-verdict${trees.length > 1 ? ' is-no' : trees.length ? ' is-yes' : ''}`;
      const diff = trees.length > 1 ? firstDiff(trees[0], trees[1]) : null;
      out.replaceChildren(...trees.map((t, i) => {
        const view = createTreeView({ label: `${W.tree} ${i + 1}` });
        view.draw(t, { diff: diff ? (i === 0 ? diff.a : i === 1 ? diff.b : null) : null });
        const v = evaluate(t, 2);
        return el('figure', { class: 'twin' }, view.el, el('figcaption', {}, `${W.tree} ${i + 1}`, v !== null && G.terminals.has('a') ? ` · a = 2 → ${v}` : ''));
      }));
    };
    field.addEventListener('input', draw);
    draw();
    return box(W.treesTitle, el('div', { class: 'game__row' }, field, el('button', { type: 'button', class: 'btn', onclick: () => { field.value = ''; draw(); } }, W.clear)), keys, say, out);
  },

  // ---------- Post 12: Twin Trees ----------
  'twin-trees'(src, key, lang) {
    const T = texts(lang), W = words(lang);
    const twins = (grammar, word, withValue) => (area, api) => {
      const G = parseGrammar(grammar);
      const [first] = parseTrees(G, word, 1);
      const shown = createTreeView({ label: `${W.tree} 1` });
      shown.draw(first);
      const result = el('div', {});
      const d = deriver(G, word, W, (built) => {
        if (sameTree(built, first)) return api.say(W.sameTree);
        const diff = firstDiff(first, built);
        const a = createTreeView({ label: `${W.tree} 1` }), b = createTreeView({ label: `${W.tree} 2` });
        a.draw(first, { diff: diff?.a });
        b.draw(built, { diff: diff?.b });
        const val = (t) => (withValue ? ` · a = 2 → ${evaluate(t, 2)}` : '');
        result.replaceChildren(el('div', { class: 'twin-trees' },
          el('figure', { class: 'twin' }, a.el, el('figcaption', {}, `${W.tree} 1${val(first)}`)),
          el('figure', { class: 'twin' }, b.el, el('figcaption', {}, `${W.tree} 2${val(built)}`))));
        api.win(withValue ? W.twinWinValue : W.twinWinElse);
      });
      area.append(el('p', { class: 'challenge__prompt' }, fill(W.oneOfThem, { w: word })),
        el('figure', { class: 'twin' }, shown.el, el('figcaption', {}, `${W.tree} 1${withValue ? ` · a = 2 → ${evaluate(first, 2)}` : ''}`)),
        el('p', { class: 'challenge__prompt' }, W.buildOther), d.el, result);
    };
    return createChallenge({
      title: 'Twin Trees', key, T, lang,
      levels: [
        { goal: L.twin1, hint: L.twinHint1, mount: twins('E → E+E | E×E | a', 'a+a×a', true) },
        { goal: L.twin2, hint: L.twinHint2, mount: twins('S → iSeS | iS | x', 'iixex', false) },
        { goal: L.twin3, hint: L.twinHint3, mount: (area, api) => area.append(grammarTask({
          start: 'E → E+E | E×E | (E) | a', W, T,
          good: ['a', 'a+a', 'a×a', '(a)', 'a+a×a', '(a+a)×a'], bad: ['', '+', 'aa', 'a+', '(a'],
          check(G) {
            const ref = parseGrammar('E → E+E | E×E | (E) | a');
            for (const w of allStrings(['a', '+', '×', '(', ')'], 5)) {
              if (accepts(G, w) !== accepts(ref, w)) return fill(accepts(ref, w) ? W.missing : W.extra, { w: show(w) });
              if (accepts(ref, w) && parseTrees(G, w, 2).length > 1) return fill(W.stillAmbiguous, { w });
            }
            for (const w of ['a+a+a', 'a×a×a', 'a+a×a+a', '(a+a)×a+a']) if (parseTrees(G, w, 2).length > 1) return fill(W.stillAmbiguous, { w });
            for (const w of ['a+a×a', 'a×a+a']) {
              const [t] = parseTrees(G, w, 1);
              if (evaluate(t, 2) !== 6) return fill(W.wrongPrecedence, { w, v: evaluate(t, 2) });
            }
            return null;
          },
          onWin: () => api.win(W.twinWin3), api
        })) }
      ]
    });
  },

  // ---------- Post 13: a PDA step by step ----------
  pila(src, key, lang) {
    const W = words(lang), T = texts(lang);
    const P = parsePda(withoutOptions(src, 'cadena|string|wort'));
    if (!P.start) return null;
    const runner = pdaRunner(P, option(src, 'cadena|string|wort') || '0011', W, T);
    return box(W.pdaTitle, createGraphCanvas(pdaAsAutomaton(P), { label: 'PDA' }).el, rulesList(P, W), runner.el);
  },

  // ---------- Post 13: Stack Chef ----------
  'stack-chef'(src, key, lang) {
    const T = texts(lang), W = words(lang);
    const level = ({ skeleton, alphabet, maxLen, want, sample }) => (area, api) => {
      const ed = el('textarea', { class: 'automata-editor', rows: '10', spellcheck: 'false', 'aria-label': W.pdaEditor });
      ed.value = skeleton;
      const problems = el('p', { class: 'automata-problems', 'aria-live': 'polite' });
      const graph = el('div', {}), list = el('div', {});
      const runBox = el('div', {});
      const field = el('input', { class: 'input automata-input', value: sample, 'aria-label': W.string, autocomplete: 'off', spellcheck: 'false' });
      let P = null;
      const update = () => {
        P = parsePda(ed.value);
        problems.textContent = P.errors.length ? fill(W.pdaLine, { n: P.errors[0].line }) : '';
        graph.replaceChildren(P.states.length ? createGraphCanvas(pdaAsAutomaton(P), { label: 'PDA' }).el : '');
        list.replaceChildren(rulesList(P, W));
      };
      const watch = () => { if (P && P.start) runBox.replaceChildren(pdaRunner(P, field.value.trim(), W, T, { input: false }).el); };
      ed.addEventListener('input', update);
      update();
      const check = el('button', { type: 'button', class: 'btn btn--primary', onclick: () => {
        if (!P || P.errors.length) return api.say(problems.textContent || W.pdaEmpty);
        for (const w of allStrings(alphabet, maxLen)) {
          if (runPda(P, w).accepted !== want(w)) {
            field.value = w;
            watch();
            return api.say(fill(want(w) ? W.pdaRejects : W.pdaAccepts, { w: show(w) }));
          }
        }
        api.win(fill(W.pdaWin, { n: maxLen }));
      } }, T.check);
      area.append(el('label', { class: 'automata-edit__label' }, W.pdaEditor, ed), el('p', { class: 'automata-help' }, W.pdaHelp), problems,
        graph, list,
        el('div', { class: 'game__row' }, field, el('button', { type: 'button', class: 'btn', onclick: watch }, W.watch), check), runBox);
    };
    return createChallenge({
      title: 'Stack Chef', key, T, lang,
      levels: [
        { goal: L.chef1, hint: L.chefHint1, mount: level({ alphabet: ['0', '1'], maxLen: 8, sample: '0011',
          want: (w) => w.length % 2 === 0 && w === '0'.repeat(w.length / 2) + '1'.repeat(w.length / 2),
          skeleton: 'inicio: q0\nfinales: q3\nq0 ε ε → q1 $\n' }) },
        { goal: L.chef2, hint: L.chefHint2, mount: level({ alphabet: ['(', ')', '[', ']'], maxLen: 6, sample: '([])',
          want: balanced,
          skeleton: 'inicio: q0\nfinales: q2\nq0 ε ε → q1 $\n' }) },
        { goal: L.chef3, hint: L.chefHint3, mount: level({ alphabet: ['0', '1'], maxLen: 8, sample: '0110',
          want: (w) => w.length % 2 === 0 && w === [...w].reverse().join(''),
          skeleton: 'inicio: p\nfinales: f\np ε ε → q $\n' }) }
      ]
    });
  }
};

const balanced = (w) => {
  const stack = [];
  for (const c of w) {
    if (c === '(' || c === '[') stack.push(c);
    else if (stack.pop() !== (c === ')' ? '(' : '[')) return false;
  }
  return !stack.length;
};

// ---------- Derive by choosing rules (the tree grows) ----------
// onDone(tree) is called when there are no buds left and the leaves spell the target.
function deriver(G, target, W, onDone) {
  const view = createTreeView({ label: W.tree });
  const steps = el('ol', { class: 'derivation' });
  const rulesRow = el('div', { class: 'rule-buttons', role: 'group', 'aria-label': W.rules });
  const say = el('p', { class: 'game__msg', 'aria-live': 'polite' });
  const history = [];
  let tree;
  const reset = () => { tree = { sym: G.start, children: [] }; history.length = 0; redraw(); };
  const redraw = () => {
    const bud = leftmostBud(tree);
    view.draw(tree, { next: bud });
    const forms = [G.start, ...history.map((h) => h.form)];
    steps.replaceChildren(...forms.map((f) => el('li', {}, el('code', {}, show(f)))));
    rulesRow.replaceChildren(...(bud ? (G.rules.get(bud.sym) || []).map((rhs) => el('button', {
      type: 'button', class: 'btn rule-btn', onclick: () => expand(bud, rhs)
    }, `${bud.sym} → ${rhs.join('') || EPS}`)) : []));
    const form = formOf(tree);
    if (!bud) {
      if (target === null) { say.textContent = fill(W.produced, { w: show(form) }); return; }
      if (form === target) { say.textContent = '✓'; onDone?.(tree); } else say.textContent = fill(W.notTarget, { w: show(form) });
      return;
    }
    // a hint when the garden can no longer give the target
    if (target !== null) {
      const prefix = form.slice(0, [...form].findIndex((s) => isVar(s)));
      const terminals = [...form].filter((s) => !isVar(s)).length;
      say.textContent = !target.startsWith(prefix) || terminals > target.length ? W.deadEnd : fill(W.goal, { w: show(target) });
    } else say.textContent = '';
  };
  const expand = (bud, rhs) => {
    bud.children = rhs.length ? rhs.map((s) => ({ sym: s, children: [] })) : [{ sym: EPS, children: [] }];
    history.push({ bud, form: formOf(tree) || EPS });
    redraw();
  };
  const undo = () => { const h = history.pop(); if (h) { h.bud.children = []; redraw(); } };
  reset();
  return {
    el: el('div', { class: 'deriver' }, view.el, el('p', { class: 'automata-help' }, W.chooseRule), rulesRow,
      el('div', { class: 'game__row' }, el('button', { type: 'button', class: 'btn', onclick: undo }, `↶ ${W.undo}`), el('button', { type: 'button', class: 'btn', onclick: reset }, W.restart), say),
      el('details', { class: 'automata-details', open: true }, el('summary', {}, W.derivation), steps))
  };
}

// ---------- Write your own grammar ----------
function grammarTask({ start, W, T, good, bad, check, onWin, api }) {
  const ed = el('textarea', { class: 'automata-editor', rows: '6', spellcheck: 'false', 'aria-label': W.grammarEditor });
  ed.value = start;
  const goodList = el('ul', { class: 'regex-tests' }), badList = el('ul', { class: 'regex-tests' });
  const problems = el('p', { class: 'automata-problems', 'aria-live': 'polite' });
  let G = null;
  const draw = () => {
    G = parseGrammar(ed.value);
    const errs = G.errors.map((e) => (e.why === 'undefined' ? fill(W.undefinedVar, { v: e.symbol }) : fill(W.badLine, { n: e.line })));
    problems.textContent = errs[0] || '';
    const chip = (w, want) => {
      const ok = !errs.length && G.start ? accepts(G, w) === want : null;
      return el('li', { class: `regex-test${ok === null ? '' : ok ? ' is-ok' : ' is-bad'}` }, `${ok === null ? '·' : ok ? '✓' : '✗'} ${show(w)}`);
    };
    goodList.replaceChildren(...good.map((w) => chip(w, true)));
    badList.replaceChildren(...bad.map((w) => chip(w, false)));
  };
  ed.addEventListener('input', draw);
  draw();
  const check2 = el('button', { type: 'button', class: 'btn btn--primary', onclick: () => {
    if (!G?.start || problems.textContent) return api.say(problems.textContent || W.writeGrammar);
    const why = check(G);
    if (why) return api.say(why);
    onWin();
  } }, T.check);
  return el('div', {},
    el('div', { class: 'regex-columns' },
      el('div', {}, el('p', { class: 'regex-col-title' }, W.mustGenerate), goodList),
      el('div', {}, el('p', { class: 'regex-col-title' }, W.mustNot), badList)),
    el('label', { class: 'automata-edit__label' }, W.grammarEditor, ed),
    el('p', { class: 'automata-help' }, W.grammarHelp), keyboard(['→', '|', 'ε', '×'], (s) => insertAt(ed, s, draw)),
    problems, el('div', { class: 'game__row' }, check2));
}

function insertAt(field, s, after) {
  const a = field.selectionStart ?? field.value.length, b = field.selectionEnd ?? a;
  field.value = field.value.slice(0, a) + s + field.value.slice(b);
  field.focus();
  field.setSelectionRange(a + s.length, a + s.length);
  after?.();
}
const keyboard = (symbols, onPick) => el('div', { class: 'regex-keys' }, symbols.map((s) => el('button', { type: 'button', class: 'btn regex-key', onclick: () => onPick(s) }, s)));

// ---------- PDA pieces ----------
function rulesList(P, W) {
  return el('details', { class: 'automata-details', open: true }, el('summary', {}, W.pdaRules),
    el('div', { class: 'table-wrap automata-table' }, el('table', {},
      el('thead', {}, el('tr', {}, [W.from, W.reads, W.pops, W.to, W.pushes].map((h) => el('th', { scope: 'col' }, h)))),
      el('tbody', {}, P.rules.map((r) => el('tr', {}, [r.from, r.read || EPS, r.pop || EPS, r.to, r.push || EPS].map((c) => el('td', {}, c))))))));
}

function pdaRunner(P, word, W, T, { input = true } = {}) {
  const plates = el('div', { class: 'plates', role: 'img' });
  const config = el('p', { class: 'pda-config' });
  const verdict = el('p', { class: 'automata-verdict' });
  const tapeEl = el('div', { class: 'tape' });
  let result = runPda(P, word);
  const player = createStepPlayer({
    T, frames: result.path,
    render(c, i) {
      const last = i === result.path.length - 1;
      plates.replaceChildren(...(c.stack ? [...c.stack].map((s, k) => el('span', { class: `plate${k === 0 ? ' is-top' : ''}` }, s)) : [el('span', { class: 'plate is-empty' }, W.emptyStack)]));
      plates.setAttribute('aria-label', `${W.stack}: ${c.stack || W.emptyStack}`);
      tapeEl.replaceChildren(...[...c.read].map((s, n) => el('span', { class: `tape__cell is-read${n === c.read.length - 1 ? ' is-now' : ''}` }, s)),
        ...[...c.rest].map((s) => el('span', { class: 'tape__cell' }, s)));
      config.replaceChildren(`(${c.state}, `, el('code', {}, show(c.rest)), `, `, el('code', {}, c.stack || EPS), ')');
      verdict.textContent = last ? (result.accepted ? T.accept : `${T.reject}${result.path.length > 1 ? ` · ${W.furthest}` : ''}`) : '';
      verdict.className = `automata-verdict${last ? (result.accepted ? ' is-yes' : ' is-no') : ''}`;
    },
    describe(c) {
      if (!c.rule) return `${T.start} ${c.state}`;
      return fill(W.pdaStep, { q: c.state, r: ruleLabel(c.rule) });
    }
  });
  const field = el('input', { class: 'input automata-input', value: word, 'aria-label': W.string, autocomplete: 'off', spellcheck: 'false' });
  const run = () => { result = runPda(P, field.value.trim()); player.setFrames(result.path); player.play(); };
  return {
    el: el('div', { class: 'pda-runner' },
      input ? el('div', { class: 'game__row' }, field, el('button', { type: 'button', class: 'btn btn--primary', onclick: run }, T.run)) : null,
      tapeEl, el('div', { class: 'pda-stage' }, el('div', {}, el('p', { class: 'regex-col-title' }, W.stack), plates), el('div', {}, el('p', { class: 'regex-col-title' }, W.configuration), config, verdict)),
      player.el)
  };
}

// ---------- Level texts ----------
const L = {
  garden1: { es: 'Cultiva un árbol cuyas hojas formen la cadena objetivo. Gramática de los palíndromos: S → 0S0 | 1S1 | 0 | 1 | ε. Elige siempre la regla para el brote marcado (el de más a la izquierda).', en: 'Grow a tree whose leaves spell the target string. Palindrome grammar: S → 0S0 | 1S1 | 0 | 1 | ε. Always choose the rule for the marked bud (the leftmost one).', de: 'Lass einen Baum wachsen, dessen Blätter das Zielwort ergeben. Palindrom-Grammatik: S → 0S0 | 1S1 | 0 | 1 | ε. Wähle immer die Regel für die markierte Knospe (die linkeste).' },
  gardenHint1: { es: 'Mira el primer y el último símbolo: S → 0S0 pone un 0 a cada lado. Cuando quede uno o ninguno en medio, cierra con 0, 1 o ε.', en: 'Look at the first and last symbols: S → 0S0 puts a 0 on each side. When one or none is left in the middle, close with 0, 1 or ε.', de: 'Schau aufs erste und letzte Symbol: S → 0S0 setzt eine 0 auf jede Seite. Bleibt in der Mitte eins oder keins, schließ mit 0, 1 oder ε.' },
  garden2: { es: 'Paréntesis balanceados con S → (S) | SS | ε.', en: 'Balanced parentheses with S → (S) | SS | ε.', de: 'Ausgeglichene Klammern mit S → (S) | SS | ε.' },
  gardenHint2: { es: '¿La cadena es un solo bloque «( … )» o varios bloques seguidos? Para un bloque usa (S); para dos seguidos, SS.', en: 'Is the string one block "( … )" or several blocks in a row? For one block use (S); for two in a row, SS.', de: 'Ist das Wort ein Block „( … )" oder mehrere hintereinander? Für einen Block (S), für zwei hintereinander SS.' },
  garden3: { es: 'Escribe tu propia gramática para expresiones con a, +, × y paréntesis. Se compara con todas las cadenas de hasta 5 símbolos.', en: 'Write your own grammar for expressions with a, +, × and parentheses. It is compared with every string up to 5 symbols.', de: 'Schreib deine eigene Grammatik für Ausdrücke mit a, +, × und Klammern. Sie wird mit allen Wörtern bis 5 Symbole verglichen.' },
  gardenHint3: { es: 'Una expresión es una suma de términos, un término es un producto de factores y un factor es a o una expresión entre paréntesis. Usa una variable para cada cosa (E, T y F).', en: 'An expression is a sum of terms, a term is a product of factors, and a factor is a or an expression in parentheses. Use one variable for each (E, T and F).', de: 'Ein Ausdruck ist eine Summe von Termen, ein Term ein Produkt von Faktoren, ein Faktor a oder ein Ausdruck in Klammern. Nimm für jedes eine Variable (E, T und F).' },
  twin1: { es: 'Con E → E+E | E×E | a, la cadena a+a×a tiene dos árboles. Aquí tienes uno: construye el otro.', en: 'With E → E+E | E×E | a, the string a+a×a has two trees. Here is one: build the other.', de: 'Mit E → E+E | E×E | a hat das Wort a+a×a zwei Bäume. Hier ist einer: bau den anderen.' },
  twinHint1: { es: 'El árbol mostrado empezó con una regla. Empieza tú con la otra (E+E o E×E) y sigue hasta formar a+a×a.', en: 'The tree shown started with one rule. Start with the other one (E+E or E×E) and go on until you get a+a×a.', de: 'Der gezeigte Baum begann mit einer Regel. Fang du mit der anderen an (E+E oder E×E) und mach weiter bis a+a×a.' },
  twin2: { es: 'El «else colgante»: i = if, e = else, x = una instrucción. Con S → iSeS | iS | x, la cadena iixex tiene dos árboles. Construye el otro.', en: 'The "dangling else": i = if, e = else, x = a statement. With S → iSeS | iS | x, the string iixex has two trees. Build the other one.', de: 'Das „hängende else": i = if, e = else, x = eine Anweisung. Mit S → iSeS | iS | x hat iixex zwei Bäume. Bau den anderen.' },
  twinHint2: { es: 'La pregunta es de qué if es el else: del primero o del segundo. Si el árbol mostrado empieza con iSeS, empieza tú con iS (o al revés).', en: 'The question is which if owns the else: the first or the second. If the tree shown starts with iSeS, start with iS (or the other way round).', de: 'Die Frage ist, zu welchem if das else gehört: zum ersten oder zweiten. Beginnt der gezeigte Baum mit iSeS, beginn du mit iS (oder umgekehrt).' },
  twin3: { es: 'Reescribe la gramática ambigua para que no lo sea, con niveles de precedencia (× antes que +), sin cambiar el lenguaje.', en: 'Rewrite the ambiguous grammar so it isn\'t, with precedence levels (× before +), without changing the language.', de: 'Schreib die mehrdeutige Grammatik eindeutig um, mit Vorrangstufen (× vor +), ohne die Sprache zu ändern.' },
  twinHint3: { es: 'Como la gramática G₄ del libro: E → E+T | T, T → T×F | F, F → (E) | a. Cada nivel tiene su variable, y la recursión por la izquierda agrupa de izquierda a derecha.', en: 'Like grammar G₄ in the book: E → E+T | T, T → T×F | F, F → (E) | a. Each level has its own variable, and left recursion groups from left to right.', de: 'Wie Grammatik G₄ im Buch: E → E+T | T, T → T×F | F, F → (E) | a. Jede Stufe hat ihre Variable, Linksrekursion gruppiert von links nach rechts.' },
  chef1: { es: 'Arma las reglas de un autómata de pila para 0ⁿ1ⁿ. Se prueba con todas las cadenas de hasta 8 símbolos.', en: 'Write the rules of a pushdown automaton for 0ⁿ1ⁿ. It is tested with every string up to 8 symbols.', de: 'Schreib die Regeln eines Kellerautomaten für 0ⁿ1ⁿ. Getestet wird mit allen Wörtern bis 8 Symbole.' },
  chefHint1: { es: 'Por cada 0 apila un plato. Cuando llegue el primer 1, pasa a otro estado y quita un plato por cada 1. Si ves el $ al final, acepta.', en: 'For each 0 push a plate. When the first 1 arrives, move to another state and pop a plate for each 1. If you see the $ at the end, accept.', de: 'Leg für jede 0 einen Teller drauf. Kommt die erste 1, wechsle den Zustand und nimm für jede 1 einen Teller weg. Siehst du am Ende das $, akzeptiere.' },
  chef2: { es: 'Paréntesis y corchetes balanceados: ([]), [()()], … Cada cierre tiene que coincidir con el último que se abrió.', en: 'Balanced parentheses and brackets: ([]), [()()], … Each closing one must match the last one opened.', de: 'Ausgeglichene runde und eckige Klammern: ([]), [()()], … Jede schließende muss zur zuletzt geöffneten passen.' },
  chefHint2: { es: 'Apila lo que abre (( o [). Para cerrar, el plato de arriba tiene que ser el que corresponde: q1 ) ( → q1 ε.', en: 'Push what opens (( or [). To close, the top plate must be the matching one: q1 ) ( → q1 ε.', de: 'Leg das Öffnende drauf (( oder [). Zum Schließen muss der oberste Teller passen: q1 ) ( → q1 ε.' },
  chef3: { es: 'wwᴿ: una cadena seguida de su reverso (0110, 1001, 00). El autómata no sabe dónde está el centro: tiene que adivinarlo.', en: 'wwᴿ: a string followed by its reverse (0110, 1001, 00). The automaton doesn\'t know where the middle is: it has to guess.', de: 'wwᴿ: ein Wort, gefolgt von seiner Umkehrung (0110, 1001, 00). Der Automat weiß nicht, wo die Mitte ist: er muss raten.' },
  chefHint3: { es: 'Apila todo lo que leas. Con una flecha ε (sin leer nada) «adivina» que llegaste al centro y pasa a otro estado; allí, cada símbolo leído tiene que coincidir con el plato de arriba.', en: 'Push everything you read. With an ε arrow (reading nothing) "guess" you reached the middle and change state; there, each symbol read must match the top plate.', de: 'Leg alles Gelesene drauf. Mit einem ε-Pfeil (ohne Lesen) „rate", dass du in der Mitte bist, und wechsle den Zustand; dort muss jedes gelesene Symbol zum obersten Teller passen.' }
};

const WORDS = {
  es: {
    deriveTitle: 'deriva eligiendo reglas', tree: 'árbol', rules: 'reglas', chooseRule: 'Elige la regla para el brote marcado (el de más a la izquierda):',
    undo: 'deshacer', restart: 'empezar de nuevo', derivation: 'derivación por la izquierda', produced: 'El árbol produce «{w}».',
    notTarget: 'El árbol produce «{w}», no la cadena objetivo. Deshaz y prueba otra regla.', deadEnd: 'Por aquí ya no sale la cadena objetivo: deshaz el último paso.', goal: 'Objetivo: «{w}»',
    gardenWin: '¡Tu árbol da «{w}»!', gardenWin3: '¡Tu gramática genera exactamente las expresiones! (comparada con todas las cadenas de hasta 5 símbolos)',
    mustGenerate: 'debe generar', mustNot: 'no debe generar', grammarEditor: 'tu gramática', grammarHelp: 'Una variable por línea: E → E+T | T. Las mayúsculas son variables; ε es la cadena vacía.',
    writeGrammar: 'Escribe una gramática.', undefinedVar: 'La variable {v} no tiene reglas.', badLine: 'La línea {n} no es una regla (usa A → …).',
    missing: 'Tu gramática no genera «{w}», y debería.', extra: 'Tu gramática genera «{w}», y no debería.',
    treesTitle: 'todos los árboles de una cadena', string: 'cadena', clear: 'borrar', notInLanguage: 'La gramática no genera esa cadena.', oneTree: '✔ Un solo árbol.', manyTrees: '✘ Ambigua: {n} árboles distintos.',
    sameTree: 'Es el mismo árbol que el de arriba. Prueba con otra regla al principio.', oneOfThem: 'Uno de los árboles de «{w}»:', buildOther: 'Construye un árbol distinto para la misma cadena:',
    twinWinValue: '¡Dos árboles para la misma cadena! Por eso la gramática es ambigua: con a = 2 uno vale 6 y el otro 8.',
    twinWinElse: '¡Dos árboles! En uno el else es del primer if y en el otro del segundo. Los lenguajes de programación eligen uno (normalmente el if más cercano).',
    stillAmbiguous: '«{w}» todavía tiene dos árboles.', wrongPrecedence: 'Con a = 2, «{w}» vale {v} según tu árbol: el × tiene que ir antes que el +.',
    twinWin3: '¡Sin ambigüedad y con la precedencia correcta! Es la idea de la gramática G₄.',
    pdaTitle: 'autómata de pila paso a paso', pdaRules: 'reglas', from: 'desde', reads: 'lee', pops: 'quita', to: 'hacia', pushes: 'pone',
    stack: 'pila', emptyStack: 'vacía', configuration: 'configuración (estado, entrada, pila)', furthest: 'camino que más avanzó', pdaStep: 'Paso a {q} con {r}',
    pdaEditor: 'tus reglas (desde lee quita → hacia pone)', pdaHelp: 'Ejemplo: q1 0 ε → q1 0 (en q1, lee 0, no quita nada, apila 0). ε = nada. Se acepta en un estado final con la entrada terminada.',
    pdaLine: 'La línea {n} no se entiende: usa «q 0 ε → q 0».', pdaEmpty: 'Escribe las reglas.', watch: 'ver paso a paso',
    pdaAccepts: 'Tu autómata acepta «{w}», y no debería. Míralo abajo, paso a paso.', pdaRejects: 'Tu autómata rechaza «{w}», y debería aceptarla. Míralo abajo, paso a paso.',
    pdaWin: '¡Tu autómata acierta con todas las cadenas de hasta {n} símbolos!'
  },
  en: {
    deriveTitle: 'derive by choosing rules', tree: 'tree', rules: 'rules', chooseRule: 'Choose the rule for the marked bud (the leftmost one):',
    undo: 'undo', restart: 'start again', derivation: 'leftmost derivation', produced: 'The tree produces "{w}".',
    notTarget: 'The tree produces "{w}", not the target string. Undo and try another rule.', deadEnd: 'The target string can\'t come out this way: undo the last step.', goal: 'Target: "{w}"',
    gardenWin: 'Your tree gives "{w}"!', gardenWin3: 'Your grammar generates exactly the expressions! (compared with every string up to 5 symbols)',
    mustGenerate: 'must generate', mustNot: 'must not generate', grammarEditor: 'your grammar', grammarHelp: 'One variable per line: E → E+T | T. Uppercase letters are variables; ε is the empty string.',
    writeGrammar: 'Write a grammar.', undefinedVar: 'Variable {v} has no rules.', badLine: 'Line {n} is not a rule (use A → …).',
    missing: 'Your grammar doesn\'t generate "{w}", and it should.', extra: 'Your grammar generates "{w}", and it shouldn\'t.',
    treesTitle: 'every tree of a string', string: 'string', clear: 'clear', notInLanguage: 'The grammar doesn\'t generate that string.', oneTree: '✔ Only one tree.', manyTrees: '✘ Ambiguous: {n} different trees.',
    sameTree: 'That\'s the same tree as above. Try another rule at the beginning.', oneOfThem: 'One of the trees of "{w}":', buildOther: 'Build a different tree for the same string:',
    twinWinValue: 'Two trees for the same string! That\'s why the grammar is ambiguous: with a = 2 one is worth 6 and the other 8.',
    twinWinElse: 'Two trees! In one the else belongs to the first if, in the other to the second. Programming languages pick one (usually the nearest if).',
    stillAmbiguous: '"{w}" still has two trees.', wrongPrecedence: 'With a = 2, "{w}" is worth {v} with your tree: × must come before +.',
    twinWin3: 'No ambiguity and the right precedence! That\'s the idea of grammar G₄.',
    pdaTitle: 'pushdown automaton step by step', pdaRules: 'rules', from: 'from', reads: 'reads', pops: 'pops', to: 'to', pushes: 'pushes',
    stack: 'stack', emptyStack: 'empty', configuration: 'configuration (state, input, stack)', furthest: 'path that got furthest', pdaStep: 'Go to {q} with {r}',
    pdaEditor: 'your rules (from reads pops → to pushes)', pdaHelp: 'Example: q1 0 ε → q1 0 (in q1, read 0, pop nothing, push 0). ε = nothing. It accepts in a final state with the input finished.',
    pdaLine: 'Line {n} can\'t be read: use "q 0 ε → q 0".', pdaEmpty: 'Write the rules.', watch: 'watch step by step',
    pdaAccepts: 'Your automaton accepts "{w}", and it shouldn\'t. Watch it below, step by step.', pdaRejects: 'Your automaton rejects "{w}", and it should accept it. Watch it below, step by step.',
    pdaWin: 'Your automaton is right for every string up to {n} symbols!'
  },
  de: {
    deriveTitle: 'ableiten durch Regelwahl', tree: 'Baum', rules: 'Regeln', chooseRule: 'Wähle die Regel für die markierte Knospe (die linkeste):',
    undo: 'rückgängig', restart: 'neu anfangen', derivation: 'Linksableitung', produced: 'Der Baum ergibt „{w}".',
    notTarget: 'Der Baum ergibt „{w}", nicht das Zielwort. Mach rückgängig und probier eine andere Regel.', deadEnd: 'So kommt das Zielwort nicht mehr heraus: mach den letzten Schritt rückgängig.', goal: 'Ziel: „{w}"',
    gardenWin: 'Dein Baum ergibt „{w}"!', gardenWin3: 'Deine Grammatik erzeugt genau die Ausdrücke! (verglichen mit allen Wörtern bis 5 Symbole)',
    mustGenerate: 'muss erzeugen', mustNot: 'darf nicht erzeugen', grammarEditor: 'deine Grammatik', grammarHelp: 'Eine Variable pro Zeile: E → E+T | T. Großbuchstaben sind Variablen; ε ist das leere Wort.',
    writeGrammar: 'Schreib eine Grammatik.', undefinedVar: 'Die Variable {v} hat keine Regeln.', badLine: 'Zeile {n} ist keine Regel (nutze A → …).',
    missing: 'Deine Grammatik erzeugt „{w}" nicht, sollte es aber.', extra: 'Deine Grammatik erzeugt „{w}", sollte es aber nicht.',
    treesTitle: 'alle Bäume eines Wortes', string: 'Wort', clear: 'löschen', notInLanguage: 'Die Grammatik erzeugt dieses Wort nicht.', oneTree: '✔ Nur ein Baum.', manyTrees: '✘ Mehrdeutig: {n} verschiedene Bäume.',
    sameTree: 'Das ist derselbe Baum wie oben. Probier am Anfang eine andere Regel.', oneOfThem: 'Einer der Bäume von „{w}":', buildOther: 'Bau einen anderen Baum für dasselbe Wort:',
    twinWinValue: 'Zwei Bäume für dasselbe Wort! Deshalb ist die Grammatik mehrdeutig: mit a = 2 ist einer 6 wert und der andere 8.',
    twinWinElse: 'Zwei Bäume! In einem gehört das else zum ersten if, im anderen zum zweiten. Programmiersprachen wählen eins (meist das nächste if).',
    stillAmbiguous: '„{w}" hat noch zwei Bäume.', wrongPrecedence: 'Mit a = 2 ist „{w}" nach deinem Baum {v} wert: × muss vor + kommen.',
    twinWin3: 'Eindeutig und mit dem richtigen Vorrang! Das ist die Idee der Grammatik G₄.',
    pdaTitle: 'Kellerautomat Schritt für Schritt', pdaRules: 'Regeln', from: 'von', reads: 'liest', pops: 'nimmt', to: 'nach', pushes: 'legt',
    stack: 'Keller', emptyStack: 'leer', configuration: 'Konfiguration (Zustand, Eingabe, Keller)', furthest: 'weitester Weg', pdaStep: 'Weiter nach {q} mit {r}',
    pdaEditor: 'deine Regeln (von liest nimmt → nach legt)', pdaHelp: 'Beispiel: q1 0 ε → q1 0 (in q1, lies 0, nimm nichts, leg 0). ε = nichts. Akzeptiert wird in einem Endzustand, wenn die Eingabe zu Ende ist.',
    pdaLine: 'Zeile {n} ist unverständlich: nutze „q 0 ε → q 0".', pdaEmpty: 'Schreib die Regeln.', watch: 'Schritt für Schritt ansehen',
    pdaAccepts: 'Dein Automat akzeptiert „{w}", sollte es aber nicht. Sieh es dir unten Schritt für Schritt an.', pdaRejects: 'Dein Automat verwirft „{w}", sollte es aber akzeptieren. Sieh es dir unten Schritt für Schritt an.',
    pdaWin: 'Dein Automat liegt bei allen Wörtern bis {n} Symbole richtig!'
  }
};
const words = (lang) => WORDS[lang] || WORDS.es;
