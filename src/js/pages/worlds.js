import { initApp, icon } from '../core/app.js';
import {
  WORLDS,
  getCurrentWorldId,
  getOverallProgress,
  getUnlockRequirement,
  getWorldProgress,
  getState,
  isWorldUnlocked,
  getDungeonRecord,
  monsterDefeats,
} from '../core/state.js';
import { CHALLENGE_MAP } from '../../data/challenges.js';
import { dungeonForWorld } from '../../data/dungeons.js';
import { TOPIC_ICONS } from '../core/config.js';
import { openModal } from '../core/ui.js';
import { escapeHTML } from '../core/utils.js';
import { spriteStyle } from '../core/ui.js';

initApp({ page: 'worlds' });

const state = getState();
const currentId = getCurrentWorldId();

const icons = document.querySelectorAll('[data-icon-slot]');
icons.forEach((node) => { node.innerHTML = icon(node.dataset.iconSlot); node.classList.add('icon'); });

/* ---------------------------------------------------------------- summary */
const overall = getOverallProgress();
const unlockedCount = WORLDS.filter((w) => isWorldUnlocked(w.id)).length;
const bosses = WORLDS.filter((w) => state.worlds[w.id]?.bossDefeated).length;
const set = (selector, value) => {
  const node = document.querySelector(selector);
  if (node) node.textContent = value;
};
set('[data-summary="unlocked"]', `${unlockedCount} of ${WORLDS.length} worlds open`);
set('[data-summary="bosses"]', `${bosses} boss${bosses === 1 ? '' : 'es'} calmed`);
set('[data-summary="progress"]', `${overall.percent}% of the realm`);

/* ---------------------------------------------------------------- map */
const map = document.querySelector('[data-world-map]');

function worldNode(world, index) {
  const unlocked = isWorldUnlocked(world.id);
  const progress = getWorldProgress(world.id);
  const done = Boolean(state.worlds[world.id]?.bossDefeated);
  const current = world.id === currentId && !done;
  return `
    <div class="map-node ${unlocked ? '' : 'map-node--locked'} ${done ? 'map-node--done' : ''} ${current ? 'map-node--current map-node--pulse' : ''}"
         style="left:${world.map.x}%;top:${world.map.y}%">
      ${current ? `<span class="map-node__here" aria-hidden="true"><span class="sprite sprite-hero" style="${spriteStyle('hero', { frame: 0, row: 0, scale: 1 })}"></span><span>You are here</span></span>` : ''}
      <button type="button" class="map-node__btn" data-world-open="${world.id}" aria-label="${escapeHTML(world.name)}, chapter ${world.number}${unlocked ? `, ${progress.percent}% complete` : ', locked'}">
        <span class="map-node__thumb" style="background-image:url('${world.art}')"></span>
        ${unlocked ? '' : `<span class="map-node__lock">${icon('lock')}</span>`}
        <span class="map-node__num">${done ? icon('check') : world.number}</span>
      </button>
      <span class="map-node__label">${escapeHTML(world.name)}</span>
      ${unlocked ? `<span class="map-node__pct">${progress.percent}% complete</span>` : ''}
    </div>
  `;
}

if (map) {
  map.innerHTML = WORLDS.map(worldNode).join('');
}

/* ---------------------------------------------------------------- cards */
function topicChips(world) {
  return world.topics.slice(0, 4).map((topic) => `<span class="tag tag--ink" style="font-size:.68rem">${icon(TOPIC_ICONS[world.topicIds?.[0]] || 'code')}${escapeHTML(topic)}</span>`).join('');
}

