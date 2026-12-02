// rules.js — the secret rules of Velvet Rope and the "language" activity (post 1).
// Each rule is a function (w) => boolean over the alphabet {0, 1}, with its name in 3 languages.
// Levels: 1 = length or prefix, 2 = counting, 3 = compound rules.

const count = (w, c) => [...w].filter((x) => x === c).length;

export const RULES = [
  { id: 'empieza-1', level: 1, test: (w) => w.startsWith('1'), name: { es: 'empieza con 1', en: 'starts with 1', de: 'beginnt mit 1' } },
  { id: 'termina-0', level: 1, test: (w) => w.endsWith('0'), name: { es: 'termina en 0', en: 'ends with 0', de: 'endet auf 0' } },
  { id: 'longitud-par', level: 1, test: (w) => w.length % 2 === 0, name: { es: 'longitud par', en: 'even length', de: 'gerade Länge' } },
  { id: 'longitud-3', level: 1, test: (w) => w.length >= 3, name: { es: 'longitud 3 o más', en: 'length 3 or more', de: 'Länge 3 oder mehr' } },
  { id: 'empieza-01', level: 1, test: (w) => w.startsWith('01'), name: { es: 'empieza con 01', en: 'starts with 01', de: 'beginnt mit 01' } },
  { id: 'ceros-par', level: 2, test: (w) => count(w, '0') % 2 === 0, name: { es: 'número par de 0', en: 'even number of 0s', de: 'gerade Anzahl von 0' } },
  { id: 'dos-unos', level: 2, test: (w) => count(w, '1') === 2, name: { es: 'exactamente dos 1', en: 'exactly two 1s', de: 'genau zwei 1' } },
  { id: 'mas-unos', level: 2, test: (w) => count(w, '1') > count(w, '0'), name: { es: 'más 1 que 0', en: 'more 1s than 0s', de: 'mehr 1 als 0' } },
  { id: 'unos-3', level: 2, test: (w) => count(w, '1') % 3 === 0, name: { es: 'el número de 1 es múltiplo de 3', en: 'the number of 1s is a multiple of 3', de: 'die Anzahl der 1 ist ein Vielfaches von 3' } },
  { id: 'max-un-0', level: 2, test: (w) => count(w, '0') <= 1, name: { es: 'como mucho un 0', en: 'at most one 0', de: 'höchstens eine 0' } },
  { id: '01-y-1', level: 3, test: (w) => w.includes('01') && w.endsWith('1'), name: { es: 'contiene 01 y termina en 1', en: 'contains 01 and ends with 1', de: 'enthält 01 und endet auf 1' } },
  { id: 'mismo-extremo', level: 3, test: (w) => w.length > 0 && w[0] === w[w.length - 1], name: { es: 'empieza y termina con el mismo símbolo', en: 'starts and ends with the same symbol', de: 'beginnt und endet mit demselben Symbol' } },
  { id: 'sin-11', level: 3, test: (w) => !w.includes('11'), name: { es: 'no tiene dos 1 seguidos', en: 'no two 1s in a row', de: 'keine zwei 1 hintereinander' } },
  { id: '00-o-1', level: 3, test: (w) => w.includes('00') || w.endsWith('1'), name: { es: 'contiene 00 o termina en 1', en: 'contains 00 or ends with 1', de: 'enthält 00 oder endet auf 1' } },
  { id: 'par-y-0', level: 3, test: (w) => w.length % 2 === 0 && w.startsWith('0'), name: { es: 'longitud par y empieza con 0', en: 'even length and starts with 0', de: 'gerade Länge und beginnt mit 0' } }
];

// The three special languages of the post (only for the activity)
export const SPECIAL = [
  { id: 'vacio', test: () => false, name: { es: '∅ (ninguna cadena)', en: '∅ (no strings)', de: '∅ (kein Wort)' } },
  { id: 'epsilon', test: (w) => w === '', name: { es: '{ε} (solo la cadena vacía)', en: '{ε} (only the empty string)', de: '{ε} (nur das leere Wort)' } },
  { id: 'todo', test: () => true, name: { es: 'Σ* (todas las cadenas)', en: 'Σ* (every string)', de: 'Σ* (alle Wörter)' } }
];

// Every binary string up to maxLen in shortlex order: ε, 0, 1, 00, 01, …
export function shortlexBinary(maxLen) {
  const out = [''];
  let level = [''];
  for (let n = 1; n <= maxLen; n++) {
    level = level.flatMap((w) => [`${w}0`, `${w}1`]);
    out.push(...level);
  }
  return out;
}

// Exam of Velvet Rope: `size` strings not asked yet, half inside and half outside when possible
export function exam(rule, asked, size = 8, maxLen = 6) {
  const pool = shortlexBinary(maxLen).filter((w) => !asked.has(w));
  const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  const inside = shuffle(pool.filter(rule.test)), outside = shuffle(pool.filter((w) => !rule.test(w)));
  const half = Math.floor(size / 2);
  const take = [...inside.slice(0, half), ...outside.slice(0, size - Math.min(half, inside.length))].slice(0, size);
  return shuffle(take);
}
