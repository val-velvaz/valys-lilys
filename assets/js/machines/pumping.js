// pumping.js — the pumping lemma as a game against an adversary (post 10, Sipser p. 77). No DOM.
//
// The adversary chooses p. You choose s (in the language, |s| ≥ p). The adversary chooses the
// split s = xyz with |xy| ≤ p and |y| > 0 — and it plays to win: it looks for a split that stays
// in the language for every i it can check. Then you choose i: you win if xyⁱz is NOT in the language.
//
//   splits(s, p)                    → every valid split { x, y, z }
//   pump({ x, y, z }, i)            → x + y repeated i times + z
//   adversarySplit(s, p, inL, maxI) → { split, survives }: a split that survives i = 0…maxI if there is one

export function splits(s, p) {
  const out = [];
  for (let xl = 0; xl < Math.min(p, s.length); xl++) {
    for (let yl = 1; xl + yl <= Math.min(p, s.length); yl++) {
      out.push({ x: s.slice(0, xl), y: s.slice(xl, xl + yl), z: s.slice(xl + yl) });
    }
  }
  return out;
}

export const pump = ({ x, y, z }, i) => x + y.repeat(i) + z;

export function adversarySplit(s, p, inL, maxI = 4) {
  const all = splits(s, p);
  // the best split for the adversary: the one that stays in the language for the most values of i
  let best = null, bestCount = -1;
  for (const split of all) {
    let count = 0;
    for (let i = 0; i <= maxI; i++) if (inL(pump(split, i))) count++;
    if (count > bestCount) { best = split; bestCount = count; }
    if (count === maxI + 1) return { split, survives: true };
  }
  return { split: best, survives: false };
}

// The languages of the duel and the activity
const count = (w, c) => [...w].filter((x) => x === c).length;
export const LANGUAGES = {
  '0n1n': { test: (w) => w.length % 2 === 0 && w === '0'.repeat(w.length / 2) + '1'.repeat(w.length / 2), regular: false, sample: (p) => '0'.repeat(p) + '1'.repeat(p),
    name: { es: '0ⁿ1ⁿ', en: '0ⁿ1ⁿ', de: '0ⁿ1ⁿ' } },
  'igual-0-1': { test: (w) => count(w, '0') === count(w, '1'), regular: false, sample: (p) => '01'.repeat(p),
    name: { es: 'igual número de 0 y de 1', en: 'as many 0s as 1s', de: 'gleich viele 0 und 1' } },
  // regular in disguise: "as many 01 as 10" is the same as "starts and ends with the same symbol"
  '01-10': { test: (w) => w.split('01').length === w.split('10').length, regular: true, sample: (p) => '0'.repeat(p) + '1' + '0',
    name: { es: 'tantas subcadenas 01 como 10', en: 'as many 01 substrings as 10', de: 'so viele Teilwörter 01 wie 10' } },
  'par-1': { test: (w) => count(w, '1') % 2 === 0, regular: true, sample: (p) => '11'.repeat(p),
    name: { es: 'número par de 1', en: 'even number of 1s', de: 'gerade Anzahl von 1' } }
};
