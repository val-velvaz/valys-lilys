// text-games.js — batch 2 of the Sipser games: "text" games built on ChallengeRunner.
//
//   ```lenguaje        activity of post 1: pick a rule and see Σ* coloured in shortlex order
//   ```velvet-rope     Velvet Rope (post 1)     — empty block
//   ```regex           activity of post 9: an expression, its tree, its NFA and which strings match
//     expresion: 0*10*            (optional, the expression shown at the start)
//     prueba: ε 0 1 01 10 0110    (optional, the strings tested)
//   ```regex-golf      Regex Golf (post 9)      — empty block
//   ```xor             activity of post 20: encrypt with XOR and flip key bits one by one
//   ```reused-key      Reused Key (post 20)     — empty block
//
// Level texts are in es / en / de here; buttons come from automata/texts.js.
import { el } from '../data.js';
import { accepts, shortlex } from '../automata/automata.js';
import { createGraphCanvas } from '../automata/graph-canvas.js';
import { tableBox } from '../automata/ui.js';
import { createChallenge } from '../automata/challenge-runner.js';
import { texts, pick } from '../automata/texts.js';
import { RULES, SPECIAL, shortlexBinary, exam } from './rules.js';
import { parseRegex, regexToNfa, regexLength, regexTree } from './regex.js';
import { encode, decode, randomBytes, xor, toBits, toHex, fromHex, readable, looksLikeText } from './xor.js';

export const TEXT_LEVEL_COUNT = { 'velvet-rope': 3, 'regex-golf': 3, 'reused-key': 3 };

const box = (title, ...children) => el('div', { class: 'game no-hl' }, el('p', { class: 'game__title' }, title), ...children);
const fill = (text, vars) => Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), text);
const show = (w) => (w === '' ? 'ε' : w);
const randomOf = (list) => list[Math.floor(Math.random() * list.length)];
// 0ⁿ1ⁿ: n zeros followed by n ones (ε included, n = 0)
const isZeroNOneN = (w) => w.length % 2 === 0 && w === '0'.repeat(w.length / 2) + '1'.repeat(w.length / 2);