function worldCard(world) {
  const unlocked = isWorldUnlocked(world.id);
  const progress = getWorldProgress(world.id);
  const done = Boolean(state.worlds[world.id]?.bossDefeated);
  const current = world.id === currentId && !done;
  const boss = world.boss;
  const dungeon = dungeonForWorld(world.id);
  const dungeonRecord = getDungeonRecord(world.id);
  const quieted = monsterDefeats(world.id);
  return `
    <article class="card world-card ${unlocked ? '' : 'world-card--locked'} ${current ? 'world-card--current' : ''}" id="${world.id}">
      <div class="world-card__media">
        <img src="${world.art}" alt="Pixel art of ${escapeHTML(world.name)}" loading="lazy" width="640" height="360">
        <span class="world-card__num">World ${world.number}</span>
        <span class="world-card__state">
          ${done ? `<span class="tag tag--green">${icon('check')} Complete</span>` : unlocked ? `<span class="tag tag--gold">${icon('compass')} Open</span>` : `<span class="tag tag--ink">${icon('lock')} Locked</span>`}
        </span>
        ${unlocked ? '' : `<div class="world-card__lock">${icon('lock')}<span>Finish ${escapeHTML(getUnlockRequirement(world.id)?.world?.name || 'the previous world')}</span></div>`}
      </div>
      <div class="world-card__body">
        <div>
          <h3 style="font-size:1.25rem">${escapeHTML(world.name)}</h3>
          <p class="muted" style="font-size:.82rem;margin-top:.2rem">${escapeHTML(world.subtitle)}</p>
        </div>
        <p style="font-size:.86rem;color:var(--ink-soft)">${escapeHTML(world.description)}</p>
        <div class="world-card__topics">${topicChips(world)}</div>
        <div>
          <div class="progress-label"><span>World progress</span><span>${progress.percent}%</span></div>
          <div class="progress ${done ? 'progress--teal' : ''}"><i class="progress__fill" style="width:${progress.percent}%"></i></div>
        </div>
        <div class="world-card__foot">
          <span class="muted" style="font-size:.72rem;font-weight:800">${world.lessons.length} lessons · ${world.missions.length} mission${world.missions.length === 1 ? '' : 's'} · ${boss ? '1 boss' : 'no boss'}${dungeon ? ` · ${dungeonRecord.clearedAt ? 'dungeon cleared' : '1 dungeon'}` : ''}</span>
          ${unlocked
            ? `<div style="display:flex;gap:.4rem;flex-wrap:wrap"><a class="btn btn--outline btn--sm" href="/lesson.html?world=${world.id}">Lessons</a><a class="btn btn--primary btn--sm" href="/adventure.html?world=${world.id}">Enter ${icon('arrow-right')}</a></div>`
            : `<button type="button" class="btn btn--paper btn--sm" data-world-locked="${world.id}">${icon('lock')} Unlock</button>`}
        </div>
      </div>
    </article>
  `;
}

const list = document.querySelector('[data-world-list]');
if (list) list.innerHTML = WORLDS.map(worldCard).join('');

/* ---------------------------------------------------------------- world modal */
function openWorld(worldId) {
  const world = WORLDS.find((w) => w.id === worldId);
  if (!world) return;
  const unlocked = isWorldUnlocked(world.id);
  if (!unlocked) return openLocked(world);

  const progress = getWorldProgress(world.id);
  const bossChallenge = CHALLENGE_MAP[world.boss?.challenge];
  const doneBoss = Boolean(state.worlds[world.id]?.bossDefeated);
  const dungeon = dungeonForWorld(world.id);
  const dungeonRecord = getDungeonRecord(world.id);
  const quieted = monsterDefeats(world.id);
  openModal({
    title: `World ${world.number} · ${world.name}`,
    subtitle: world.subtitle,
    size: 'wide',
    content: `
      <div style="display:grid;gap:1rem">
        <div style="position:relative;border-radius:.8rem;overflow:hidden;border:2px solid var(--line-strong);aspect-ratio:16/8">
          <img src="${world.art}" alt="Pixel art of ${escapeHTML(world.name)}" style="width:100%;height:100%;object-fit:cover;image-rendering:pixelated">
        </div>
        <p style="color:var(--ink-soft);font-size:.92rem">${escapeHTML(world.description)}</p>
        <div class="challenge-meta">${world.topics.map((t) => `<span class="tag tag--ink">${escapeHTML(t)}</span>`).join('')}</div>
        <div class="two-col" style="gap:1rem">
          <div class="panel panel--tight">
            <h3 style="font-size:1rem;margin-bottom:.5rem">${icon('book')} Lessons</h3>
            <div class="lesson-nav-list">
              ${world.lessons.map((lessonId, i) => {
                const record = state.lessons[lessonId];
                return `<a class="lesson-nav-item ${record?.completedAt ? 'is-done' : ''}" href="/lesson.html?lesson=${lessonId}">
                  <span class="lesson-nav-index">${record?.completedAt ? icon('check') : i + 1}</span>
                  <span>${escapeHTML(LESSON_TITLE(lessonId))}</span>
                </a>`;
              }).join('')}
            </div>
          </div>
          <div class="panel panel--tight">
            <h3 style="font-size:1rem;margin-bottom:.5rem">${icon('flag')} Mission &amp; boss</h3>
            ${world.missions.map((mission) => `
              <div class="quest-row ${state.missions[`${world.id}:${mission.id}`]?.status === 'done' ? 'quest-row--done' : ''}">
                <span class="dot">${state.missions[`${world.id}:${mission.id}`]?.status === 'done' ? icon('check') : '·'}</span>
                <span><strong>${escapeHTML(mission.title)}</strong><br><span class="muted" style="font-size:.78rem">${escapeHTML(mission.brief)}</span></span>
              </div>
            `).join('')}
            ${bossChallenge ? `
              <div class="quest-row ${doneBoss ? 'quest-row--done' : 'quest-row--active'}">
                <span class="dot">${doneBoss ? icon('check') : icon('sword')}</span>
                <span><strong>${escapeHTML(world.boss.name)}</strong><br><span class="muted" style="font-size:.78rem">${doneBoss ? 'Boss calmed.' : escapeHTML(world.boss.intro)}</span></span>
              </div>
            ` : ''}
          </div>
        </div>
        ${dungeon ? `
          <div class="panel panel--tight" style="display:grid;gap:.4rem">
            <h3 style="font-size:1rem;display:flex;align-items:center;gap:.35rem">${icon('flame')} ${escapeHTML(dungeon.name)}</h3>
            <p class="muted" style="font-size:.8rem;margin:0">${escapeHTML(dungeon.lore)}</p>
            <div class="challenge-meta" style="margin-top:.2rem">
              <span class="tag ${dungeonRecord.clearedAt ? 'tag--green' : 'tag--gold'}">${icon(dungeonRecord.clearedAt ? 'check' : 'flame')} ${dungeonRecord.clearedAt ? 'Vault cleared' : dungeonRecord.runeSolvedAt ? 'Rune solved' : dungeonRecord.visits ? 'Explored' : 'Unentered'}</span>
              <span class="tag tag--ink">${icon('sword')} ${quieted} monster${quieted === 1 ? '' : 's'} quieted</span>
              ${dungeonRecord.relic ? `<span class="tag tag--teal">${icon('chest')} ${escapeHTML(dungeonRecord.relic.name)}</span>` : ''}
            </div>
          </div>
        ` : ''}
        <div class="progress-label"><span>World progress</span><span>${progress.percent}%</span></div>
        <div class="progress progress--lg"><i class="progress__fill" style="width:${progress.percent}%"></i></div>
      </div>
    `,
    actions: [
      { label: 'Lesson list', variant: 'btn--outline', icon: 'book', href: `/lesson.html?world=${world.id}`, close: false },
      { label: 'Enter the world', variant: 'btn--primary', icon: 'gamepad', href: `/adventure.html?world=${world.id}`, close: false },
    ],
  });
}

