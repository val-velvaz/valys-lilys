// texts.js — words used by the automata games, in the three languages of the site.
// The games use the language of the POST (a Spanish post shows Spanish games),
// so these live here instead of in i18n.js, which follows the language of the page.
//
//   const T = texts(lang);   T.play, T.level(2) …
// A missing word falls back to Spanish.

const STR = {
  es: {
    first: 'al inicio', prev: 'paso anterior', play: '▶ reproducir', pause: '⏸ pausa', next: 'paso siguiente', last: 'al final',
    speed: 'velocidad', slow: 'lento', normal: 'normal', fast: 'rápido',
    start: 'Empiezo en', read: 'Leo', active: 'activos', accept: '✔ acepta', reject: '✘ rechaza', none: 'ningún estado (todos los clones murieron)',
    input: 'cadena', run: 'recorrer', state: 'estado', table: 'tabla de transiciones', diagram: 'diagrama',
    level: (n) => `nivel ${n}`, boss: 'jefe final', solved: 'resuelto', hint: 'pista', check: 'comprobar', reset: 'reiniciar',
    score: (a, b) => `${a} / ${b} niveles`, retry: 'inténtalo otra vez',
    editor: 'tu autómata (edita el texto: el diagrama cambia solo)', editorHelp: 'Una flecha por línea: origen símbolo destino. ε = sin leer nada.',
    pick: 'Marca los estados activos', yes: 'sí', no: 'no',
    reaches: '¿Algún clon llega a la meta?', prediction: 'tu predicción', subsets: 'estados del DFA', pending: 'pendientes', newState: 'nuevo',
    problems: { missing: (q, a) => `falta la flecha de ${q} con ${a}`, many: (q, a) => `${q} tiene varias flechas con ${a} (eso es un NFA)`, eps: (q) => `${q} tiene una flecha ε (un DFA no puede)`, short: (n) => `la línea ${n} no se entiende` },
    errorsTitle: 'Antes de probarlo:'
  },
  en: {
    first: 'to the start', prev: 'previous step', play: '▶ play', pause: '⏸ pause', next: 'next step', last: 'to the end',
    speed: 'speed', slow: 'slow', normal: 'normal', fast: 'fast',
    start: 'Start at', read: 'Read', active: 'active', accept: '✔ accepts', reject: '✘ rejects', none: 'no state (all the clones died)',
    input: 'string', run: 'run', state: 'state', table: 'transition table', diagram: 'diagram',
    level: (n) => `level ${n}`, boss: 'final boss', solved: 'solved', hint: 'hint', check: 'check', reset: 'reset',
    score: (a, b) => `${a} / ${b} levels`, retry: 'try again',
    editor: 'your automaton (edit the text: the diagram follows)', editorHelp: 'One arrow per line: from symbol to. ε = reads nothing.',
    pick: 'Mark the active states', yes: 'yes', no: 'no',
    reaches: 'Does any clone reach the goal?', prediction: 'your prediction', subsets: 'DFA states', pending: 'pending', newState: 'new',
    problems: { missing: (q, a) => `the arrow from ${q} with ${a} is missing`, many: (q, a) => `${q} has several arrows with ${a} (that's an NFA)`, eps: (q) => `${q} has an ε arrow (a DFA can't)`, short: (n) => `line ${n} can't be read` },
    errorsTitle: 'Before testing it:'
  },
  de: {
    first: 'zum Anfang', prev: 'vorheriger Schritt', play: '▶ abspielen', pause: '⏸ Pause', next: 'nächster Schritt', last: 'zum Ende',
    speed: 'Tempo', slow: 'langsam', normal: 'normal', fast: 'schnell',
    start: 'Start in', read: 'Lese', active: 'aktiv', accept: '✔ akzeptiert', reject: '✘ verwirft', none: 'kein Zustand (alle Klone sind weg)',
    input: 'Wort', run: 'durchlaufen', state: 'Zustand', table: 'Übergangstabelle', diagram: 'Diagramm',
    level: (n) => `Level ${n}`, boss: 'Endgegner', solved: 'gelöst', hint: 'Tipp', check: 'prüfen', reset: 'zurücksetzen',
    score: (a, b) => `${a} / ${b} Level`, retry: 'versuch es nochmal',
    editor: 'dein Automat (bearbeite den Text: das Diagramm folgt)', editorHelp: 'Ein Pfeil pro Zeile: von Symbol nach. ε = liest nichts.',
    pick: 'Markiere die aktiven Zustände', yes: 'ja', no: 'nein',
    reaches: 'Erreicht ein Klon das Ziel?', prediction: 'deine Vorhersage', subsets: 'DFA-Zustände', pending: 'offen', newState: 'neu',
    problems: { missing: (q, a) => `der Pfeil von ${q} mit ${a} fehlt`, many: (q, a) => `${q} hat mehrere Pfeile mit ${a} (das ist ein NFA)`, eps: (q) => `${q} hat einen ε-Pfeil (ein DFA darf das nicht)`, short: (n) => `Zeile ${n} ist unverständlich` },
    errorsTitle: 'Bevor du es testest:'
  }
};

export const texts = (lang) => new Proxy(STR[lang] || STR.es, { get: (o, k) => (k in o ? o[k] : STR.es[k]) });

// Pick the text for the language from { es, en, de } (used for the levels of each game)
export const pick = (obj, lang) => (obj && (obj[lang] ?? obj.es)) || '';
