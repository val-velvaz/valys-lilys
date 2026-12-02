# ✿ valy's lilys

Blog para **aprender y aplicar el método Feynman** con juegos y entradas personales.
Sitio estático y sencillo: HTML, CSS y JavaScript (módulos), sin frameworks y sin scripts externos.

## Ver la página en local

Las entradas se cargan con `fetch`, así que hay que abrir la página con un servidor:

```bash
python3 -m http.server 8000
```

Después abre <http://localhost:8000>.

## Añadir una entrada

1. Copia `content/es/posts/_plantilla.md` a `content/es/posts/mi-entrada.md`. El nombre del archivo es el *slug* y solo puede tener `a-z`, `0-9` y `-`.
2. Rellena el *front matter*:

   ```markdown
   ---
   title: La integral es una suma de rebanadas
   section: math
   date: 2026-11-20
   tags: [calculo, feynman]
   summary: Una frase que resume la entrada.
   emoji: 🍰
   ---
   ```

   `section` puede ser `math`, `cs`, `games`, `projects`, `challenges`, `blog` o `about`. Con `draft: true` la entrada no se publica.

   **Imagen en lugar del emoji (opcional):** guarda la imagen en `assets/img/posts/` y añade `image:` al front matter. Se muestra en la tarjeta y junto al título; si falta, se usa el emoji.

   ```markdown
   image: assets/img/posts/integrales.png
   ```

   Sirve cualquier `png`, `jpg`, `webp`, `gif`, `svg` o `avif`. Mejor si es cuadrada (por ejemplo 240×240) y pesa poco. También vale una URL `https://…`. `build-index.mjs` avisa si la ruta no existe.

   **Destacar una entrada (opcional):** `destacado: true` la pone en **Empieza aquí**, arriba de la portada (se muestran como mucho 2).

   **Prerrequisitos (opcional):** `requiere: [metodo-feynman, recursion]` dice qué temas conviene leer antes. Ahora mismo no se muestra en la web (el mapa de temas se quitó), pero `build-index.mjs` lo sigue validando por si se usa más adelante, por ejemplo para reglas de desbloqueo.
3. Regenera el índice que usan la portada y el buscador:

   ```bash
   node scripts/build-index.mjs
   ```

La entrada queda en `post.html?p=mi-entrada`, y cada sección tiene su propio enlace: `index.html?section=math`.

`build-index.mjs` también calcula los minutos de lectura (solo se muestran desde 3 minutos), el idioma y si la entrada está destacada.

## Idiomas

Todo el contenido está separado por **una carpeta por idioma**:

```
content/
├── es/                      ← español (versión principal)
│   ├── temario.md
│   └── posts/
│       ├── recursion.md
│       └── derivadas.md
├── en/                      ← inglés
│   ├── temario.md
│   └── posts/
│       └── recursion.md     ← mismo nombre = misma entrada, traducida
└── de/                      ← alemán
    ├── temario.md
    └── posts/
        └── derivadas.md
```

**La regla es una sola:** el mismo nombre de archivo en otra carpeta es la misma entrada en otro idioma.

### Traducir una entrada (2 pasos)

1. Crea el archivo de la traducción con el script (copia la versión principal a la carpeta del idioma):

   ```bash
   node scripts/traducir.mjs recursion de
   ```

   Esto crea `content/de/posts/recursion.md` con el texto listo para traducir. En el front matter solo deja `title` y `summary`: la sección, la fecha, los tags, el emoji, la imagen, `destacado` y `requiere` se copian solos de la versión principal. Nunca sobrescribe un archivo que ya existe.

2. Traduce el texto y regenera el índice (o haz push a `main`):

   ```bash
   node scripts/build-index.mjs
   ```

También puedes crear el archivo a mano: copia `content/es/posts/recursion.md` a `content/de/posts/recursion.md` y tradúcelo.

**El temario** se traduce igual: `node scripts/traducir.mjs temario de` crea `content/de/temario.md`. Cambia los nombres y deja igual los `(slug)` de los enlaces.