export const TEXT_GAMES = {
  // ---------- Post 1: the language of a rule, in shortlex order ----------
  lenguaje(src, key, lang) {
    const W = words(lang);
    const all = [...SPECIAL, ...RULES];
    const wanted = /^(regla|rule|regel)\s*:\s*(\S+)/im.exec(src)?.[2];
    let rule = all.find((r) => r.id === wanted) || RULES[0];
    const select = el('select', { class: 'input lang-select', 'aria-label': W.rule },
      all.map((r) => el('option', { value: r.id, selected: r === rule }, pick(r.name, lang))));
    const grid = el('ul', { class: 'shortlex' });
    const counts = el('ul', { class: 'shortlex-counts' });
    const draw = () => {
      const strings = shortlexBinary(4);
      grid.replaceChildren(...strings.map((w) => {
        const inside = rule.test(w);
        return el('li', { class: `shortlex__w${inside ? ' is-in' : ''}` },
          el('span', { 'aria-hidden': 'true' }, inside ? '✓ ' : ''), show(w), el('span', { class: 'visually-hidden' }, inside ? ` (${W.inside})` : ` (${W.outside})`));
      }));
      counts.replaceChildren(...[0, 1, 2, 3, 4].map((n) => {
        const len = strings.filter((w) => w.length === n);
        return el('li', {}, fill(W.perLength, { n, k: len.filter(rule.test).length, t: len.length }));
      }));
    };
    select.addEventListener('change', () => { rule = all.find((r) => r.id === select.value); draw(); });
    draw();
    return box(W.languageTitle, el('label', { class: 'automata-edit__label' }, W.rule, select), grid, counts);
  },

  // ---------- Post 1: Velvet Rope ----------
  'velvet-rope'(src, key, lang) {
    const T = texts(lang), W = words(lang);
    const level = (n) => function mount(area, api) {
      const rule = randomOf(RULES.filter((r) => r.level === n));
      let points = 12;
      const asked = new Map();
      const pointsEl = el('p', { class: 'velvet__points' });
      const askedList = el('ul', { class: 'velvet__asked' });
      const field = el('input', { class: 'input automata-input', 'aria-label': W.askLabel, placeholder: W.askPlaceholder, autocomplete: 'off', spellcheck: 'false' });
      const examBox = el('div', { class: 'velvet__exam', hidden: true });
      const update = () => { pointsEl.textContent = fill(W.points, { p: points }); };
      const lost = () => {
        api.say(fill(W.outOfPoints, { rule: pick(rule.name, lang) }));
        area.append(el('div', { class: 'game__row' }, el('button', { type: 'button', class: 'btn', onclick: () => { area.replaceChildren(); mount(area, api); } }, W.newRule)));
      };
      const ask = () => {
        let w = field.value.trim();
        if (w === 'ε' || w === 'eps') w = '';
        if (!/^[01]{0,12}$/.test(w)) return api.say(W.onlyBits);
        if (!asked.has(w)) {
          if (points <= 0) return lost();
          points--;
          asked.set(w, rule.test(w));
          askedList.prepend(el('li', { class: `velvet__chip${asked.get(w) ? ' is-in' : ''}` }, `${asked.get(w) ? '✓' : '✗'} ${show(w)}`));
        }
        api.say(fill(asked.get(w) ? W.isIn : W.isOut, { w: show(w) }), false);
        field.value = '';
        update();
      };
      field.addEventListener('keydown', (e) => { if (e.key === 'Enter') ask(); });
      const startExam = () => {
        const words8 = exam(rule, new Set(asked.keys()));
        const answers = new Map();
        const rows = words8.map((w) => {
          const yes = el('button', { type: 'button', class: 'btn velvet__pick', 'aria-pressed': 'false' }, `✓ ${W.inside}`);
          const no = el('button', { type: 'button', class: 'btn velvet__pick', 'aria-pressed': 'false' }, `✗ ${W.outside}`);
          const choose = (v) => { answers.set(w, v); yes.setAttribute('aria-pressed', String(v)); no.setAttribute('aria-pressed', String(!v)); };
          yes.addEventListener('click', () => choose(true));
          no.addEventListener('click', () => choose(false));
          return { w, row: el('li', { class: 'velvet__row' }, el('code', {}, show(w)), yes, no) };
        });
        const check = el('button', { type: 'button', class: 'btn btn--primary', onclick: () => {
          if (answers.size < rows.length) return api.say(W.answerAll);
          const wrong = rows.filter(({ w }) => answers.get(w) !== rule.test(w));
          rows.forEach(({ w, row }) => row.classList.toggle('is-wrong', wrong.some((x) => x.w === w)));
          if (!wrong.length) return api.win(fill(W.win, { rule: pick(rule.name, lang), p: points }));
          points -= 2;
          update();
          if (points <= 0) return lost();
          api.say(fill(W.examWrong, { n: wrong.length }));
        } }, T.check);
        examBox.replaceChildren(el('p', { class: 'challenge__prompt' }, W.examIntro), el('ul', { class: 'velvet__rows' }, rows.map((r) => r.row)), el('div', { class: 'game__row' }, check));
        examBox.hidden = false;
        guessBtn.hidden = true;
      };
      const guessBtn = el('button', { type: 'button', class: 'btn', onclick: startExam }, W.iKnow);
      update();
      area.append(pointsEl,
        el('div', { class: 'game__row' }, field, el('button', { type: 'button', class: 'btn btn--primary', onclick: ask }, W.ask), guessBtn),
        askedList, examBox);
    };
    return createChallenge({
      title: 'Velvet Rope', key, T, lang,
      levels: [
        { goal: L.velvet1, hint: L.velvetHint1, mount: level(1) },
        { goal: L.velvet2, hint: L.velvetHint2, mount: level(2) },
        { goal: L.velvet3, hint: L.velvetHint3, mount: level(3) }
      ]
    });
  },

  // ---------- Post 9: expression → tree → NFA ----------
  regex(src, key, lang) {
    const T = texts(lang), W = words(lang);
    const start = /^(expresion|expresión|expression|ausdruck)\s*:\s*(.+)$/im.exec(src)?.[2] || '0*10*';
    const tests = (/^(prueba|test|tests)\s*:\s*(.+)$/im.exec(src)?.[2] || 'ε 0 1 01 10 11 010 0110').split(/\s+/).map((w) => (w === 'ε' ? '' : w));
    const ed = regexInput(start, W);
    const err = el('p', { class: 'automata-problems', 'aria-live': 'polite' });
    const list = el('ul', { class: 'regex-tests' });
    const treeBox = el('div', { class: 'regex-tree' });
    const nfaBox = el('div', {});
    const draw = () => {
      const p = parseRegex(ed.value, ['0', '1']);
      if (p.error) {
        err.textContent = errorText(p.error, W);
        return;
      }
      err.textContent = '';
      const A = regexToNfa(p.ast, ['0', '1']);
      list.replaceChildren(...tests.map((w) => {
        const ok = accepts(A, w);
        return el('li', { class: `regex-test${ok ? ' is-in' : ''}` }, `${ok ? '✓' : '✗'} ${show(w)}`);
      }));
      treeBox.replaceChildren(treeView(regexTree(p.ast)));
      nfaBox.replaceChildren(el('p', { class: 'automata-help' }, fill(W.nfaSize, { n: A.states.length })),
        A.states.length <= 24 ? createGraphCanvas(A, { label: 'NFA' }).el : el('p', {}, W.nfaBig), tableBox(A, T));
    };
    ed.onChange = draw;
    draw();
    return box(W.regexTitle, ed.el, err,
      el('p', { class: 'automata-help' }, W.matches), list,
      el('details', { class: 'automata-details', open: true }, el('summary', {}, W.tree), treeBox),
      el('details', { class: 'automata-details' }, el('summary', {}, W.nfa), nfaBox));
  },

  // ---------- Post 9: Regex Golf ----------
  'regex-golf'(src, key, lang) {
    const T = texts(lang), W = words(lang);
    const level = (puzzle) => (area, api) => {
      const ed = regexInput('', W);
      const good = el('ul', { class: 'regex-tests' }), bad = el('ul', { class: 'regex-tests' });
      const counter = el('p', { class: 'regex-counter' });
      const err = el('p', { class: 'automata-problems', 'aria-live': 'polite' });
      let current = null;
      const chips = (target, list, want) => target.replaceChildren(...list.map((w) => {
        const ok = current ? accepts(current, w) === want : false;
        return el('li', { class: `regex-test${current ? (ok ? ' is-ok' : ' is-bad') : ''}` }, `${current ? (ok ? '✓' : '✗') : '·'} ${show(w)}`);
      }));
      const draw = () => {
        const p = ed.value.trim() ? parseRegex(ed.value, ['0', '1']) : null;
        current = p && !p.error ? regexToNfa(p.ast, ['0', '1']) : null;
        err.textContent = p?.error ? errorText(p.error, W) : '';
        chips(good, puzzle.good, true);
        chips(bad, puzzle.bad, false);
        counter.textContent = fill(W.golfCount, { n: ed.value.trim() ? regexLength(ed.value) : 0, par: puzzle.par ?? '—' });
      };
      ed.onChange = draw;
      const check = el('button', { type: 'button', class: 'btn btn--primary', onclick: () => {
        if (!current) return api.say(err.textContent || W.writeOne);
        const fails = [...puzzle.good.filter((w) => !accepts(current, w)), ...puzzle.bad.filter((w) => accepts(current, w))];
        if (fails.length) return api.say(fill(W.golfFails, { n: fails.length }));
        // hidden tests: every string up to a length that grows with the expression
        const maxLen = Math.max(8, regexLength(ed.value) + 6);
        for (const w of shortlex(['0', '1'], Math.min(maxLen, 14))) {
          if (accepts(current, w) !== puzzle.rule(w)) return api.say(fill(puzzle.rule(w) ? W.hiddenRejects : W.hiddenAccepts, { w: show(w) }));
        }
        if (puzzle.impossible) return api.say(W.impossibleHint);
        const n = regexLength(ed.value);
        api.win(fill(n <= puzzle.par ? W.golfPar : W.golfOk, { n, par: puzzle.par }));
      } }, T.check);
      const row = el('div', { class: 'game__row' }, check);
      if (puzzle.impossible) {
        row.append(el('button', { type: 'button', class: 'btn', onclick: () => api.win(W.impossibleWin) }, W.noRegex));
      }
      draw();
      area.append(
        el('div', { class: 'regex-columns' },
          el('div', {}, el('p', { class: 'regex-col-title' }, W.mustAccept), good),
          el('div', {}, el('p', { class: 'regex-col-title' }, W.mustReject), bad)),
        ed.el, counter, err, row);
    };
    return createChallenge({
      title: 'Regex Golf', key, T, lang,
      levels: [
        { goal: L.golf1, hint: L.golfHint1, mount: level({ good: ['1', '01', '10', '0100', '0001'], bad: ['', '0', '11', '0110', '1001'], par: 5, rule: (w) => w.split('1').length === 2 }) },
        { goal: L.golf2, hint: L.golfHint2, mount: level({ good: ['', '01', '0101', '010101'], bad: ['0', '1', '10', '011', '0110'], par: 5, rule: (w) => /^(01)*$/.test(w) }) },
        { goal: L.golf3, hint: L.golfHint3, mount: level({ good: ['', '01', '0011', '000111'], bad: ['0', '1', '10', '001', '011', '0101'], impossible: true, rule: isZeroNOneN }) }
      ]
    });
  },

  // ---------- Post 20: XOR, bit by bit ----------
  xor(src, key, lang) {
    const W = words(lang);
    const field = el('input', { class: 'input automata-input', value: W.sampleMessage, maxlength: '12', 'aria-label': W.message, autocomplete: 'off', spellcheck: 'false' });
    let k = randomBytes(12);
    const table = el('div', { class: 'table-wrap xor-table' });
    const out = el('p', { class: 'xor-out' });
    const draw = () => {
      const m = encode(field.value || ' ').slice(0, 12);
      if (k.length < m.length) k = randomBytes(12);
      const c = xor(m, k);
      const rows = [...m].slice(0, 4).map((byte, i) => el('tr', {},
        el('th', { scope: 'row' }, readable([byte])),
        el('td', {}, el('code', {}, toBits(byte))),
        el('td', {}, el('span', { class: 'bits' }, [...toBits(k[i])].map((bit, j) => el('button', {
          type: 'button', class: 'bit', 'aria-pressed': String(bit === '1'),
          'aria-label': fill(W.flipBit, { j: j + 1, i: i + 1 }),
          onclick: () => { k[i] ^= 1 << (7 - j); draw(); }
        }, bit)))),
        el('td', {}, el('code', {}, toBits(c[i])))));
      table.replaceChildren(el('table', {},
        el('thead', {}, el('tr', {}, ['', 'm', `k (${W.clickBits})`, 'c = m ⊕ k'].map((h) => el('th', { scope: 'col' }, h)))),
        el('tbody', {}, rows)));
      out.replaceChildren(
        el('span', {}, `c (hex): `), el('code', {}, toHex(c)), el('br'),
        el('span', {}, `c ⊕ k = `), el('code', {}, decode(xor(c, k))));
    };
    field.addEventListener('input', draw);
    draw();
    return box(W.xorTitle, el('label', { class: 'automata-edit__label' }, W.message, field), table, out,
      el('div', { class: 'game__row' }, el('button', { type: 'button', class: 'btn', onclick: () => { k = randomBytes(12); draw(); } }, W.newKey),
        el('span', { class: 'game__msg' }, W.randomNote)));
  },

  // ---------- Post 20: Reused Key ----------
  'reused-key'(src, key, lang) {
    const T = texts(lang), W = words(lang);
    const M = MESSAGES[lang] || MESSAGES.es;
    const same = (a, b) => String(a).toUpperCase().replace(/\s+/g, ' ').trim() === String(b).toUpperCase().replace(/\s+/g, ' ').trim();
    const level1 = (area, api) => {
      const m = 65 + Math.floor(Math.random() * 26), k = randomBytes(1)[0];
      const bits = Array(8).fill(0);
      const buttons = bits.map((_, j) => el('button', { type: 'button', class: 'bit', 'aria-pressed': 'false', 'aria-label': fill(W.bitN, { j: j + 1 }),
        onclick: (e) => { bits[j] ^= 1; e.currentTarget.textContent = bits[j]; e.currentTarget.setAttribute('aria-pressed', String(!!bits[j])); } }, '0'));
      area.append(el('div', { class: 'table-wrap xor-table' }, el('table', {}, el('tbody', {},
        el('tr', {}, el('th', { scope: 'row' }, `m («${String.fromCharCode(m)}»)`), el('td', {}, el('code', {}, toBits(m)))),
        el('tr', {}, el('th', { scope: 'row' }, 'k'), el('td', {}, el('code', {}, toBits(k)))),
        el('tr', {}, el('th', { scope: 'row' }, 'c = m ⊕ k'), el('td', {}, el('span', { class: 'bits' }, buttons)))))),
      el('div', { class: 'game__row' }, el('button', { type: 'button', class: 'btn btn--primary', onclick: () => {
        const got = parseInt(bits.join(''), 2);
        if (got !== (m ^ k)) return api.say(W.xorWrong);
        api.win(fill(W.xorWin, { c: toBits(got) }));
      } }, T.check)));
    };
    const level2 = (area, api) => {
      const [m1, m2] = pad(M.known);
      const k = randomBytes(m1.length);
      const c1 = xor(encode(m1), k), c2 = xor(encode(m2), k);
      const answer = el('input', { class: 'input', 'aria-label': W.answerLabel, placeholder: W.answerLabel, autocomplete: 'off', spellcheck: 'false' });
      area.append(
        el('ul', { class: 'xor-given' },
          el('li', {}, `m₁ = `, el('code', {}, m1), ` (${W.youKnow})`),
          el('li', {}, `c₁ = `, el('code', {}, toHex(c1))),
          el('li', {}, `c₂ = `, el('code', {}, toHex(c2)))),
        xorCalculator(W),
        el('label', { class: 'automata-edit__label' }, `m₂ = ?`, answer),
        el('div', { class: 'game__row' }, el('button', { type: 'button', class: 'btn btn--primary', onclick: () => {
          if (!same(answer.value, m2)) return api.say(W.notYet);
          api.win(W.knownWin);
        } }, T.check)));
    };
    const level3 = (area, api) => {
      const [m1, m2] = pad(M.crib);
      const k = randomBytes(m1.length);
      const x = xor(xor(encode(m1), k), xor(encode(m2), k));     // c₁ ⊕ c₂ = m₁ ⊕ m₂
      const crib = el('input', { class: 'input automata-input', value: M.firstCrib, 'aria-label': W.crib, autocomplete: 'off', spellcheck: 'false' });
      const slider = el('input', { type: 'range', min: '0', value: '0', class: 'crib-slider', 'aria-label': W.position });
      const result = el('p', { class: 'crib-result', 'aria-live': 'polite' });
      const hits = el('p', { class: 'automata-help' });
      const draw = () => {
        const c = encode(crib.value.toUpperCase());
        slider.max = String(Math.max(0, x.length - c.length));
        const pos = Math.min(Number(slider.value), Number(slider.max));
        const frag = xor(c, x.slice(pos, pos + c.length));
        result.replaceChildren(`${W.position} ${pos}: «`, el('code', {}, readable(frag)), '»', looksLikeText(frag) ? el('strong', { class: 'crib-hit' }, ` ✦ ${W.looksText}`) : '');
        const good = [];
        for (let p = 0; p + c.length <= x.length; p++) if (looksLikeText(xor(c, x.slice(p, p + c.length)))) good.push(p);
        hits.textContent = c.length ? fill(W.readableAt, { list: good.join(', ') || '—' }) : '';
      };
      crib.addEventListener('input', draw);
      slider.addEventListener('input', draw);
      draw();
      const answer = el('input', { class: 'input', 'aria-label': W.answerEither, placeholder: W.answerEither, autocomplete: 'off', spellcheck: 'false' });
      area.append(
        el('p', {}, `c₁ ⊕ c₂ = m₁ ⊕ m₂ = `, el('code', { class: 'xor-hex' }, toHex(x))),
        el('label', { class: 'automata-edit__label' }, W.crib, crib),
        el('label', { class: 'automata-edit__label' }, W.position, slider),
        result, hits,
        el('label', { class: 'automata-edit__label' }, W.answerEither, answer),
        el('div', { class: 'game__row' }, el('button', { type: 'button', class: 'btn btn--primary', onclick: () => {
          if (!same(answer.value, m1) && !same(answer.value, m2)) return api.say(W.notYet);
          api.win(fill(W.cribWin, { a: m1.trim(), b: m2.trim() }));
        } }, T.check)));
    };
    return createChallenge({
      title: 'Reused Key', key, T, lang,
      levels: [
        { goal: L.key1, hint: L.keyHint1, mount: level1 },
        { goal: L.key2, hint: L.keyHint2, mount: level2 },
        { goal: L.key3, hint: L.keyHint3, mount: level3 }
      ]
    });
  }
};

