// cards.js — post cards shared by the home page and the area pages.
import { el, dateLine, SECTIONS, sectionName, postIcon, langTag } from './data.js';
import { t } from './i18n.js';
import { getStatus, isTopic } from './progress.js';

export const postUrl = (post) => `post.html?p=${encodeURIComponent(post.slug)}`;

// Progress state of a topic as a small pill: icon + word (never color alone).
// The diary and the about page are not topics, so they get none.
const STATUS_ICON = { disponible: '○', 'en-progreso': '•', dominado: '✓', bloqueado: '🔒' };
export function statusPill(post) {
  if (!isTopic(post)) return null;
  const s = getStatus(post.slug, post);
  return el('span', { class: `status-pill status-pill--${s}` },
    el('span', { 'aria-hidden': 'true' }, STATUS_ICON[s]), ` ${t(`status_${s}`)}`);
}

// The whole card is clickable, but there is only ONE link: the title.
// CSS stretches that link over the card (.card__link::after), so screen readers
// announce just the title instead of reading the whole card as a link.
export function card(post, extraClass = '') {
  const tone = SECTIONS[post.section] || 'lav';
  const date = dateLine(post);
  return el('article', { class: `card ${extraClass}` },
    el('div', { class: `card__bar tone--${tone}` }),
    el('div', { class: 'card__body' },
      el('div', { class: 'meta' },
        el('span', { class: 'section-label' }, sectionName(post.section), langTag(post)),
        statusPill(post),
        postIcon(post, 'emoji')),
      el('h3', {}, el('a', { class: 'card__link', href: postUrl(post) }, post.title)),
      date ? el('p', { class: 'date' }, date) : null,
      post.summary ? el('p', { class: 'card__summary' }, post.summary) : null,
      post.tags?.length ? el('ul', { class: 'tags' }, post.tags.map((tag) => el('li', { class: 'tag' }, `#${tag}`))) : null));
}

