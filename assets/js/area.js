// area.js — the page of one area of the syllabus (area.html?a=teoria-de-la-computacion):
//   1. head: icon, title, summary and how many topics you have mastered
//   2. overview written in content/<lang>/areas/<slug>.md (optional; it can have games too)
//   3. the minigames of the area, with the levels you passed
//   4. the route: every unit with its posts as numbered cards, in the order of the temario
import { initHeader } from './header.js';
import { loadCatalog, el, isSafeSlug, pickVersion, norm, store, postIcon } from './data.js';
import { FALLBACK, DEFAULT_LANG } from './langs.js';
import { LEVEL_COUNT } from './automata/automata-games.js';
import { t, getLang } from './i18n.js';
import { renderMarkdown, parseFrontMatter } from './markdown.js';
import { renderGame } from './games.js';
import { renderSyllabus } from './syllabus.js';
import { card } from './cards.js';
import { getStatus } from './progress.js';

initHeader();

const AREA_TONES = ['pink', 'mint', 'sky', 'lav', 'peach', 'butter'];   // same order as syllabus.js
const main = document.getElementById('area');
const slug = new URLSearchParams(location.search).get('a');
const back = el('a', { class: 'back', href: './' }, t('back'));

// The area in the interface language; if that temario doesn't have it, the first language that does
function findArea({ syllabus, menus }) {
  const index = syllabus.findIndex((a) => a.slug === slug);
  if (index >= 0) return { area: syllabus[index], index };
  for (const lang of FALLBACK) {
    const i = (menus[lang] || []).findIndex((a) => a.slug === slug);
    if (i >= 0) return { area: menus[lang][i], index: i };
  }
  return null;
}

async function overview(versions) {
  if (!versions) return null;
  const chosen = pickVersion(versions, getLang());
  const res = await fetch(chosen.file, { cache: 'no-cache' });
  if (!res.ok) return null;
  const { data, body } = parseFrontMatter(await res.text());
  const ctx = { slug: `area-${slug}`, lang: chosen.lang };
  return { ...chosen, ...data, body: renderMarkdown(body, { fence: (lang, code) => renderGame(lang, code, ctx) }) };
}

// A topic of the route: the post card, or a "coming soon" placeholder
function step(topic, n, bySlug) {
  const post = topic.slug && bySlug.get(topic.slug);
  return el('li', { class: `route__step${post ? '' : ' is-soon'}` },
    el('span', { class: 'route__num', 'aria-hidden': 'true' }, n),
    post ? card(post, 'card--route') : el('div', { class: 'route__soon' },
      el('span', { class: 'route__soon-title' }, topic.title),
      el('span', { class: 'syllabus__soon' }, t('area_soon'))));
}

// Minigames of the area, in route order. Playable ones show how many levels you passed
// (read from the same localStorage key the game writes); planned ones say "coming soon".
function gamesSection(posts) {
  const tiles = posts.flatMap((post) => (post.games || []).map((g) => {
    const anchor = norm(g.heading).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const href = `post.html?p=${encodeURIComponent(post.slug)}#${anchor}`;
    let status;
    if (g.block) {
      const key = `game:${post.slug}:${g.block}:${g.n}${post.lang === DEFAULT_LANG ? '' : `:${post.lang}`}`;
      const solved = (store.get(key, {}).solved || []).length;
      const total = LEVEL_COUNT[g.block] || solved;
      status = el('span', { class: `game-tile__status${solved && solved >= total ? ' is-done' : ''}` },
        solved >= total && total ? '✓ ' : '▶ ', t('area_levels')(solved, total));
    } else {
      status = el('span', { class: 'game-tile__status is-soon' }, t('area_soon'));
    }
    return el('li', { class: `game-tile${g.block ? '' : ' is-soon'}` },
      el('span', { class: 'game-tile__icon', 'aria-hidden': 'true' }, postIcon(post, 'game-tile__emoji')),
      el('span', { class: 'game-tile__text' },
        el('a', { class: 'game-tile__link card__link', href }, g.name),
        el('span', { class: 'game-tile__post' }, post.title),
        status));
  }));
  if (!tiles.length) return null;
  // playable games first, then the planned ones (each group keeps the route order)
  tiles.sort((a, b) => a.classList.contains('is-soon') - b.classList.contains('is-soon'));
  return el('section', { class: 'route games-list', 'aria-labelledby': 'games-title' },
    el('h2', { class: 'route__title', id: 'games-title' }, t('area_games')),
    el('p', { class: 'route__desc' }, t('area_games_desc')),
    el('ul', { class: 'game-tiles' }, tiles));
}

try {
  if (!isSafeSlug(slug)) throw new Error('not-found');
  const catalog = await loadCatalog();
  const found = findArea(catalog);
  if (!found) throw new Error('not-found');
  const { area, index } = found;
  renderSyllabus(document.getElementById('syllabus'), catalog.syllabus, catalog.posts, { area: slug });

  const bySlug = new Map(catalog.posts.map((p) => [p.slug, p]));
  const topics = area.units.flatMap((u) => u.topics);
  const ready = topics.filter((tp) => tp.slug && bySlug.has(tp.slug));
  const done = ready.filter((tp) => getStatus(tp.slug) === 'dominado').length;
  const intro = await overview(catalog.areaPages.get(slug));
  const title = intro?.title || area.title;
  document.title = `${title} · valy's lilys`;

  // numbers keep counting across units, so the route reads 1 → 20
  let n = 0;
  const units = area.units.map((unit, u) => el('section', { class: 'route__unit', 'aria-labelledby': `unit-${u}` },
    el('h3', { class: 'route__unit-title', id: `unit-${u}` },
      el('span', { class: 'route__unit-num' }, t('area_unit')(u + 1)), ' ', unit.title),
    el('ol', { class: 'route__steps', start: String(n + 1) }, unit.topics.map((topic) => step(topic, ++n, bySlug)))));

  const pct = ready.length ? Math.round((done / ready.length) * 100) : 0;
  // the width is set from JS: the CSP blocks style="…" attributes, but not element.style
  const bar = el('div', { class: 'meter__bar' });
  bar.style.width = `${pct}%`;
  main.replaceChildren(
    back,
    el('article', { class: 'article area' },
      el('header', { class: 'article__head area__head' },
        el('span', { class: `area__icon tone--${AREA_TONES[index % AREA_TONES.length]}`, 'aria-hidden': 'true' }, intro?.emoji || area.icon || title[0]),
        el('div', {},
          el('h1', { class: 'article__title' }, title),
          intro?.summary ? el('p', { class: 'area__summary' }, intro.summary) : null,
          el('ul', { class: 'area__stats' },
            el('li', {}, t('area_topics')(topics.length)),
            el('li', {}, t('area_ready')(ready.length)),
            el('li', {}, t('area_done')(done))),
          el('div', { class: 'meter', role: 'progressbar', 'aria-label': t('area_progress'), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct) },
            bar))),
      intro ? el('div', { class: 'article__body area__intro', lang: intro.lang }, intro.body) : null,
      gamesSection(ready.map((tp) => bySlug.get(tp.slug))),
      el('section', { class: 'route', 'aria-labelledby': 'route-title' },
        el('h2', { class: 'route__title', id: 'route-title' }, t('area_route')),
        units)));
} catch (err) {
  if (err.message !== 'not-found') console.error(err);
  main.replaceChildren(back, el('p', { class: 'error' }, err.message === 'not-found' ? t('area_not_found') : t('error_catalog')));
}
