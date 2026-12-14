import { initApp, icon } from '../core/app.js';
import { GLOSSARY, GLOSSARY_CATEGORIES, GLOSSARY_MAP } from '../../data/glossary.js';
import { escapeHTML } from '../core/utils.js';
import { playSound } from '../core/audio.js';

initApp({ page: 'glossary' });

const state = { query: '', category: 'all', letter: null };

document.querySelectorAll('[data-icon-slot]').forEach((node) => {
  node.innerHTML = icon(node.dataset.iconSlot);
  node.classList.add('icon');
});

const CATEGORY_LABEL = Object.fromEntries(GLOSSARY_CATEGORIES.map((category) => [category.id, category.label]));

const searchInput = document.querySelector('[data-glossary-search]');
const grid = document.querySelector('[data-glossary-grid]');
const empty = document.querySelector('[data-glossary-empty]');
const summary = document.querySelector('[data-glossary-summary]');
const countBadge = document.querySelector('[data-glossary-count]');
const alphaBar = document.querySelector('[data-alpha-bar]');
const categoryChips = document.querySelector('[data-category-chips]');

/* ---------------------------------------------------------------- controls */
function renderCategories() {
  categoryChips.innerHTML = GLOSSARY_CATEGORIES.map((category) => `
    <button type="button" class="filter-chip ${state.category === category.id ? 'is-active' : ''}" data-category="${category.id}" aria-pressed="${state.category === category.id}">
      ${escapeHTML(category.label)}
    </button>
  `).join('');
}

function renderAlpha() {
  const letters = [...new Set(GLOSSARY.map((entry) => entry.term.charAt(0).toUpperCase()))].sort();
  alphaBar.innerHTML = `
    <button type="button" class="alpha-btn" data-letter="all" aria-pressed="${state.letter ? 'false' : 'true'}" title="All letters">All</button>
    ${letters.map((letter) => `<button type="button" class="alpha-btn" data-letter="${letter}" aria-pressed="${state.letter === letter}" aria-label="Terms starting with ${letter}">${letter}</button>`).join('')}
  `;
}

/* ---------------------------------------------------------------- filter */
function matches(entry) {
  if (state.category !== 'all' && entry.category !== state.category) return false;
  if (state.letter && entry.term.charAt(0).toUpperCase() !== state.letter) return false;
  if (!state.query) return true;
  const haystack = [entry.term, entry.definition, entry.analogy, entry.category].join(' ').toLowerCase();
  return haystack.includes(state.query.toLowerCase());
}

function highlight(text, query) {
  const safe = escapeHTML(text);
  if (!query) return safe;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return safe.replace(new RegExp(`(${escaped})`, 'ig'), '<mark class="glossary-mark">$1</mark>');
}

function card(entry) {
  const related = (entry.related || [])
    .map((slug) => GLOSSARY_MAP[slug])
    .filter(Boolean)
    .slice(0, 4);
  return `
    <article class="glossary-card" id="term-${escapeHTML(entry.slug)}" data-term="${escapeHTML(entry.slug)}">
      <div class="glossary-card__head">
        <h2 class="glossary-term">${highlight(entry.term, state.query)}</h2>
        <span class="glossary-cat">${escapeHTML(CATEGORY_LABEL[entry.category] || entry.category)}</span>
      </div>
      <p class="glossary-def">${highlight(entry.definition, state.query)}</p>
      ${entry.analogy ? `<p class="glossary-analogy"><strong>Think of it like…</strong> ${highlight(entry.analogy, state.query)}</p>` : ''}
      ${entry.code ? `<div class="glossary-code"><pre tabindex="0" aria-label="Code example"><code>${escapeHTML(entry.code)}</code></pre></div>` : ''}
      ${related.length ? `<div class="glossary-related"><span>See also</span>${related.map((item) => `<button type="button" data-related="${escapeHTML(item.slug)}">${escapeHTML(item.term)}</button>`).join('')}</div>` : ''}
    </article>
  `;
}

function render() {
  const visible = GLOSSARY
    .filter(matches)
    .sort((a, b) => a.term.localeCompare(b.term));
  grid.innerHTML = visible.map(card).join('');
  grid.hidden = visible.length === 0;
  empty.hidden = visible.length > 0;

  const filterBits = [];
  if (state.query) filterBits.push(`“${state.query}”`);
  if (state.category !== 'all') filterBits.push(CATEGORY_LABEL[state.category]);
  if (state.letter) filterBits.push(`starting with ${state.letter}`);
  summary.textContent = visible.length === GLOSSARY.length
    ? `Showing all ${GLOSSARY.length} terms, alphabetically.`
    : `Showing ${visible.length} of ${GLOSSARY.length} terms${filterBits.length ? ` · ${filterBits.join(' · ')}` : ''}.`;
  if (countBadge) countBadge.textContent = `${GLOSSARY.length} terms, ${GLOSSARY_CATEGORIES.length - 1} categories`;
}

/* ---------------------------------------------------------------- events */
categoryChips.addEventListener('click', (event) => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  state.category = button.dataset.category;
  renderCategories();
  render();
  playSound('click');
});

alphaBar.addEventListener('click', (event) => {
  const button = event.target.closest('[data-letter]');
  if (!button) return;
  const letter = button.dataset.letter;
  state.letter = letter === 'all' || state.letter === letter ? null : letter;
  renderAlpha();
  render();
  playSound('click');
});

let searchTimer = null;
searchInput?.addEventListener('input', (event) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.query = event.target.value.trim();
    render();
  }, 120);
});

document.querySelectorAll('[data-clear-glossary]').forEach((button) => {
  button.addEventListener('click', () => {
    state.query = '';
    state.category = 'all';
    state.letter = null;
    if (searchInput) searchInput.value = '';
    renderCategories();
    renderAlpha();
    render();
    searchInput?.focus();
  });
});

grid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-related]');
  if (!button) return;
  const slug = button.dataset.related;
  const entry = GLOSSARY_MAP[slug];
  if (!entry) return;
  state.query = '';
  state.category = 'all';
  state.letter = null;
  if (searchInput) searchInput.value = '';
  renderCategories();
  renderAlpha();
  render();
  const target = document.getElementById(`term-${slug}`);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.classList.add('is-flash');
    setTimeout(() => target.classList.remove('is-flash'), 1400);
  }
  playSound('open');
});

document.addEventListener('keydown', (event) => {
  const tag = document.activeElement?.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  if (event.key === '/' && !typing) {
    event.preventDefault();
    searchInput?.focus();
  }
  if (event.key === 'Escape' && document.activeElement === searchInput) {
    searchInput.value = '';
    state.query = '';
    render();
  }
});

/* ---------------------------------------------------------------- init */
renderCategories();
renderAlpha();
render();

const params = new URLSearchParams(window.location.search);
if (params.get('q')) {
  state.query = params.get('q');
  if (searchInput) searchInput.value = state.query;
  render();
}
if (params.get('term') && GLOSSARY_MAP[params.get('term')]) {
  setTimeout(() => {
    document.getElementById(`term-${params.get('term')}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 300);
}
