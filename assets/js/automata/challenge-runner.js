// challenge-runner.js — ChallengeRunner: a game made of levels, with automatic checks,
// hints and a score that is remembered in this browser (localStorage, key "vl:<key>").
//
//   createChallenge({
//     title: 'DFA Escape', key, T, lang,
//     levels: [{
//       label: { es, en, de },         // optional short name (default: "level 1", "level 2"…)
//       goal: { es, en, de },          // what you have to do
//       hint: { es, en, de },          // optional
//       mount(area, api) { … }         // draws the level inside "area"
//     }]
//   });
//
// Inside a level, call api.win('message') when it is solved or api.say('message') to give feedback.
// Solved levels get a ✓ and the score counts them. Every level stays open: you can play in any order.
import { el, store } from '../data.js';
import { pick } from './texts.js';

export function createChallenge({ title, key, levels, T, lang }) {
  const saved = store.get(key, {});
  const solved = new Set(Array.isArray(saved.solved) ? saved.solved : []);
  let current = 0;

  const score = el('span', { class: 'game__score' });
  const tabs = el('div', { class: 'challenge__tabs', role: 'tablist' });
  const goal = el('p', { class: 'challenge__goal' });
  const area = el('div', { class: 'challenge__area' });
  const msg = el('p', { class: 'challenge__msg', 'aria-live': 'polite' });
  const hintText = el('p', { class: 'challenge__hint', hidden: true });
  const hintBtn = el('button', { type: 'button', class: 'btn', onclick: () => { hintText.hidden = !hintText.hidden; } }, `💡 ${T.hint}`);

  const root = el('div', { class: 'game challenge no-hl' },
    el('p', { class: 'game__title' }, title, score),
    tabs, goal, area, msg, el('div', { class: 'game__row' }, hintBtn), hintText);

  function drawTabs() {
    tabs.replaceChildren(...levels.map((lv, n) => el('button', {
      type: 'button', role: 'tab', class: `challenge__tab${solved.has(n) ? ' is-solved' : ''}`,
      'aria-selected': String(n === current), onclick: () => open(n)
    }, `${solved.has(n) ? '✓ ' : ''}${pick(lv.label, lang) || T.level(n + 1)}`)));
    score.textContent = T.score(solved.size, levels.length);
  }

  function open(n) {
    current = n;
    const lv = levels[n];
    goal.replaceChildren(el('strong', {}, `${pick(lv.label, lang) || T.level(n + 1)}: `), pick(lv.goal, lang));
    msg.textContent = '';
    msg.className = 'challenge__msg';
    const hint = pick(lv.hint, lang);
    hintText.textContent = hint;
    hintText.hidden = true;
    hintBtn.hidden = !hint;
    area.replaceChildren();
    lv.mount(area, api(n));
    drawTabs();
  }

  const api = (n) => ({
    win(text) {
      msg.textContent = `✿ ${text}`;
      msg.className = 'challenge__msg is-win';
      if (!solved.has(n)) { solved.add(n); store.set(key, { solved: [...solved] }); drawTabs(); }
    },
    say(text, bad = true) {
      msg.textContent = text;
      msg.className = `challenge__msg${bad ? ' is-bad' : ''}`;
    }
  });

  open(0);
  return root;
}
