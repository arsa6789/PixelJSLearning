import { initApp, icon } from '../core/app.js';
import { WORLDS, getOverallProgress, getWorldProgress, getState, isLessonDone, isWorldUnlocked } from '../core/state.js';
import { LESSONS } from '../../data/lessons.js';
import { levelFromXP } from '../core/config.js';
import { spriteStyle } from '../core/ui.js';
import { setupReveal } from '../core/ui.js';
import { escapeHTML } from '../core/utils.js';

initApp({ page: 'index' });

const state = getState();

/* ---------------------------------------------------------------- icons */
document.querySelectorAll('[data-icon-slot]').forEach((node) => {
  node.innerHTML = icon(node.dataset.iconSlot);
  node.classList.add('icon');
});

/* ---------------------------------------------------------------- sprites */
document.querySelectorAll('[data-npc]').forEach((node) => {
  node.style.cssText = spriteStyle(node.dataset.npc, { frame: 0, scale: 2 });
  node.classList.add('sprite-portrait--npc');
});
const heroSprite = document.querySelector('[data-hero-sprite]');
if (heroSprite) {
  heroSprite.style.cssText = spriteStyle('hero', { frame: 0, row: 0, scale: 2 });
  heroSprite.classList.add('sprite-hero', 'sprite-hero--idle');
}
const scrollArrow = document.querySelector('.scroll-hint .sprite');
if (scrollArrow) {
  scrollArrow.outerHTML = `<span class="icon" aria-hidden="true">${icon('arrow-down')}</span>`;
}

/* ---------------------------------------------------------------- continue */
function nextStop() {
  const nextLesson = LESSONS.find((lesson) => !isLessonDone(lesson.id));
  if (nextLesson) {
    return {
      href: `/lesson.html?lesson=${nextLesson.id}`,
      label: state.stats.lessonsCompleted ? 'Continue your next lesson' : 'Begin your first lesson',
      note: `Next stop: ${nextLesson.title}`,
    };
  }
  return {
    href: '/challenges.html',
    label: 'Try the final challenges',
    note: 'Every lesson complete — the boss challenges await.',
  };
}

const stop = nextStop();
document.querySelectorAll('[data-continue]').forEach((link) => {
  link.href = stop.href;
  const label = link.querySelector('[data-continue-label]');
  if (label) label.textContent = stop.label;
});
document.querySelectorAll('[data-continue-note]').forEach((node) => { node.textContent = stop.note; });

/* ---------------------------------------------------------------- world strip */
const strip = document.querySelector('[data-world-strip]');
if (strip) {
  strip.innerHTML = WORLDS.map((world) => {
    const unlocked = isWorldUnlocked(world.id);
    const progress = getWorldProgress(world.id);
    return `
      <a class="world-strip__item ${unlocked ? '' : 'is-locked'}" href="${unlocked ? `/worlds.html#${world.id}` : '/worlds.html'}">
        <span class="world-strip__img">
          <img src="${world.art}" alt="" width="320" height="200" loading="lazy" decoding="async">
          <span class="world-strip__num">${world.number}</span>
        </span>
        <span>${escapeHTML(world.name)}</span>
        <small>${unlocked ? `${progress.percent}% complete` : 'Locked'}</small>
      </a>
    `;
  }).join('');
}

/* ---------------------------------------------------------------- progression */
const progression = document.querySelector('[data-progression]');
if (progression) {
  progression.innerHTML = WORLDS.map((world) => {
    const unlocked = isWorldUnlocked(world.id);
    const progress = getWorldProgress(world.id);
    return `
      <a class="progression-step ${progress.percent >= 100 ? 'is-done' : ''}" href="${unlocked ? `/worlds.html#${world.id}` : '/worlds.html'}">
        <span class="progression-step__num">${progress.percent >= 100 ? icon('check') : world.number}</span>
        <span>
          <strong>${escapeHTML(world.name)}</strong>
          <span>${unlocked ? `${world.lessons.length} lessons · ${progress.percent}% complete` : 'Finish the previous world to unlock'}</span>
        </span>
        <span class="progression-step__topics">${escapeHTML(world.topics.slice(0, 2).join(' · '))}</span>
      </a>
    `;
  }).join('');
}

/* ---------------------------------------------------------------- journey stats */
const level = levelFromXP(state.xp);
const put = (selector, value) => {
  const node = document.querySelector(selector);
  if (node) node.textContent = value;
};
put('[data-stat="level"]', level.level);
put('[data-stat="xp"]', state.xp || 0);
put('[data-stat="lessons"]', state.stats.lessonsCompleted || 0);
put('[data-stat="streak"]', state.streak.count || 1);

const overall = getOverallProgress();
const bar = document.querySelector('[data-overall-bar] .progress__fill');
if (bar) bar.style.width = `${overall.percent}%`;
put('[data-overall-label]', `${overall.percent}%`);

/* ---------------------------------------------------------------- hero bubble */
const bubbles = [
  'Psst — press <strong>E</strong> to talk to villagers.',
  'Every world teaches one new trick.',
  'You cannot break anything. The code runs in a sandbox.',
  'Collect shards to light the path ahead.',
];
const bubble = document.getElementById('hero-bubble');
if (bubble) {
  let i = 0;
  setInterval(() => {
    i = (i + 1) % bubbles.length;
    bubble.style.opacity = '0';
    setTimeout(() => {
      bubble.innerHTML = bubbles[i];
      bubble.style.opacity = '1';
    }, 220);
  }, 5200);
  bubble.style.transition = 'opacity .22s ease';
}

/* ---------------------------------------------------------------- reveal */
const revealTargets = document.querySelectorAll('.how-card, .feature-card, .character-card, .landing-stat');
revealTargets.forEach((node, index) => {
  node.classList.add('reveal');
  node.style.transitionDelay = `${Math.min(index * 40, 240)}ms`;
});
setupReveal();