### Qué ve quien visita la web

- **Botones EN · ES · DE de la cabecera:** cambian la interfaz y muestran cada entrada en ese idioma si existe.
- **Si una entrada no está traducida**, se muestra la versión principal con una etiqueta pequeña (**ES**) y el aviso "Esta entrada aún no está traducida a tu idioma".
- **"Leer en: ES · EN · DE"**: en cada entrada que tiene más de un idioma, estos botones cambian **a mano** el idioma de esa entrada sin tocar el de la interfaz. Equivalen a añadir `&lang=` al enlace: `post.html?p=recursion&lang=en`.
- **Subrayados:** cada versión tiene los suyos, porque el texto es distinto.

### Saber qué falta traducir

`build-index.mjs` lo dice cada vez que se ejecuta:

```
  languages:
    es  12/12 posts
    en  1/12 posts  · missing: hoja-feynman, derivadas, …
    de  1/12 posts  · missing: recursion, …
```

### Versión principal y orden de respaldo

La lista de idiomas vive en **un solo archivo**, `assets/js/langs.js`:

```js
export const LANGS = ['es', 'en', 'de'];     // idiomas del sitio
export const FALLBACK = ['es', 'en', 'de'];  // si falta una traducción, se busca en este orden
export const DEFAULT_LANG = 'es';
```

- La **versión principal** de cada entrada es la primera que exista siguiendo `FALLBACK`. Puedes escribir una entrada solo en inglés (`content/en/posts/…`) y será la principal.
- **Añadir un idioma** (por ejemplo francés): pon `'fr'` en `LANGS` y en `FALLBACK`, crea `content/fr/posts/` y añade sus textos de interfaz en `assets/js/i18n.js`. Mientras no estén, la interfaz usa los del español.

## Portada

- **Empieza aquí**: las entradas con `destacado: true`, en tarjetas grandes.
- **Herramientas**: `games` y `challenges`, en una fila horizontal. El reto de 30 días va aquí porque es algo que *haces* (una lista que marcas), no algo que lees.
- **Explicaciones**: `math`, `cs` y `projects`, en cuadrícula. Los proyectos van aquí porque son artículos largos que se leen.
- **Diario**: `blog`, como lista compacta de fecha y título.
- `about` no se lista: se llega desde el avatar.
- Al buscar o filtrar, las secciones se juntan en una sola lista de resultados.

El reparto está en `GROUPS`, al principio de `assets/js/home.js`.

## Temario (menú lateral)

El menú de la izquierda (en la portada y en cada entrada) sale de **un solo archivo por idioma**: `content/es/temario.md` (y `content/en/temario.md`, `content/de/temario.md`). Tiene tres niveles:

| Nivel | Se escribe | Ejemplo |
| --- | --- | --- |
| 1 · Área | `# ` + emoji opcional + nombre | `# 🛡 Ciberseguridad` |
| 2 · Unidad | `## ` + nombre | `## Pentesting` |
| 3 · Tema | `- ` + nombre | `- Escalada de privilegios` |

```markdown
# ∑ Matemáticas

## Cálculo
- Límites
- [La derivada es un velocímetro](derivadas)
- Integrales
```

- **Tema sin enlace** (`- Límites`): sale en gris con la etiqueta "pronto". Sirve para anunciar lo que vas a escribir.
- **Tema con enlace** (`- [Título](slug)`): el `slug` es el nombre del archivo de la entrada sin `.md` (`derivadas` → `content/es/posts/derivadas.md`). Sale como enlace, con un punto de color según el progreso de quien lo visita: lila = disponible, rosa = en progreso, verde = dominado.
- El emoji o símbolo antes del nombre del área es su icono. Si no pones ninguno, se usa la primera letra.
- Los colores de las áreas se asignan solos, por orden: rosa, menta, azul, lila, melocotón, mantequilla.
- El contador `1/9` de cada área es "temas con entrada / temas en total".
- En una entrada, el menú abre el área de ese tema y lo resalta. En móvil aparece debajo de la entrada, para leer primero.
- El código del menú está en `assets/js/syllabus.js` (lo usan `home.js` y `post.js`).