// ---------- Shared pieces ----------

// Text field for an expression with buttons for the symbols that are hard to type
function regexInput(value, W) {
  const field = el('input', { class: 'input automata-input regex-input', value, 'aria-label': W.expression, autocomplete: 'off', spellcheck: 'false' });
  const api = { el: null, onChange: null, get value() { return field.value; } };
  const insert = (s) => {
    const a = field.selectionStart ?? field.value.length, b = field.selectionEnd ?? a;
    field.value = field.value.slice(0, a) + s + field.value.slice(b);
    field.focus();
    field.setSelectionRange(a + s.length, a + s.length);
    api.onChange?.();
  };
  field.addEventListener('input', () => api.onChange?.());
  api.el = el('div', { class: 'regex-editor' },
    el('div', { class: 'game__row' }, field),
    el('div', { class: 'regex-keys', role: 'group', 'aria-label': W.symbols },
      ['∪', '*', '(', ')', 'ε', '∅', 'Σ'].map((s) => el('button', { type: 'button', class: 'btn regex-key', onclick: () => insert(s) }, s))));
  return api;
}

// The expression tree as nested lists (a first version of the TreeView of batch 3)
function treeView([label, children]) {
  return el('ul', { class: 'tree' }, el('li', {}, el('span', { class: `tree__node${children.length ? '' : ' is-leaf'}` }, label),
    children.length ? children.map(treeView) : null));
}

