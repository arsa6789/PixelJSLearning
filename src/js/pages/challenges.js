import { initApp, icon } from '../core/app.js';
import { CHALLENGES, BOSS_CHALLENGES, MISSION_CHALLENGES, PRACTICE_CHALLENGES, getChallenge } from '../../data/challenges.js';
import { WORLDS, getState, isChallengeDone } from '../core/state.js';
import { DIFFICULTY_LABELS, TOPIC_ICONS } from '../core/config.js';
import { openChallengeModal } from '../components/challenge-player.js';
import { escapeHTML } from '../core/utils.js';

initApp({ page: 'challenges' });

const state = getState();
const worldOrder = Object.fromEntries(WORLDS.map((world, index) => [world.id, index]));
const kindOrder = { mission: 0, challenge: 1, boss: 2, practice: 3 };
const KIND_LABEL = { mission: 'Mission', boss: 'Boss', challenge: 'Practice', practice: 'Practice' };

const filters = { kind: 'all', world: 'all', difficulty: 'all', query: '', quick: null };

document.querySelectorAll('[data-icon-slot]').forEach((node) => {
  node.innerHTML = icon(node.dataset.iconSlot);
  node.classList.add('icon');
});

/* ---------------------------------------------------------------- world select */
const worldSelect = document.querySelector('[data-world]');
if (worldSelect) {
  worldSelect.insertAdjacentHTML('beforeend', WORLDS.map((world) =>
    `<option value="${world.id}">World ${world.number} · ${escapeHTML(world.name)}</option>`
  ).join(''));
}

/* ---------------------------------------------------------------- sorting + filtering */
const ordered = [...CHALLENGES].sort((a, b) => {
  const worldDiff = (worldOrder[a.worldId] ?? 99) - (worldOrder[b.worldId] ?? 99);
  if (worldDiff) return worldDiff;
  return (kindOrder[a.kind] ?? 9) - (kindOrder[b.kind] ?? 9);
});

function matches(challenge) {
  if (filters.kind !== 'all' && challenge.kind !== filters.kind) return false;
  if (filters.world !== 'all' && challenge.worldId !== filters.world) return false;
  if (filters.difficulty !== 'all' && challenge.difficulty !== filters.difficulty) return false;
  if (filters.quick === 'unfinished' && isChallengeDone(challenge.id)) return false;
  if (filters.quick === 'boss' && challenge.kind !== 'boss') return false;
  if (filters.query) {
    const haystack = [challenge.title, challenge.brief, challenge.expected, ...(challenge.topics || [])]
      .filter(Boolean).join(' ').toLowerCase();
    if (!haystack.includes(filters.query.toLowerCase())) return false;
  }
  return true;
}

/* ---------------------------------------------------------------- summary */
function renderSummary() {
  const done = CHALLENGES.filter((challenge) => isChallengeDone(challenge.id)).length;
  const remainingXp = CHALLENGES
    .filter((challenge) => !isChallengeDone(challenge.id))
    .reduce((sum, challenge) => sum + (challenge.xp || 0), 0);
  const set = (selector, value) => {
    const node = document.querySelector(selector);
    if (node) node.textContent = value;
  };
  set('[data-summary="done"]', `${done} of ${CHALLENGES.length} completed`);
  set('[data-summary="available"]', `${BOSS_CHALLENGES.length} bosses · ${MISSION_CHALLENGES.length} missions · ${PRACTICE_CHALLENGES.length} practice`);
  set('[data-summary="xp"]', `${remainingXp} XP still to earn`);
}

/* ---------------------------------------------------------------- cards */
function card(challenge) {
  const world = WORLDS.find((item) => item.id === challenge.worldId);
  const done = isChallengeDone(challenge.id);
  const topics = (challenge.topics || []).slice(0, 2)
    .map((topic) => `<span class="tag tag--ink" style="font-size:.66rem">${icon(TOPIC_ICONS[topic] || 'code')}${escapeHTML(topic)}</span>`)
    .join('');
  return `
    <button type="button" class="challenge-tile ${done ? 'challenge-tile--done' : ''} diff--${challenge.difficulty || 'beginner'}"
      data-challenge="${challenge.id}" style="width:100%;font:inherit">
      ${done ? `<span class="challenge-tile__done" aria-hidden="true">${icon('check')}</span>` : ''}
      <div class="challenge-tile__top">
        <span class="tag tag--${challenge.kind === 'boss' ? 'coral' : challenge.kind === 'mission' ? 'gold' : 'teal'}">
          ${icon(challenge.kind === 'boss' ? 'sword' : challenge.kind === 'mission' ? 'flag' : 'target')}${KIND_LABEL[challenge.kind] || 'Challenge'}
        </span>
        <span class="tag diff--${challenge.difficulty || 'beginner'}"><i class="diff-dot"></i>${DIFFICULTY_LABELS[challenge.difficulty] || 'Beginner'}</span>
      </div>
      <h3>${escapeHTML(challenge.title)}</h3>
      <p>${escapeHTML(challenge.brief || '')}</p>
      <div class="chip-row">${topics}</div>
      <div class="challenge-tile__foot">
        <span>${world ? `W${world.number} · ${escapeHTML(world.name)}` : 'The realm'}</span>
        <span>${icon('zap')} ${challenge.xp || 0} XP</span>
      </div>
    </button>
  `;
}