### Página de cada área

Cada área del temario tiene su página: `area.html?a=<slug>`. Muestra la introducción del área y todas sus entradas, unidad por unidad y numeradas en el orden del temario. Desde el menú lateral se llega con «ver el área completa →».

- El slug sale del título (`# Sistemas Operativos` → `sistemas-operativos`), o lo eliges con un enlace en la línea del área:

  ```markdown
  # 🤖 [Teoría de la computación](teoria-de-la-computacion)
  ```

- La introducción es opcional y se escribe en Markdown en `content/<idioma>/areas/<slug>.md`, con `title`, `summary` y `emoji` en el front matter. Admite tablas, avisos y juegos como cualquier entrada. Se traduce igual que una entrada: el mismo nombre de archivo en otra carpeta de idioma.
- Sin introducción, la página muestra solo la lista de entradas.
- La sección **Minijuegos** se llena sola: cada `## Minijuego: Nombre` de una entrada del área sale como una ficha. Si debajo hay un bloque de juego con niveles (` ```dfa-escape `…), se puede jugar y muestra cuántos niveles llevas; si no, sale como «próximamente».

### Recetas rápidas

- **Publicar un tema que estaba en "pronto":** escribe la entrada (`content/es/posts/integrales.md`) y en el temario cambia `- Integrales` por `- [Integrales](integrales)`.
- **Añadir una unidad:** una línea `## Nombre` debajo del área, y sus temas debajo con `- `.
- **Añadir un área nueva:** una línea `# 🎨 Diseño` al final, con sus `##` y `- `.
- **Cambiar el orden:** mueve las líneas. El menú respeta el orden del archivo.

Después de editar, ejecuta `node scripts/build-index.mjs` (o haz push a `main`, que lo hace solo). El script avisa con `·` de cualquier línea que no entienda o de un enlace a una entrada que no existe, y ese tema sale como "pronto" en vez de romper la página.

**En otros idiomas:** `content/en/temario.md` y `content/de/temario.md`, con la misma estructura (`node scripts/traducir.mjs temario de` lo crea). Si falta el de un idioma, se muestra el español. Los enlaces usan el mismo `slug`, así que llevan a la traducción de la entrada si existe.

## Progreso

`assets/js/progress.js` guarda en el navegador el estado de cada tema: `disponible`, `en-progreso` o `dominado` (`bloqueado` existe, pero aún no hay reglas de desbloqueo; irían en `isUnlocked(post)`).

| Dónde se ve | Cómo |
| --- | --- |
| Tarjetas de la portada | pastilla con icono y texto: ○ disponible, • en progreso, ✓ dominado |
| Temario (menú lateral) | punto de color junto a cada tema |
| Final de cada entrada | lista de los 4 pasos Feynman |

- Abrir una entrada la pasa a `en-progreso`.
- Marcar los 4 pasos Feynman la pasa a `dominado`. Si desmarcas uno, vuelve a `en-progreso`.
- El diario y "sobre mí" no tienen estado porque no son temas.

## Markdown que se puede usar

| Markdown | Resultado |
| --- | --- |
| `#` … `####` | títulos, un color por nivel |
| `**negrita**`, `*itálica*`, `~~tachado~~`, `` `código` `` | texto |
| `==texto==` / `=={rosa}texto==` | subrayado (`rosa`, `amarillo`, `azul`, `verde`, `lila`) |
| `[texto](url)`, `![alt](imagen.png)` | enlaces e imágenes |
| `> cita` | cita |
| `> [!NOTE]`, `[!TIP]`, `[!FEYNMAN]`, `[!WARNING]`, `[!IMPORTANT]`, `[!IDEA]` | avisos de colores |
| `- lista`, `1. lista`, `- [ ] tarea` | listas (las tareas guardan su estado) |
| tablas con `\|` | tablas |
| `---` | separador |
| ` ```lenguaje ` | bloque de código |

No se admite HTML dentro del Markdown: así ningún contenido puede inyectar código en la página.

## Juegos dentro de una entrada

````markdown
```flashcards
pregunta :: respuesta
```

```quiz
? ¿Pregunta?
+ respuesta correcta
- respuesta incorrecta
> explicación que aparece al responder
```

```pasos
# título opcional
primer paso
segundo paso
```

```jerga
concepto: ¿qué es un algoritmo?
```

```hoja-feynman
concepto: la recursión
```
````

- **jerga**: puntúa si un niño de 12 años entendería tu explicación. Usa las palabras del **idioma de la entrada** (jerga, analogías y largo de palabra en `WORDS`, al principio de `assets/js/games.js`): para mejorar la lista de un idioma, edítala ahí.
- **hoja-feynman**: los 4 pasos del método. Se exporta como una entrada `.md` en el idioma de la página, lista para `content/<idioma>/posts/`.

### Juegos de autómatas (entradas de Sipser)

Un autómata se escribe como texto, una flecha por línea:

````markdown
```automata
cadena: 1001          ← opcional: la cadena que aparece al abrir
editable: sí          ← opcional: añade un editor; el diagrama y la tabla lo siguen
tipo: dfa             ← o nfa
alfabeto: 0 1
inicio: r0
finales: r0
r0 0 r0               ← origen  símbolo  destino (en un NFA puede haber varios destinos)
r0 1 r1
// los comentarios empiezan con //   ·   ε (o eps) = flecha que no lee nada
```
````

- **automata**: diagrama + cinta + tabla de transiciones + reproductor paso a paso. Con `modo: subconjuntos` muestra la construcción NFA → DFA.
- **dfa-escape**, **clone-maze**, **state-explosion**: los minijuegos de las entradas 5, 7 y 8. Se escriben como bloques vacíos (` ```dfa-escape ` y ` ``` `). Sus niveles y textos (es/en/de) están en `assets/js/automata/automata-games.js`.
- **lenguaje**, **regex**, **xor**: actividades de las entradas 1, 9 y 20 (Σ* coloreado según una regla; expresión → árbol → NFA; cifrar con XOR bit a bit). `regex` acepta `expresion:` y `prueba:`; `lenguaje` acepta `regla:` con el id de una regla de `assets/js/textgames/rules.js`.
- **gramatica**, **arboles**, **pila**: actividades de las entradas 11, 12 y 13 (derivar eligiendo reglas mientras crece el árbol; todos los árboles de una cadena; un autómata de pila paso a paso con la pila como torre de platos). Las gramáticas se escriben como en el libro, una variable por línea (`S → aSb | ε`), y los autómatas de pila con una regla por línea (`q1 0 ε → q1 0`: desde, lee, quita → hacia, pone).
- **grammar-garden**, **twin-trees**, **stack-chef**: los minijuegos de las entradas 11, 12 y 13, en `assets/js/grammar/`. Ahí también está **TreeView** (`tree-view.js`), que dibuja árboles de derivación.
- **operaciones**, **producto**, **bombeo**, **turing**: actividades de las entradas 6, 10 y 14 (unión, concatenación y estrella de dos lenguajes; el DFA producto; dividir y bombear; una máquina de Turing paso a paso). Las máquinas de Turing se escriben con una regla por línea: `q0 0 → q0 1 R` (estado, lee → nuevo estado, escribe, se mueve); `_` es el blanco.
- **machine-fusion**, **pump-duel**, **tape-robot**: los minijuegos de las entradas 6, 10 y 14, en `assets/js/machines/`.
- **velvet-rope**, **regex-golf**, **reused-key**: los minijuegos de las entradas 1, 9 y 20, en `assets/js/textgames/text-games.js`. Las expresiones regulares usan un intérprete propio con la notación formal (`∪`, `*`, `ε`, `∅`, `Σ`), no el `RegExp` de JavaScript.

Las piezas están en `assets/js/automata/` y se pueden reutilizar en otros juegos:

| Archivo | Componente | Qué hace |
|---|---|---|
| `automata.js` | — | la lógica, sin nada de HTML: leer el texto, ejecutar, cierre ε, BFS, subconjuntos |
| `graph-canvas.js` | `GraphCanvas` | dibuja el autómata en SVG; los estados se pueden arrastrar |
| `graph-layout.js` | — | dónde va cada estado y cómo se curvan las flechas: ninguna pasa por encima de un estado y cada una tiene su propio punto de salida y de llegada |
| `step-player.js` | `StepPlayer` | ⏮ ◀ ▶ ⏭ con velocidad; también con las flechas del teclado |
| `challenge-runner.js` | `ChallengeRunner` | niveles, comprobación, pistas y ✓ guardados en el navegador |
| `ui.js` | — | cinta, tabla, selector de estados, editor y «explorador» |
| `texts.js` | — | los textos de los botones en es/en/de (usa el idioma de la entrada) |

Para probar la lógica sin navegador:

```bash
node --input-type=module -e "import('./assets/js/automata/automata.js').then(M => console.log(M.accepts(M.nthFromEnd(3), '0100')))"
```

## Funciones

- **Buscador y filtros** en la portada (por título, tema, tags o palabras dentro de las entradas). Cada filtro muestra cuántas entradas tiene.
- **Subrayado**: selecciona texto en una entrada, elige color y añade notas. Todo se reúne en `subrayados.html`, desde donde se exporta a Markdown.
- **Lista de los 4 pasos Feynman** al final de cada entrada.
- **Idiomas EN / ES / DE** para la interfaz (`assets/js/i18n.js`).
- **Tema pastel / alto contraste**. El de alto contraste se activa solo si el sistema pide más contraste.
- **Foto de perfil = tu avatar de GitHub**: se vuelve a pedir cada 5 minutos y al volver a la pestaña, así que se actualiza sola. El usuario está en `GITHUB_USER` (`assets/js/data.js`). Si GitHub no responde, se muestra `assets/img/perfil.svg`.

> Los subrayados, las tareas y el progreso se guardan **solo en el navegador** de cada visitante.

## Estructura

```
index.html                portada: temario, secciones, buscador y filtros
post.html?p=<slug>        una entrada
area.html?a=<slug>        un área del temario: introducción + todas sus entradas
subrayados.html           mis subrayados
assets/css/tokens.css     colores y fuentes (el único sitio donde viven)
assets/css/base.css       reset y tipografía
assets/css/components.css piezas: cabecera, tarjetas, entrada, juegos, subrayado
assets/js/                theme · i18n · data · header · markdown · games · highlight · progress · syllabus · home · post · highlights-page
assets/js/automata/       juegos de autómatas: GraphCanvas, StepPlayer, ChallengeRunner y la lógica
content/<idioma>/posts/   entradas (es, en, de)
content/<idioma>/temario.md  menú lateral de temas
content/<idioma>/areas/   introducción de cada área (opcional)
content/index.json        índice generado
scripts/build-index.mjs   genera el índice
scripts/traducir.mjs      crea el archivo de una traducción
assets/js/langs.js        lista de idiomas (el único sitio)
```

## Seguridad

Cada página tiene una *Content Security Policy*: solo carga scripts propios, estilos propios y Google Fonts, y no usa scripts en línea. El Markdown se convierte con un intérprete propio que crea los elementos uno a uno (sin `innerHTML`) y solo permite enlaces `http(s)`, `mailto` o relativos.

## Publicar en GitHub Pages

El workflow `.github/workflows/pages.yml` regenera el índice y publica en cada push a `main`. Antes hay que activar **Settings → Pages → Source: GitHub Actions**.
