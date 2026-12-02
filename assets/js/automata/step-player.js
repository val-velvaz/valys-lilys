// step-player.js — StepPlayer: moves forwards and backwards through the steps of a run.
//
//   const player = createStepPlayer({
//     frames,                         // any array (one item per step)
//     render: (frame, i) => { … },    // draws that step (highlight states, move the tape…)
//     describe: (frame, i) => '…',    // one sentence that is read aloud by screen readers
//     T                               // texts(lang)
//   });
//   box.append(player.el);
//   player.setFrames(newFrames);      // start again with another run
//
// Buttons: ⏮ ◀ ▶/⏸ ▶ ⏭ and a speed selector. The arrow keys also work while the player has focus.
import { el } from '../data.js';

export function createStepPlayer({ frames = [], render, describe, T }) {
  let list = frames, i = 0, timer = null;
  const speeds = { slow: 1400, normal: 800, fast: 350 };
  let delay = speeds.normal;

  const pos = el('span', { class: 'player__pos' });
  const said = el('p', { class: 'player__say', 'aria-live': 'polite' });
  const playBtn = el('button', { type: 'button', class: 'btn btn--primary', onclick: () => (timer ? stop() : play()) }, T.play);
  const icon = (label, text, fn) => el('button', { type: 'button', class: 'btn player__icon', 'aria-label': label, title: label, onclick: fn }, text);
  const speed = el('select', { class: 'player__speed', 'aria-label': T.speed, onchange: (e) => { delay = speeds[e.target.value]; if (timer) { stop(); play(); } } },
    ['slow', 'normal', 'fast'].map((k) => el('option', { value: k, selected: k === 'normal' }, T[k])));

  const root = el('div', { class: 'player', tabindex: '0' },
    said,
    el('div', { class: 'player__controls' },
      icon(T.first, '⏮', () => { stop(); go(0); }),
      icon(T.prev, '◀', () => { stop(); go(i - 1); }),
      playBtn,
      icon(T.next, '▶', () => { stop(); go(i + 1); }),
      icon(T.last, '⏭', () => { stop(); go(list.length - 1); }),
      speed, pos));

  root.addEventListener('keydown', (e) => {
    if (e.target !== root) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); stop(); go(i + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(i - 1); }
  });

  function go(n) {
    if (!list.length) return;
    i = Math.max(0, Math.min(list.length - 1, n));
    pos.textContent = `${i + 1} / ${list.length}`;
    render(list[i], i);
    said.textContent = describe ? describe(list[i], i) : '';
  }
  function play() {
    if (i >= list.length - 1) go(0);
    playBtn.textContent = T.pause;
    timer = setInterval(() => { if (i >= list.length - 1) stop(); else go(i + 1); }, delay);
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    playBtn.textContent = T.play;
  }

  go(0);
  return {
    el: root,
    setFrames(next, { toEnd = false } = {}) { stop(); list = next; go(toEnd ? list.length - 1 : 0); },
    go, play, stop,
    get index() { return i; }
  };
}
