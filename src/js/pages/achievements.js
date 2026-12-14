import { initApp, icon } from '../core/app.js';
import { ACHIEVEMENTS, achievementProgress, isUnlocked } from '../core/achievements.js';
import { getState, subscribe } from '../core/state.js';
import { dateLabel } from '../core/utils.js';
import { escapeHTML } from '../core/utils.js';

initApp({ page: 'achievements' });

document.querySelectorAll('[data-icon-slot]').forEach((node) => {
  node.innerHTML = icon(node.dataset.iconSlot);
  node.classList.add('icon');
});

let filter = 'all';

const grid = document.querySelector('[data-achievement-grid]');
const empty = document.querySelector('[data-achievements-empty]');
const countLabel = document.querySelector('[data-filter-count]');

function unlockedCount() {
  return ACHIEVEMENTS.filter((achievement) => isUnlocked(achievement.id)).length;
}

function renderSummary() {
  const state = getState();
  const unlocked = unlockedCount();
  const total = ACHIEVEMENTS.length;
  const percent = Math.round((unlocked / total) * 100);
  const earnedXp = ACHIEVEMENTS
    .filter((achievement) => isUnlocked(achievement.id))
    .reduce((sum, achievement) => sum + (achievement.xp || 0), 0);
  const set = (selector, value) => {
    const node = document.querySelector(selector);
    if (node) node.textContent = value;
  };
  set('[data-trophy="count"]', `${unlocked} / ${total} unlocked`);
  set('[data-trophy="xp"]', `${earnedXp} XP earned from medals`);
  set('[data-trophy="percent"]', `${percent}%`);
  set('[data-trophy="hint"]', unlocked === total
    ? 'Every medal collected. Professor Byte is speechless.'
    : `${total - unlocked} medal${total - unlocked === 1 ? '' : 's'} still waiting. Each card shows its requirement.`);
  const bar = document.querySelector('[data-trophy="bar"]');
  if (bar) bar.style.width = `${percent}%`;
  void state;
}

function card(achievement) {
  const unlocked = isUnlocked(achievement.id);
  const record = getState().achievements?.[achievement.id];
  const progress = achievementProgress(achievement);
  const percent = progress.target ? Math.min(100, Math.round((progress.current / progress.target) * 100)) : 0;
  const close = !unlocked && percent >= 50;
  return `
    <article class="achievement-card ${unlocked ? 'is-unlocked' : 'is-locked'}" data-achievement="${achievement.id}" data-close="${close}">
      <span class="achievement-card__shine" aria-hidden="true"></span>
      <div class="achievement-card__top">
        <span class="medallion medallion--${unlocked ? (achievement.tone || 'green') : 'locked'}">${icon(unlocked ? achievement.icon : 'lock')}</span>
        <span class="achievement-card__status">${unlocked ? 'Unlocked' : 'Locked'}</span>
      </div>
      <h3>${escapeHTML(achievement.name)}</h3>
      <p>${escapeHTML(achievement.description)}</p>
      ${unlocked
        ? `<p class="muted" style="font-size:.78rem;font-style:italic;margin-top:.1rem">“${escapeHTML(achievement.lore || 'Earned by doing.')}”</p>`
        : `<div class="achievement-card__progress">
            <div class="progress-label"><span>Progress</span><span>${progress.label || `${progress.current} / ${progress.target}`}</span></div>
            <div class="progress"><i class="progress__fill" style="width:${percent}%"></i></div>
          </div>`}
      <div class="achievement-card__date">
        ${unlocked
          ? `${icon('check')} Earned ${record?.unlockedAt ? dateLabel(record.unlockedAt) : 'recently'} · +${achievement.xp || 20} XP`
          : `${icon('zap')} Reward: ${achievement.xp || 20} XP`}
      </div>
    </article>
  `;
}

function render() {
  const list = ACHIEVEMENTS.filter((achievement) => {
    const unlocked = isUnlocked(achievement.id);
    if (filter === 'unlocked') return unlocked;
    if (filter === 'locked') return !unlocked;
    if (filter === 'close') {
      const progress = achievementProgress(achievement);
      return !unlocked && progress.target && progress.current / progress.target >= 0.5;
    }
    return true;
  });
  grid.innerHTML = list.map(card).join('');
  grid.hidden = list.length === 0;
  if (empty) empty.hidden = list.length > 0;
  if (countLabel) countLabel.textContent = `${list.length} medal${list.length === 1 ? '' : 's'}`;
  renderSummary();
}

document.querySelectorAll('[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    filter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach((node) => {
      const active = node === button;
      node.setAttribute('aria-pressed', active ? 'true' : 'false');
      node.classList.toggle('is-active', active);
    });
    render();
  });
});

subscribe(({ type }) => {
  if (type === 'achievement' || type === 'change') render();
});

render();