const lessonTitles = {
  'w1-hello': 'Your First Spell: alert()',
  'w1-strings': 'Strings: Words That Travel',
  'w1-numbers': 'Numbers: Counting Things',
  'w1-naming': 'Naming Things Well',
  'w1-syntax': 'Syntax: The Rules of the Spell',
  'w2-arithmetic': 'Arithmetic in the Mountains',
  'w2-clever-numbers': 'Clever Numbers',
  'w3-conditions': 'Choosing a Path',
  'w3-logic': 'Combining Conditions',
  'w4-arrays': 'A Cargo Hold of Many Things',
  'w4-array-moves': 'Loading and Unloading Cargo',
  'w5-loops': 'The Repetition Desert',
  'w5-loop-control': 'Breaking the Cycle',
  'w6-functions': 'Bottling a Spell',
  'w6-scope': 'Where Variables Live',
  'w7-events': 'When the Page Reacts',
  'w7-forms': 'Reading What People Type',
  'w8-dom': 'Shaping the Castle',
  'w8-create': 'Building New Rooms',
  'w9-objects': 'Character Sheets',
  'w9-browser': 'The Browser’s Own Objects',
  'w10-validate': 'Guarding the Gate',
  'w10-errors': 'Catching What Goes Wrong',
};
function LESSON_TITLE(id) {
  return lessonTitles[id] || id;
}

function openLocked(world) {
  const requirement = getUnlockRequirement(world.id);
  openModal({
    title: `${world.name} is still locked`,
    subtitle: `World ${world.number} · ${world.subtitle}`,
    content: `
      <div style="display:grid;gap:.9rem">
        <div style="position:relative;border-radius:.8rem;overflow:hidden;border:2px solid var(--line);aspect-ratio:16/8">
          <img src="${world.art}" alt="" style="width:100%;height:100%;object-fit:cover;filter:grayscale(.8) brightness(.6);image-rendering:pixelated">
          <div style="position:absolute;inset:0;display:grid;place-items:center;background:rgba(20,14,28,.4);color:#fff6e0">${icon('lock')}</div>
        </div>
        <p style="color:var(--ink-soft)">${escapeHTML(world.description)}</p>
        <div class="challenge-expected"><strong>To open this world</strong>${escapeHTML(requirement?.condition || 'Finish the previous world.')}</div>
        <p class="muted" style="font-size:.84rem">${icon('lightbulb')} You can still preview its lessons and challenges — finishing them will count when the gate opens.</p>
      </div>
    `,
    actions: [
      { label: 'View lessons', variant: 'btn--outline', icon: 'book', href: `/lesson.html?world=${world.id}`, close: false },
      { label: requirement?.world ? `Go to ${requirement.world.name}` : 'World map', variant: 'btn--primary', icon: 'compass', href: requirement?.world ? `/adventure.html?world=${requirement.world.id}` : '/worlds.html', close: false },
    ],
  });
}

document.addEventListener('click', (event) => {
  const open = event.target.closest('[data-world-open]');
  if (open) return openWorld(open.dataset.worldOpen);
  const locked = event.target.closest('[data-world-locked]');
  if (locked) {
    const world = WORLDS.find((w) => w.id === locked.dataset.worldLocked);
    if (world) openLocked(world);
  }
});

/* Deep link: /worlds.html#starter-village scrolls relevant card into view. */
if (window.location.hash) {
  const target = document.getElementById(window.location.hash.slice(1));
  if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 350);
}