const grid = document.querySelector('[data-challenge-grid]');
const empty = document.querySelector('[data-empty]');
const resultTitle = document.querySelector('[data-result-title]');
const resultCount = document.querySelector('[data-result-count]');

function renderGrid() {
  const visible = ordered.filter(matches);
  grid.innerHTML = visible.map(card).join('');
  if (empty) empty.hidden = visible.length > 0;
  grid.hidden = visible.length === 0;

  const label = filters.kind === 'all' ? 'challenges' : `${KIND_LABEL[filters.kind].toLowerCase()}${filters.kind === 'challenge' ? ' challenges' : 's'}`;
  if (resultTitle) resultTitle.textContent = filters.query ? `Results for “${filters.query}”` : filters.kind === 'all' ? 'All challenges' : `${KIND_LABEL[filters.kind]} ${filters.kind === 'boss' ? 'battles' : 'challenges'}`;
  if (resultCount) resultCount.textContent = `${visible.length} ${label}${filters.world !== 'all' ? ` in ${WORLDS.find((w) => w.id === filters.world)?.name}` : ''}${filters.difficulty !== 'all' ? ` · ${DIFFICULTY_LABELS[filters.difficulty]}` : ''}`;
  renderSummary();
}

/* ---------------------------------------------------------------- controls */
function setKind(kind) {
  filters.kind = kind;
  filters.quick = null;
  document.querySelectorAll('[data-kind]').forEach((button) => {
    const active = button.dataset.kind === kind;
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
    button.classList.toggle('is-active', active);
  });
  document.querySelectorAll('[data-quick]').forEach((button) => button.setAttribute('aria-pressed', 'false'));
  renderGrid();
}

document.querySelectorAll('[data-kind]').forEach((button) => {
  button.addEventListener('click', () => setKind(button.dataset.kind));
});

document.querySelectorAll('[data-quick]').forEach((button) => {
  button.addEventListener('click', () => {
    const quick = button.dataset.quick;
    if (filters.quick === quick) {
      filters.quick = null;
      button.setAttribute('aria-pressed', 'false');
    } else {
      filters.quick = quick;
      document.querySelectorAll('[data-quick]').forEach((node) => node.setAttribute('aria-pressed', node === button ? 'true' : 'false'));
      if (quick === 'boss') {
        filters.kind = 'all';
        document.querySelectorAll('[data-kind]').forEach((node) => {
          const active = node.dataset.kind === 'all';
          node.setAttribute('aria-pressed', active ? 'true' : 'false');
          node.classList.toggle('is-active', active);
        });
      }
    }
    renderGrid();
  });
});

document.querySelector('[data-world]')?.addEventListener('change', (event) => {
  filters.world = event.target.value;
  renderGrid();
});

document.querySelector('[data-difficulty]')?.addEventListener('change', (event) => {
  filters.difficulty = event.target.value;
  renderGrid();
});

let searchTimer = null;
document.querySelector('[data-search]')?.addEventListener('input', (event) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    filters.query = event.target.value.trim();
    renderGrid();
  }, 120);
});

document.querySelectorAll('[data-reset-filters]').forEach((button) => {
  button.addEventListener('click', () => {
    filters.kind = 'all';
    filters.world = 'all';
    filters.difficulty = 'all';
    filters.query = '';
    filters.quick = null;
    const search = document.querySelector('[data-search]');
    if (search) search.value = '';
    const world = document.querySelector('[data-world]');
    if (world) world.value = 'all';
    const difficulty = document.querySelector('[data-difficulty]');
    if (difficulty) difficulty.value = 'all';
    document.querySelectorAll('[data-kind]').forEach((node) => {
      const active = node.dataset.kind === 'all';
      node.setAttribute('aria-pressed', active ? 'true' : 'false');
      node.classList.toggle('is-active', active);
    });
    document.querySelectorAll('[data-quick]').forEach((node) => node.setAttribute('aria-pressed', 'false'));
    renderGrid();
  });
});

/* ---------------------------------------------------------------- open */
document.addEventListener('click', (event) => {
  const tile = event.target.closest('[data-challenge]');
  if (!tile) return;
  const challenge = getChallenge(tile.dataset.challenge);
  if (!challenge) return;
  openChallengeModal({
    challenge,
    onComplete: () => {
      renderGrid();
    },
  });
});

/* Deep link to open a single challenge: /challenges.html?challenge=boss-w1 */
const params = new URLSearchParams(window.location.search);
const deepLink = params.get('challenge');
if (deepLink) {
  const challenge = getChallenge(deepLink);
  if (challenge) {
    setTimeout(() => openChallengeModal({ challenge, onComplete: () => renderGrid() }), 350);
  }
}

renderGrid();