function errorText(e, W) {
  return `${W.errors[e.why] || W.errors.symbol}${e.char ? ` («${e.char}»)` : ''} · ${W.atPosition} ${e.pos + 1}`;
}

// a ⊕ b where each side can be text or hex
function xorCalculator(W) {
  const side = (label) => {
    const mode = el('select', { class: 'player__speed', 'aria-label': `${label}: ${W.format}` }, el('option', { value: 'hex' }, 'hex'), el('option', { value: 'text' }, W.text));
    const input = el('input', { class: 'input', 'aria-label': label, autocomplete: 'off', spellcheck: 'false' });
    return { mode, input, read: () => (mode.value === 'hex' ? fromHex(input.value) : encode(input.value.toUpperCase())), el: el('div', { class: 'game__row' }, el('strong', {}, label), mode, input) };
  };
  const a = side('A'), b = side('B');
  const out = el('p', { class: 'xor-out', 'aria-live': 'polite' });
  const run = () => {
    const x = a.read(), y = b.read();
    if (!x || !y || !x.length || !y.length) { out.textContent = W.calcHelp; return; }
    const r = xor(x, y);
    out.replaceChildren('A ⊕ B = ', el('code', {}, toHex(r)), ' → «', el('code', {}, readable(r)), '»');
  };
  [a, b].forEach((s) => { s.input.addEventListener('input', run); s.mode.addEventListener('change', run); });
  run();
  return el('div', { class: 'xor-calc' }, el('p', { class: 'regex-col-title' }, W.calculator), a.el, b.el, out);
}

const pad = ([a, b]) => { const n = Math.max(a.length, b.length); return [a.padEnd(n), b.padEnd(n)]; };

// ---------- Messages of Reused Key (fictitious, uppercase so every byte is one letter) ----------
const MESSAGES = {
  es: { known: ['HOLA, SOY ANA', 'TRAE EL MAPA.'], crib: ['NOS VEMOS EN LA PLAZA A LAS OCHO', 'LA CLAVE ESTA DEBAJO DE LA MESA.'], firstCrib: ' LA ' },
  en: { known: ['HELLO, I AM ANA', 'BRING THE MAPS.'], crib: ['MEET ME AT THE PARK AT EIGHT', 'THE KEY IS UNDER THE RED MAT'], firstCrib: ' THE ' },
  de: { known: ['HALLO, ICH BIN ANA', 'BRING ALLE KARTEN.'], crib: ['WIR SEHEN UNS UM ACHT AM PARK', 'DER SCHLUESSEL LIEGT IM REGAL'], firstCrib: ' DER ' }
};

// ---------- Level texts ----------
const L = {
  velvet1: { es: 'Cuidas una puerta y hay una regla secreta. Pregunta por cadenas de 0 y 1 (cada pregunta nueva cuesta 1 punto) y, cuando creas saberla, demuéstralo clasificando 8 cadenas nuevas. Reglas de longitud o de prefijo.', en: 'You guard a door and there is a secret rule. Ask about strings of 0s and 1s (each new question costs 1 point) and, when you think you know it, prove it by sorting 8 new strings. Length or prefix rules.', de: 'Du bewachst eine Tür mit einer geheimen Regel. Frag nach Wörtern aus 0 und 1 (jede neue Frage kostet 1 Punkt) und beweise sie, indem du 8 neue Wörter einordnest. Regeln über Länge oder Anfang.' },
  velvetHint1: { es: 'Pregunta primero por ε, 0 y 1, y luego por cadenas que solo cambien en una cosa: la longitud, el primer símbolo…', en: 'Ask about ε, 0 and 1 first, then about strings that differ in only one thing: the length, the first symbol…', de: 'Frag erst nach ε, 0 und 1, dann nach Wörtern, die sich nur in einem unterscheiden: Länge, erstes Symbol …' },
  velvet2: { es: 'Ahora las reglas cuentan símbolos: cuántos 0, cuántos 1, o cuál hay más.', en: 'Now the rules count symbols: how many 0s, how many 1s, or which there are more of.', de: 'Jetzt zählen die Regeln Symbole: wie viele 0, wie viele 1 oder wovon es mehr gibt.' },
  velvetHint2: { es: 'Compara cadenas con los mismos símbolos en otro orden (01 y 10): si las dos dan lo mismo, la regla seguramente cuenta.', en: 'Compare strings with the same symbols in another order (01 and 10): if both give the same, the rule probably counts.', de: 'Vergleiche Wörter mit denselben Symbolen in anderer Reihenfolge (01 und 10): ist das Ergebnis gleich, zählt die Regel wohl.' },
  velvet3: { es: 'Reglas compuestas: dos condiciones unidas con «y» u «o».', en: 'Compound rules: two conditions joined with "and" or "or".', de: 'Zusammengesetzte Regeln: zwei Bedingungen mit „und" oder „oder".' },
  velvetHint3: { es: 'Encuentra una cadena que entre y cámbiala símbolo por símbolo hasta que deje de entrar. Lo que cambiaste es parte de la regla.', en: 'Find a string that gets in and change it symbol by symbol until it stops getting in. What you changed is part of the rule.', de: 'Finde ein Wort, das reinkommt, und ändere es Symbol für Symbol, bis es nicht mehr reinkommt. Was du geändert hast, gehört zur Regel.' },
  golf1: { es: 'Escribe una expresión regular que acepte todas las cadenas de la izquierda y rechace las de la derecha, con los operadores formales (∪, concatenación y *). Cuantos menos caracteres, mejor.', en: 'Write a regular expression that accepts every string on the left and rejects the ones on the right, with the formal operators (∪, concatenation and *). The fewer characters, the better.', de: 'Schreib einen regulären Ausdruck, der alle Wörter links akzeptiert und rechts verwirft, mit den formalen Operatoren (∪, Verkettung und *). Je weniger Zeichen, desto besser.' },
  golfHint1: { es: 'Todas las buenas tienen exactamente un 1. ¿Qué puede ir antes y después de ese 1?', en: 'All the good ones have exactly one 1. What can come before and after that 1?', de: 'Alle guten haben genau eine 1. Was darf vor und nach dieser 1 stehen?' },
  golf2: { es: 'Ahora ε está entre las que hay que aceptar. Ojo: ε y ∅ cambian la respuesta.', en: 'Now ε is one of the strings to accept. Careful: ε and ∅ change the answer.', de: 'Jetzt ist ε unter den Wörtern, die akzeptiert werden müssen. Achtung: ε und ∅ ändern die Antwort.' },
  golfHint2: { es: 'La estrella siempre incluye ε (repetir cero veces). ¿Qué trozo se repite en las cadenas buenas?', en: 'The star always includes ε (repeating zero times). Which piece repeats in the good strings?', de: 'Der Stern enthält immer ε (null Wiederholungen). Welches Stück wiederholt sich in den guten Wörtern?' },
  golf3: { es: 'Escribe una expresión para 0ⁿ1ⁿ: n ceros seguidos de n unos. Además de los ejemplos, se prueba con cadenas más largas.', en: 'Write an expression for 0ⁿ1ⁿ: n zeros followed by n ones. Besides the examples, it is tested with longer strings.', de: 'Schreib einen Ausdruck für 0ⁿ1ⁿ: n Nullen gefolgt von n Einsen. Außer den Beispielen wird mit längeren Wörtern getestet.' },
  golfHint3: { es: 'Una expresión regular no puede contar sin límite. Lee la entrada «Lema de bombeo».', en: 'A regular expression can\'t count without limit. Read the "pumping lemma" post.', de: 'Ein regulärer Ausdruck kann nicht unbegrenzt zählen. Lies den Beitrag zum Pumping-Lemma.' },
  key1: { es: 'XOR a mano: calcula c = m ⊕ k bit por bit. Pulsa los bits de c para cambiarlos entre 0 y 1.', en: 'XOR by hand: compute c = m ⊕ k bit by bit. Click the bits of c to switch them between 0 and 1.', de: 'XOR von Hand: berechne c = m ⊕ k Bit für Bit. Klick auf die Bits von c, um sie zwischen 0 und 1 zu wechseln.' },
  keyHint1: { es: 'XOR da 1 cuando los dos bits son distintos y 0 cuando son iguales.', en: 'XOR gives 1 when the two bits are different and 0 when they are equal.', de: 'XOR ergibt 1, wenn die beiden Bits verschieden sind, und 0, wenn sie gleich sind.' },
  key2: { es: 'Dos mensajes se cifraron con la misma clave. Conoces el primero. Recupera el segundo.', en: 'Two messages were encrypted with the same key. You know the first one. Recover the second.', de: 'Zwei Nachrichten wurden mit demselben Schlüssel verschlüsselt. Die erste kennst du. Finde die zweite.' },
  keyHint2: { es: 'Primero k = m₁ ⊕ c₁ (A = m₁ como texto, B = c₁ en hex). Luego m₂ = c₂ ⊕ k.', en: 'First k = m₁ ⊕ c₁ (A = m₁ as text, B = c₁ in hex). Then m₂ = c₂ ⊕ k.', de: 'Zuerst k = m₁ ⊕ c₁ (A = m₁ als Text, B = c₁ in Hex). Dann m₂ = c₂ ⊕ k.' },
  key3: { es: '«Crib dragging»: solo tienes c₁ ⊕ c₂, que es m₁ ⊕ m₂. Desliza una palabra probable por todas las posiciones: donde salga texto legible, has encontrado un trozo del otro mensaje. Escribe cualquiera de los dos mensajes completos.', en: '"Crib dragging": you only have c₁ ⊕ c₂, which is m₁ ⊕ m₂. Slide a likely word across every position: where readable text appears, you found a piece of the other message. Type either full message.', de: '„Crib Dragging": du hast nur c₁ ⊕ c₂, also m₁ ⊕ m₂. Schieb ein wahrscheinliches Wort über alle Positionen: wo lesbarer Text erscheint, hast du ein Stück der anderen Nachricht. Schreib eine der beiden Nachrichten ganz.' },
  keyHint3: { es: 'Prueba palabras cortas y comunes con espacios: « LA », « EN », « DE », « ES ». Cuando un trozo salga legible, alárgalo con la letra que tenga sentido y vuelve a deslizar.', en: 'Try short common words with spaces: " THE ", " AT ", " IS ". When a piece comes out readable, extend it with the letter that makes sense and slide again.', de: 'Probier kurze, häufige Wörter mit Leerzeichen: „ DER ", „ IM ", „ UM ". Wenn ein Stück lesbar wird, verlängere es sinnvoll und schieb erneut.' }
};

// ---------- Interface words ----------
const WORDS = {
  es: {
    rule: 'regla', inside: 'dentro', outside: 'fuera', languageTitle: 'el lenguaje de una regla', perLength: 'longitud {n}: {k} de {t}',
    askLabel: 'cadena por la que preguntar', askPlaceholder: 'p. ej. 0110 (vacío = ε)', ask: 'preguntar', iKnow: 'ya sé la regla →',
    points: 'puntos: {p}', onlyBits: 'Solo 0 y 1 (hasta 12), o ε para la cadena vacía.', isIn: '«{w}» entra ✓', isOut: '«{w}» no entra ✗',
    examIntro: '¿Entra o no entra? Clasifica estas cadenas nuevas:', answerAll: 'Clasifica todas las cadenas antes de comprobar.',
    examWrong: 'Fallaste {n}. Te cuesta 2 puntos: revisa las marcadas o sigue preguntando.', win: '¡Lo tienes! La regla era «{rule}». Te sobraron {p} puntos.',
    outOfPoints: 'Te quedaste sin puntos. La regla era «{rule}».', newRule: 'otra regla',
    expression: 'expresión regular', symbols: 'símbolos', regexTitle: 'expresión regular → árbol → NFA', matches: 'Cadenas de prueba (✓ = la expresión las describe):',
    tree: 'árbol de la expresión', nfa: 'NFA equivalente (construcción de Thompson)', nfaSize: 'Este NFA tiene {n} estados. Puedes arrastrarlos.', nfaBig: 'El NFA es demasiado grande para dibujarlo.',
    errors: { empty: 'Falta una expresión (o algo a un lado de ∪)', close: 'Falta cerrar un paréntesis', open: 'Sobra un paréntesis de cierre', star: 'La * va después de algo', symbol: 'Ese símbolo no vale: usa 0, 1, ∪, *, (, ), ε, ∅ o Σ' },
    atPosition: 'posición',
    mustAccept: 'debe aceptar', mustReject: 'debe rechazar', golfCount: '{n} caracteres · par {par}', writeOne: 'Escribe una expresión.',
    golfFails: 'Aún falla en {n} de los ejemplos.', hiddenAccepts: 'Pasa los ejemplos, pero también acepta «{w}», que no debería.', hiddenRejects: 'Pasa los ejemplos, pero rechaza «{w}», que debería aceptar.',
    golfPar: '¡Hoyo en par! {n} caracteres.', golfOk: 'Funciona con {n} caracteres. El par es {par}: ¿lo acortas?',
    impossibleHint: 'Mmm… ¿seguro que funciona para cualquier n? Piénsalo dos veces.', noRegex: 'no existe ninguna',
    impossibleWin: 'Exacto: 0ⁿ1ⁿ no es regular, así que ninguna expresión regular lo describe. Para demostrarlo se usa el lema de bombeo.',
    message: 'mensaje (hasta 12 letras)', sampleMessage: 'HOLA', clickBits: 'pulsa un bit', flipBit: 'bit {j} de la clave del carácter {i}', newKey: 'nueva clave aleatoria',
    randomNote: 'La clave sale de crypto.getRandomValues, no de Math.random.', xorTitle: 'cifrar con XOR',
    bitN: 'bit {j} de c', xorWrong: 'Revisa: 1 donde los bits son distintos, 0 donde son iguales.', xorWin: 'c = {c}. Si vuelves a hacer c ⊕ k, sale m otra vez.',
    youKnow: 'lo conoces', answerLabel: 'el segundo mensaje', notYet: 'Todavía no es el mensaje. Sigue con la calculadora.',
    knownWin: '¡Recuperado! Con un solo mensaje conocido cayó la clave… y con ella todos los mensajes.',
    calculator: 'calculadora XOR', format: 'formato', text: 'texto', calcHelp: 'Escribe A y B (texto o hex).',
    crib: 'palabra probable (crib)', position: 'posición', looksText: '¡parece texto!', readableAt: 'Posiciones donde sale texto legible: {list}',
    answerEither: 'uno de los dos mensajes completo', cribWin: 'Mensajes recuperados: «{a}» y «{b}». Por eso la clave nunca se reutiliza.'
  },
  en: {
    rule: 'rule', inside: 'in', outside: 'out', languageTitle: 'the language of a rule', perLength: 'length {n}: {k} of {t}',
    askLabel: 'string to ask about', askPlaceholder: 'e.g. 0110 (empty = ε)', ask: 'ask', iKnow: 'I know the rule →',
    points: 'points: {p}', onlyBits: 'Only 0 and 1 (up to 12), or ε for the empty string.', isIn: '"{w}" gets in ✓', isOut: '"{w}" doesn\'t get in ✗',
    examIntro: 'In or out? Sort these new strings:', answerAll: 'Sort every string before checking.',
    examWrong: 'You missed {n}. That costs 2 points: check the marked ones or keep asking.', win: 'Got it! The rule was "{rule}". You had {p} points left.',
    outOfPoints: 'You ran out of points. The rule was "{rule}".', newRule: 'another rule',
    expression: 'regular expression', symbols: 'symbols', regexTitle: 'regular expression → tree → NFA', matches: 'Test strings (✓ = the expression describes them):',
    tree: 'expression tree', nfa: 'equivalent NFA (Thompson\'s construction)', nfaSize: 'This NFA has {n} states. You can drag them.', nfaBig: 'The NFA is too big to draw.',
    errors: { empty: 'An expression is missing (or something on one side of ∪)', close: 'A parenthesis is not closed', open: 'There is an extra closing parenthesis', star: 'The * goes after something', symbol: 'That symbol isn\'t allowed: use 0, 1, ∪, *, (, ), ε, ∅ or Σ' },
    atPosition: 'position',
    mustAccept: 'must accept', mustReject: 'must reject', golfCount: '{n} characters · par {par}', writeOne: 'Write an expression.',
    golfFails: 'It still fails on {n} of the examples.', hiddenAccepts: 'It passes the examples, but it also accepts "{w}", which it shouldn\'t.', hiddenRejects: 'It passes the examples, but it rejects "{w}", which it should accept.',
    golfPar: 'Hole in par! {n} characters.', golfOk: 'It works with {n} characters. Par is {par}: can you shorten it?',
    impossibleHint: 'Hmm… are you sure it works for every n? Think twice.', noRegex: 'there is none',
    impossibleWin: 'Exactly: 0ⁿ1ⁿ is not regular, so no regular expression describes it. The pumping lemma proves it.',
    message: 'message (up to 12 letters)', sampleMessage: 'HELLO', clickBits: 'click a bit', flipBit: 'key bit {j} of character {i}', newKey: 'new random key',
    randomNote: 'The key comes from crypto.getRandomValues, not Math.random.', xorTitle: 'encrypt with XOR',
    bitN: 'bit {j} of c', xorWrong: 'Check again: 1 where the bits differ, 0 where they are equal.', xorWin: 'c = {c}. If you compute c ⊕ k again, you get m back.',
    youKnow: 'you know it', answerLabel: 'the second message', notYet: 'That\'s not the message yet. Keep using the calculator.',
    knownWin: 'Recovered! One known message gave away the key… and with it every message.',
    calculator: 'XOR calculator', format: 'format', text: 'text', calcHelp: 'Type A and B (text or hex).',
    crib: 'likely word (crib)', position: 'position', looksText: 'looks like text!', readableAt: 'Positions with readable text: {list}',
    answerEither: 'either full message', cribWin: 'Messages recovered: "{a}" and "{b}". That\'s why a key is never reused.'
  },
  de: {
    rule: 'Regel', inside: 'drin', outside: 'draußen', languageTitle: 'die Sprache einer Regel', perLength: 'Länge {n}: {k} von {t}',
    askLabel: 'Wort, nach dem du fragst', askPlaceholder: 'z. B. 0110 (leer = ε)', ask: 'fragen', iKnow: 'ich kenne die Regel →',
    points: 'Punkte: {p}', onlyBits: 'Nur 0 und 1 (bis 12) oder ε für das leere Wort.', isIn: '„{w}" kommt rein ✓', isOut: '„{w}" kommt nicht rein ✗',
    examIntro: 'Drin oder draußen? Ordne diese neuen Wörter ein:', answerAll: 'Ordne alle Wörter ein, bevor du prüfst.',
    examWrong: '{n} falsch. Das kostet 2 Punkte: prüf die markierten oder frag weiter.', win: 'Geschafft! Die Regel war „{rule}". Dir blieben {p} Punkte.',
    outOfPoints: 'Keine Punkte mehr. Die Regel war „{rule}".', newRule: 'andere Regel',
    expression: 'regulärer Ausdruck', symbols: 'Symbole', regexTitle: 'regulärer Ausdruck → Baum → NFA', matches: 'Testwörter (✓ = der Ausdruck beschreibt sie):',
    tree: 'Baum des Ausdrucks', nfa: 'gleichwertiger NFA (Thompson-Konstruktion)', nfaSize: 'Dieser NFA hat {n} Zustände. Du kannst sie ziehen.', nfaBig: 'Der NFA ist zu groß zum Zeichnen.',
    errors: { empty: 'Es fehlt ein Ausdruck (oder etwas auf einer Seite von ∪)', close: 'Eine Klammer ist nicht geschlossen', open: 'Eine schließende Klammer ist zu viel', star: 'Der * steht nach etwas', symbol: 'Dieses Zeichen geht nicht: nutze 0, 1, ∪, *, (, ), ε, ∅ oder Σ' },
    atPosition: 'Position',
    mustAccept: 'muss akzeptieren', mustReject: 'muss verwerfen', golfCount: '{n} Zeichen · Par {par}', writeOne: 'Schreib einen Ausdruck.',
    golfFails: 'Er scheitert noch an {n} Beispielen.', hiddenAccepts: 'Er besteht die Beispiele, akzeptiert aber auch „{w}", was er nicht sollte.', hiddenRejects: 'Er besteht die Beispiele, verwirft aber „{w}", das er akzeptieren sollte.',
    golfPar: 'Par geschafft! {n} Zeichen.', golfOk: 'Es klappt mit {n} Zeichen. Par ist {par}: geht es kürzer?',
    impossibleHint: 'Hm … klappt das wirklich für jedes n? Denk nochmal nach.', noRegex: 'es gibt keinen',
    impossibleWin: 'Genau: 0ⁿ1ⁿ ist nicht regulär, also beschreibt es kein regulärer Ausdruck. Das zeigt das Pumping-Lemma.',
    message: 'Nachricht (bis 12 Buchstaben)', sampleMessage: 'HALLO', clickBits: 'klick ein Bit', flipBit: 'Schlüsselbit {j} von Zeichen {i}', newKey: 'neuer Zufallsschlüssel',
    randomNote: 'Der Schlüssel kommt von crypto.getRandomValues, nicht von Math.random.', xorTitle: 'mit XOR verschlüsseln',
    bitN: 'Bit {j} von c', xorWrong: 'Prüf nochmal: 1, wo die Bits verschieden sind, 0, wo sie gleich sind.', xorWin: 'c = {c}. Rechnest du nochmal c ⊕ k, kommt m zurück.',
    youKnow: 'kennst du', answerLabel: 'die zweite Nachricht', notYet: 'Das ist noch nicht die Nachricht. Mach mit dem Rechner weiter.',
    knownWin: 'Geknackt! Eine bekannte Nachricht hat den Schlüssel verraten … und damit alle Nachrichten.',
    calculator: 'XOR-Rechner', format: 'Format', text: 'Text', calcHelp: 'Gib A und B ein (Text oder Hex).',
    crib: 'wahrscheinliches Wort (Crib)', position: 'Position', looksText: 'sieht aus wie Text!', readableAt: 'Positionen mit lesbarem Text: {list}',
    answerEither: 'eine der beiden Nachrichten ganz', cribWin: 'Nachrichten geknackt: „{a}" und „{b}". Deshalb wird ein Schlüssel nie wiederverwendet.'
  }
};
const words = (lang) => WORDS[lang] || WORDS.es;
