import { initApp, icon } from '../core/app.js';
import {
  WORLDS,
  getState,
  subscribe,
  visitWorld,
  setPosition,
  collectShard,
  isWorldUnlocked,
  getUnlockRequirement,
  getCurrentWorldId,
  getWorldProgress,
  isMissionDone,
  isLessonDone,
  startMission,
  completeMission,
  defeatBoss,
  isMonsterDefeated,
  defeatMonster as recordMonsterDefeat,
  getDungeonRecord,
  visitDungeon,
  solveDungeonRune,
  claimDungeonChest,
  levelFromXP,
  updateSettings,
} from '../core/state.js';
import { CHALLENGE_MAP } from '../../data/challenges.js';
import {
  MONSTER_TYPES,
  DUNGEON_ROOM,
  dungeonForWorld,
  roamersForWorld,
} from '../../data/dungeons.js';
import { lessonsForWorld } from '../../data/lessons.js';
import { NPC_NAMES } from '../core/config.js';
import { openChallengeModal } from '../components/challenge-player.js';
import { openModal, toast, confetti, spriteHTML } from '../core/ui.js';
import { playSound, unlockAudio, setSoundEnabled } from '../core/audio.js';
import { clamp, escapeHTML, loadImage, prefersReducedMotion } from '../core/utils.js';

initApp({ page: 'adventure' });

/* ---------------------------------------------------------------- constants */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const SHARD_TOTAL = 3;
const MOVE_SPEED = 180;
const SPRITE_W = 48;
const SPRITE_H = 60;
const MAX_HEARTS = 5;
const ATTACK_COOLDOWN = 0.36;
const ATTACK_ACTIVE = 0.18;
const ATTACK_RANGE = 58;
const HURT_INVULN = 1.15;
const DUNGEON_ENTRANCE = '/assets/objects/dungeon-entrance.png';

const NPC_ROLES = {
  professor: 'Keeper of first lines',
  guide: 'Pathfinder and tally keeper',
  merchant: 'Trader of arrays and cargo',
  guardian: 'Keeper of the logic gate',
  wizard: 'Master of reusable magic',
  engineer: 'Builder of interactive things',
  villager: 'Voice of the final realm',
  boss: 'World boss',
};

const NPC_SHORT = {
  professor: 'Professor Byte',
  guide: 'Rowan',
  merchant: 'Mira',
  guardian: 'Guardian',
  wizard: 'Wizard',
  engineer: 'Bolt',
  villager: 'Ellie',
};

const WORLD_INTRO = {
  'starter-village': 'Welcome to Starter Village, {name}. I am Professor Byte, keeper of first lines. Every spell in this realm begins with one honest line of code.',
  'number-mountains': 'You made it over the pass, {name}. These mountains count everything — footsteps, supplies, even the seconds between heartbeats.',
  'logic-forest': 'Hush, {name}. The forest is deciding which path is true. Logic is the only lantern that works in this fog.',
  'array-ocean': 'The tide brought you in, {name}. Cargo, currents, whole lists of things — the sea demands they stay in order.',
  'looping-desert': 'Five lanterns. One night. The desert dislikes repeated work, so we write loops instead of copying lines.',
  'function-kingdom': 'A spell written once should serve a thousand heroes. Welcome to Function Kingdom, {name}.',
  'event-city': 'Event City never sleeps, {name}. Every bell, button and clocktower is waiting for the right listener.',
  'dom-castle': 'The castle lost its DOM overnight. Titles, styles, whole banners — gone. We must put the page back together.',
  'object-academy': 'Here, ideas become objects. Name their properties, teach them methods, and they can describe anything.',
  'final-realm': 'This is the last gate, {name}. Beyond it, the realm is yours to build — carefully, and with good error handling.',
};

const BIOMES = {
  village: { fallbackSky: '#8fd3ff', fallbackGround: '#4f9e58', mote: '#ffe08a' },
  mountain: { fallbackSky: '#9fc9e8', fallbackGround: '#5b7a68', mote: '#ffffff' },
  forest: { fallbackSky: '#1d2b4a', fallbackGround: '#235c4a', mote: '#b7ff9d' },
  ocean: { fallbackSky: '#8fd7ef', fallbackGround: '#c9a878', mote: '#bff4ff' },
  desert: { fallbackSky: '#ffd9a0', fallbackGround: '#c9914f', mote: '#ffe0a8' },
  kingdom: { fallbackSky: '#f3c98b', fallbackGround: '#5f9e5a', mote: '#ffd36b' },
  city: { fallbackSky: '#6f8fc9', fallbackGround: '#4a5a68', mote: '#8fd3ff' },
  castle: { fallbackSky: '#b7a8d9', fallbackGround: '#5a7a56', mote: '#ffc857' },
  academy: { fallbackSky: '#3b3566', fallbackGround: '#3f5a7a', mote: '#d7a8ff' },
  realm: { fallbackSky: '#5f6fc9', fallbackGround: '#4f8f83', mote: '#a8e8ff' },
};

/* Authored play-space per world. y is the hero's feet; solids are collision
   rectangles that line up with the painted foreground. */
const LAYOUTS = {
  'starter-village': {
    top: 485,
    start: { x: 600, y: 610 },
    npcs: {
      professor: { x: 560, y: 550 },
      merchant: { x: 820, y: 605 },
      guide: { x: 335, y: 592 },
    },
    shards: [[205, 625], [1010, 638], [710, 662]],
    boss: { x: 1138, y: 570 },
    solids: [
      { x: 175, y: 505, w: 125, h: 80 },
      { x: 398, y: 548, w: 162, h: 38 },
      { x: 680, y: 495, w: 280, h: 95 },
    ],
    props: [
      { key: 'lantern', x: 465, y: 642, scale: 0.8 },
      { key: 'flowers', x: 905, y: 660, scale: 0.75 },
      { key: 'fence', x: 55, y: 612, scale: 0.68 },
    ],
  },
  'number-mountains': {
    top: 505,
    start: { x: 590, y: 630 },
    npcs: { guide: { x: 585, y: 565 } },
    shards: [[220, 635], [995, 645], [780, 670]],
    boss: { x: 1130, y: 570 },
    solids: [
      { x: 690, y: 500, w: 160, h: 105 },
      { x: 945, y: 495, w: 105, h: 140 },
      { x: 350, y: 600, w: 90, h: 40 },
    ],
    props: [
      { key: 'pine-0', x: 50, y: 622, scale: 0.65 },
      { key: 'rock-snow', x: 1080, y: 658, scale: 0.9 },
    ],
  },
  'logic-forest': {
    top: 510,
    start: { x: 640, y: 640 },
    npcs: { guardian: { x: 640, y: 560 } },
    shards: [[300, 650], [990, 655], [520, 680]],
    boss: { x: 1120, y: 575 },
    solids: [
      { x: 440, y: 500, w: 150, h: 90 },
      { x: 690, y: 505, w: 140, h: 90 },
      { x: 60, y: 565, w: 65, h: 110 },
      { x: 890, y: 550, w: 70, h: 130 },
      { x: 985, y: 612, w: 110, h: 65 },
    ],
    props: [
      { key: 'bush-forest', x: 250, y: 662, scale: 0.8 },
      { key: 'flowers-teal', x: 760, y: 672, scale: 0.8 },
    ],
  },
  'array-ocean': {
    top: 558,
    start: { x: 310, y: 650 },
    npcs: { merchant: { x: 300, y: 605 } },
    shards: [[170, 655], [660, 655], [1040, 660]],
    boss: { x: 1120, y: 615 },
    solids: [
      { x: 145, y: 565, w: 85, h: 85 },
      { x: 342, y: 588, w: 100, h: 65 },
      { x: 510, y: 500, w: 65, h: 65 },
      { x: 850, y: 500, w: 65, h: 65 },
    ],
    props: [
      { key: 'palm', x: 65, y: 625, scale: 0.65 },
      { key: 'crate', x: 600, y: 662, scale: 0.8 },
      { key: 'palm-teal', x: 1180, y: 652, scale: 0.6 },
    ],
  },
  'looping-desert': {
    top: 510,
    start: { x: 620, y: 645 },
    npcs: { engineer: { x: 615, y: 565 } },
    shards: [[210, 645], [980, 650], [760, 675]],
    boss: { x: 1130, y: 585 },
    solids: [
      { x: 330, y: 510, w: 185, h: 140 },
      { x: 650, y: 510, w: 150, h: 110 },
      { x: 545, y: 600, w: 85, h: 65 },
    ],
    props: [
      { key: 'cactus', x: 1040, y: 602, scale: 0.65 },
      { key: 'rock-sand', x: 160, y: 658, scale: 0.9 },
    ],
  },
  'function-kingdom': {
    top: 510,
    start: { x: 610, y: 645 },
    npcs: { wizard: { x: 600, y: 565 } },
    shards: [[220, 645], [980, 650], [760, 675]],
    boss: { x: 1125, y: 580 },
    solids: [],
    props: [
      { key: 'banner', x: 300, y: 628, scale: 0.7 },
      { key: 'flowers-warm', x: 900, y: 662, scale: 0.8 },
    ],
  },
  'event-city': {
    top: 510,
    start: { x: 610, y: 645 },
    npcs: { engineer: { x: 600, y: 565 } },
    shards: [[220, 645], [980, 650], [760, 675]],
    boss: { x: 1125, y: 580 },
    solids: [],
    props: [
      { key: 'terminal', x: 250, y: 642, scale: 0.65 },
      { key: 'lantern', x: 1000, y: 622, scale: 0.8 },
    ],
  },
  'dom-castle': {
    top: 510,
    start: { x: 610, y: 645 },
    npcs: { engineer: { x: 600, y: 565 } },
    shards: [[220, 645], [980, 650], [760, 675]],
    boss: { x: 1125, y: 580 },
    solids: [],
    props: [
      { key: 'banner', x: 300, y: 628, scale: 0.7 },
      { key: 'statue', x: 1000, y: 617, scale: 0.6 },
    ],
  },
  'object-academy': {
    top: 500,
    start: { x: 600, y: 630 },
    npcs: { professor: { x: 570, y: 575 } },
    shards: [[360, 622], [760, 642], [1080, 642]],
    boss: { x: 1120, y: 590 },
    solids: [],
    props: [
      { key: 'crystal-purple', x: 430, y: 602, scale: 0.6 },
      { key: 'statue', x: 1010, y: 612, scale: 0.6 },
    ],
  },
  'final-realm': {
    top: 500,
    start: { x: 620, y: 640 },
    npcs: { villager: { x: 600, y: 570 } },
    shards: [[220, 640], [980, 640], [780, 670]],
    boss: { x: 1120, y: 580 },
    solids: [],
    props: [
      { key: 'crystal-gold', x: 300, y: 622, scale: 0.6 },
      { key: 'portal-teal', x: 1020, y: 622, scale: 0.55 },
    ],
  },
};

/* ---------------------------------------------------------------- elements */
const stage = $('[data-stage]');
const canvas = $('#game-canvas');
const loadingScreen = $('[data-loading]');
const errorScreen = $('[data-error]');
const tracker = $('[data-tracker]');
const trackerBody = $('[data-tracker-body]');
const promptEl = $('[data-prompt]');
const promptLabel = $('[data-prompt-label]');
const liveRegion = $('[data-live]');
const dialogueEl = $('[data-dialogue]');
const dialogueBox = $('[data-dialogue-box]');
const dialoguePortrait = $('[data-dialogue-portrait]');
const dialogueName = $('[data-dialogue-name]');
const dialogueRole = $('[data-dialogue-role]');
const dialogueText = $('[data-dialogue-text]');
const dialogueChoices = $('[data-dialogue-choices]');
const dialogueHint = $('[data-dialogue-hint]');
const dialogueNext = $('[data-dialogue-next]');
const dialogueNextLabel = $('[data-dialogue-next-label]');
const soundButton = $('[data-toggle-sound]');
const flashEl = $('[data-flash]');

/* ---------------------------------------------------------------- renderer */
let ctx = null;
try {
  ctx = canvas.getContext('2d');
} catch (err) {
  console.warn('[adventure] canvas', err);
}

const view = { w: 0, h: 0, dpr: 1, scale: 1 };
const camera = { x: 0, y: 0 };
const renderCam = { x: 0, y: 0 };
const keyboardKeys = new Set();
const padKeys = new Set();

let currentWorld = null;
let layout = null;
let hero = null;
let worldImage = null;
let dungeonImage = null;
let monsters = [];
let scene = { mode: 'overworld', dungeon: null, gateOpen: false, chestOpened: false, returnPosition: null };
let particles = [];
let time = 0;
let lastFrame = performance.now();
let walkPhase = 0;
let stepTimer = 0;
let moving = false;
let nearest = null;
let promptKey = '';
let shake = 0;
let shakeTime = 0;
let loadToken = 0;
let requestedLockedWorld = null;
let lastSaved = { x: 0, y: 0 };
let trackerCollapsed = false;

const imagePromises = new Map();
const images = new Map();

function loadAsset(src) {
  if (!src) return Promise.resolve(null);
  if (images.has(src)) return Promise.resolve(images.get(src));
  if (imagePromises.has(src)) return imagePromises.get(src);
  const promise = loadImage(src)
    .then((img) => { images.set(src, img); return img; })
    .catch(() => { images.set(src, null); return null; })
    .finally(() => imagePromises.delete(src));
  imagePromises.set(src, promise);
  return promise;
}

function imageFor(src) {
  return images.get(src) || null;
}

/* ---------------------------------------------------------------- helpers */
function animationsOn() {
  return getState().settings.animations !== false && !prefersReducedMotion();
}

function playerName() {
  const name = getState().profile?.name?.trim();
  return name && name !== 'Adventurer' ? name : 'adventurer';
}

function fillIcons(root = document) {
  $$('[data-icon-slot]', root).forEach((node) => {
    node.innerHTML = icon(node.dataset.iconSlot);
  });
}

function clearInputs() {
  keyboardKeys.clear();
  padKeys.clear();
  $$('.dpad-btn.is-active').forEach((node) => node.classList.remove('is-active'));
}

function anyModalOpen() {
  return Boolean(document.querySelector('.modal-layer'));
}

function movementBlocked() {
  return dialogue.open || anyModalOpen();
}

function showModal(options) {
  clearInputs();
  return openModal(options);
}

function announce(message) {
  if (!liveRegion) return;
  liveRegion.textContent = '';
  requestAnimationFrame(() => { liveRegion.textContent = message; });
}

function bossDefeated(world = currentWorld) {
  return Boolean(getState().worlds?.[world.id]?.bossDefeated);
}

function allMissionsDone(world = currentWorld) {
  return (world.missions || []).every((mission) => isMissionDone(world.id, mission.id));
}

function shardsFor(world = currentWorld) {
  return getState().worlds?.[world.id]?.collectibles || [];
}

function missionState(world, mission) {
  const record = getState().missions?.[`${world.id}:${mission.id}`];
  if (record?.status === 'done') return 'done';
  if (record?.status === 'active') return 'active';
  return 'open';
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

/* ---------------------------------------------------------------- world setup */
function buildLayout(world) {
  const authored = LAYOUTS[world.id] || {};
  const top = authored.top ?? 500;
  const bounds = { left: 50, right: 1230, top, bottom: 688 };

  const givers = [...new Set((world.missions || []).map((mission) => mission.giver))];
  const fallbacks = [
    { x: 560, y: 565 },
    { x: 800, y: 605 },
    { x: 390, y: 605 },
  ];

  const npcs = givers.map((id, index) => {
    let position = authored.npcs?.[id];
    if (!position && id === world.npc?.id) {
      position = {
        x: clamp(world.npc.x, 160, 1120),
        y: clamp(world.npc.y + 120, top + 45, bounds.bottom - 16),
      };
    }
    if (!position) position = fallbacks[index % fallbacks.length];
    return {
      id,
      name: NPC_NAMES[id] || world.npc?.name || id,
      shortName: NPC_SHORT[id] || NPC_NAMES[id] || id,
      role: NPC_ROLES[id] || world.npc?.role || 'Wanderer',
      sprite: `/assets/characters/npc-${id}.png`,
      x: position.x,
      y: position.y,
      missions: (world.missions || []).filter((mission) => mission.giver === id),
    };
  });

  const shardPoints = authored.shards || [[220, 640], [980, 645], [760, 670]];
  const boss = authored.boss || { x: 1130, y: 580 };
  const props = (authored.props || []).map((prop) => ({
    ...prop,
    src: `/assets/objects/${prop.key}.png`,
  }));
  const dungeon = dungeonForWorld(world.id);
  const entrance = dungeon ? (authored.entrance || dungeon.entrance) : null;

  return {
    bounds,
    start: authored.start || { x: 610, y: 640 },
    npcs,
    shards: shardPoints.slice(0, SHARD_TOTAL).map(([x, y], index) => ({
      id: `${world.id}-shard-${index + 1}`,
      x,
      y,
      phase: index * 2.4,
    })),
    boss,
    solids: (authored.solids || []).map((rect) => ({ ...rect })),
    props,
    portal: '/assets/objects/portal.png',
    dungeonEntrance: entrance ? { x: entrance.x, y: entrance.y, dungeon } : null,
    roamers: roamersForWorld(world.id),
  };
}

function makeParticles() {
  particles = [];
  if (!currentWorld) return;
  const biome = BIOMES[currentWorld.biome] || BIOMES.village;
  const inDungeon = scene.mode === 'dungeon';
  const count = animationsOn() ? (inDungeon ? 20 : 26) : 12;
  for (let i = 0; i < count; i++) {
    particles.push({
      x: 70 + Math.random() * 1140,
      y: inDungeon ? 160 + Math.random() * 500 : 440 + Math.random() * 240,
      vx: (Math.random() - 0.5) * (inDungeon ? 3 : 7),
      vy: inDungeon ? -2 - Math.random() * 5 : -4 - Math.random() * 10,
      size: 0.8 + Math.random() * 1.8,
      alpha: 0.16 + Math.random() * 0.34,
      phase: Math.random() * Math.PI * 2,
      color: inDungeon ? (i % 5 === 0 ? '#ffd36b' : '#8fd3ff') : (i % 4 === 0 ? '#ffffff' : biome.mote),
    });
  }
}

function showLoading(show) {
  stage.classList.toggle('is-loading', show);
  loadingScreen.hidden = !show;
  if (show) errorScreen.hidden = true;
}

function savedSpawnFor(world, candidate) {
  if (candidate && candidate.worldId === world.id && Number.isFinite(candidate.x) && Number.isFinite(candidate.y)) {
    if (pointIsWalkable(candidate.x, candidate.y)) {
      return { x: candidate.x, y: candidate.y, facing: candidate.facing || 'down' };
    }
  }
  return null;
}

function pointIsWalkable(x, y) {
  if (!layout) return false;
  const b = layout.bounds;
  if (x < b.left + 14 || x > b.right - 14 || y < b.top + 8 || y > b.bottom) return false;
  const foot = { x: x - 12, y: y - 10, w: 24, h: 10 };
  const blockers = [...layout.solids];
  for (const npc of layout.npcs) blockers.push({ x: npc.x - 13, y: npc.y - 8, w: 26, h: 10 });
  if (layout.boss) blockers.push({ x: layout.boss.x - 26, y: layout.boss.y - 14, w: 52, h: 18 });
  return !blockers.some((rect) => rectOverlap(foot, rect));
}

async function loadWorld(worldId, { initial = false } = {}) {
  const world = WORLDS.find((item) => item.id === worldId);
  if (!world) return;
  if (!isWorldUnlocked(world.id)) {
    toast({ type: 'info', title: 'That realm is still sealed', text: 'Defeat the previous world boss to unlock the road.', iconName: 'lock' });
    return;
  }

  const token = ++loadToken;
  const previousWorld = currentWorld;
  if (previousWorld && hero && previousWorld.id !== world.id && scene.mode === 'overworld') {
    setPosition(previousWorld.id, { x: Math.round(hero.x), y: Math.round(hero.y), facing: hero.facing });
  }

  showLoading(true);
  const probeLayout = buildLayout(world);
  const monsterTypes = [...new Set(probeLayout.roamers.map((monster) => monster.type))];
  const assetList = [
    world.art,
    '/assets/characters/hero-sheet.png',
    probeLayout.portal,
    DUNGEON_ENTRANCE,
    ...monsterTypes.map((type) => `/assets/characters/monster-${type}.png`),
    ...probeLayout.npcs.map((npc) => npc.sprite),
    ...probeLayout.props.map((prop) => prop.src),
  ];
  await Promise.allSettled([...new Set(assetList)].map(loadAsset));
  if (token !== loadToken) return;

  scene = { mode: 'overworld', dungeon: null, gateOpen: false, chestOpened: false, returnPosition: null };
  dungeonImage = null;
  currentWorld = world;
  layout = probeLayout;
  worldImage = imageFor(world.art);
  spawnMonsters(layout.roamers, 'overworld');

  const saved = initial ? savedSpawnFor(world, getState().position) : null;
  const spawn = saved || {
    x: layout.start.x,
    y: layout.start.y,
    facing: 'down',
  };

  hero = {
    x: spawn.x,
    y: spawn.y,
    facing: spawn.facing || 'down',
    frame: 0,
    hp: MAX_HEARTS,
    maxHp: MAX_HEARTS,
    invuln: 0,
    attackTime: 0,
    attackCooldown: 0,
    hurtFlash: 0,
  };
  makeRoomAroundHero();
  lastSaved = { x: hero.x, y: hero.y };
  walkPhase = 0;
  shake = 0;
  shakeTime = 0;
  nearest = null;
  promptKey = '';
  promptEl.hidden = true;

  visitWorld(world.id);
  setPosition(world.id, { x: Math.round(hero.x), y: Math.round(hero.y), facing: hero.facing });
  document.title = `${world.name} — JavaScript Adventure`;
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('world', world.id);
    window.history.replaceState({}, '', url);
  } catch (err) {
    /* URL updates are a nicety, not a requirement. */
  }

  resize();
  updateCamera(0, true);
  makeParticles();
  renderHUD();
  showLoading(false);
  announce(`Entered ${world.name}. ${world.subtitle || ''}`);
}

/* ---------------------------------------------------------------- HUD */
function renderHearts() {
  const el = $('[data-hud-hearts]');
  if (!el || !hero) return;
  el.innerHTML = Array.from({ length: MAX_HEARTS }, (_, index) => `
    <span class="game-heart ${index < hero.hp ? 'is-full' : 'is-empty'}" aria-hidden="true">${icon('heart')}</span>
  `).join('');
  el.setAttribute('aria-label', `Health: ${hero.hp} of ${MAX_HEARTS} hearts`);
  el.classList.toggle('is-low', hero.hp <= 1);
}

function renderHUD() {
  if (!currentWorld) return;
  const state = getState();
  const level = levelFromXP(state.xp || 0);
  const setText = (selector, value) => {
    const node = $(selector);
    if (node) node.textContent = value;
  };

  setText('[data-hud-xp]', String(state.xp || 0));
  setText('[data-hud-coins]', String(state.coins || 0));

  const soundOn = state.settings.sound;
  soundButton.setAttribute('aria-pressed', String(Boolean(soundOn)));
  soundButton.innerHTML = icon(soundOn ? 'volume' : 'volume-x');
  soundButton.setAttribute('aria-label', soundOn ? 'Turn sound effects off' : 'Turn sound effects on');
  renderHearts();

  if (scene.mode === 'dungeon' && scene.dungeon) {
    const dungeon = scene.dungeon;
    const record = getDungeonRecord(currentWorld.id);
    const remaining = dungeonMonstersRemaining();
    const runeSolved = Boolean(scene.gateOpen);
    const cleared = Boolean(record.chestOpenedAt);

    setText('[data-hud-world]', `Dungeon · ${dungeon.name}`);
    setText('[data-hud-chapter]', `Delve · Level ${level.level} ${level.title}`);
    setText('[data-hud-shards]', `${remaining} foe${remaining === 1 ? '' : 's'}`);
    setText('[data-tracker-progress]', cleared ? 'Cleared' : runeSolved ? 'Vault' : `${remaining} foes`);

    trackerBody.innerHTML = `
      <div class="quest-row ${remaining === 0 ? 'quest-row--done' : 'quest-row--active'}">
        <span class="dot">${remaining === 0 ? icon('check') : ''}</span>
        <span>Quiet the chamber<br><span style="font-size:.66rem;opacity:.8">${remaining === 0 ? 'Every creature is still' : `${remaining} still stirring`}</span></span>
      </div>
      <div class="quest-row ${runeSolved ? 'quest-row--done' : remaining === 0 ? 'quest-row--active' : 'quest-row--locked'}">
        <span class="dot">${runeSolved ? icon('check') : ''}</span>
        <span>Answer the rune gate<br><span style="font-size:.66rem;opacity:.8">${runeSolved ? 'Open' : remaining === 0 ? 'Ready for your code' : 'The dungeon must be quiet'}</span></span>
      </div>
      <div class="quest-row ${cleared ? 'quest-row--done' : runeSolved ? 'quest-row--active' : 'quest-row--locked'}">
        <span class="dot">${cleared ? icon('check') : ''}</span>
        <span>Open the vault<br><span style="font-size:.66rem;opacity:.8">${cleared ? 'Relic claimed' : runeSolved ? 'The chest is waiting' : 'Sealed behind the rune'}</span></span>
      </div>
      <div class="game-shard-row">
        ${icon('flame')}
        <span>Delve progress</span>
        <strong style="margin-left:auto;color:#ffe4a1">${cleared ? '100%' : runeSolved ? '66%' : remaining === 0 ? '33%' : '0%'}</strong>
      </div>
      <div style="display:flex;gap:.35rem;margin-top:.45rem">
        <button type="button" class="tracker-open" data-dungeon-leave style="margin-top:0">${icon('compass')} Leave dungeon</button>
      </div>
    `;
    tracker.setAttribute('aria-label', `Dungeon log for ${dungeon.name}. ${remaining} creatures remain. ${runeSolved ? 'Rune solved.' : 'Rune sealed.'}`);
    renderTrackerState();
    return;
  }

  const progress = getWorldProgress(currentWorld.id);
  const collected = shardsFor().length;
  const missionsDone = (currentWorld.missions || []).filter((mission) => isMissionDone(currentWorld.id, mission.id)).length;
  const total = (currentWorld.missions || []).length;
  const bossDone = bossDefeated();
  const dungeon = dungeonForWorld(currentWorld.id);
  const dungeonRecord = getDungeonRecord(currentWorld.id);
  const roamers = layout?.roamers || [];
  const monstersTotal = roamers.length;
  const roamerIds = new Set(roamers.map((_, index) => `${currentWorld.id}-m${index + 1}`));
  const monstersQuieted = Object.entries(state.worlds?.[currentWorld.id]?.monsters || {})
    .filter(([id, record]) => roamerIds.has(id) && record.defeatedAt)
    .length;

  setText('[data-hud-world]', currentWorld.name);
  setText('[data-hud-chapter]', `Chapter ${currentWorld.number} of ${WORLDS.length} · Level ${level.level} ${level.title}`);
  setText('[data-hud-shards]', `${collected}/${SHARD_TOTAL}`);
  setText('[data-tracker-progress]', bossDone ? 'Cleared' : `${missionsDone}/${total}`);

  const rows = (currentWorld.missions || []).map((mission) => {
    const status = missionState(currentWorld, mission);
    return `
      <button type="button" class="quest-row quest-row--button ${status === 'done' ? 'quest-row--done' : status === 'active' ? 'quest-row--active' : ''}" data-mission-id="${escapeHTML(mission.id)}" title="Open this mission">
        <span class="dot">${status === 'done' ? icon('check') : ''}</span>
        <span>${escapeHTML(mission.title)}${status === 'active' ? '<br><span style="font-size:.66rem;opacity:.8">In progress</span>' : ''}</span>
      </button>
    `;
  }).join('');

  const bossRow = `
    <button type="button" class="quest-row quest-row--button ${bossDone ? 'quest-row--done' : allMissionsDone() ? 'quest-row--active' : 'quest-row--locked'}" data-boss-gate>
      <span class="dot">${bossDone ? icon('check') : ''}</span>
      <span>Boss · ${escapeHTML(currentWorld.boss?.name || 'World boss')}<br><span style="font-size:.66rem;opacity:.8">${bossDone ? 'Defeated' : allMissionsDone() ? 'Gate open' : `${missionsDone}/${total} missions needed`}</span></span>
    </button>
  `;

  const dungeonRow = dungeon ? `
    <button type="button" class="quest-row quest-row--button ${dungeonRecord.clearedAt ? 'quest-row--done' : dungeonRecord.runeSolvedAt ? 'quest-row--active' : ''}" data-dungeon-row title="Open the dungeon">
      <span class="dot">${dungeonRecord.clearedAt ? icon('check') : icon('flame')}</span>
      <span>Dungeon · ${escapeHTML(dungeon.name)}<br><span style="font-size:.66rem;opacity:.8">${dungeonRecord.clearedAt ? 'Cleared · relic claimed' : dungeonRecord.runeSolvedAt ? 'Rune solved · vault waiting' : dungeonRecord.visits ? 'Explored · rune sealed' : 'Unentered'}</span></span>
    </button>
  ` : '';

  trackerBody.innerHTML = `
    ${rows}
    ${bossRow}
    ${dungeonRow}
    <div class="game-shard-row">
      ${icon('sparkle')}
      <span>Code shards found</span>
      <strong style="margin-left:auto;color:#bff4ff">${collected}/${SHARD_TOTAL}</strong>
    </div>
    <div class="game-shard-row" style="border-top:0;padding-top:0;margin-top:0">
      ${icon('sword')}
      <span>Monsters quieted</span>
      <strong style="margin-left:auto;color:#ffd0b8">${monstersQuieted}/${monstersTotal}</strong>
    </div>
    <div style="display:flex;gap:.35rem;margin-top:.45rem">
      <button type="button" class="tracker-open" data-open-missions style="margin-top:0">${icon('flag')} Missions</button>
      <button type="button" class="tracker-open" data-open-lessons style="margin-top:0">${icon('book')} Lessons</button>
    </div>
  `;

  tracker.setAttribute('aria-label', `Quest log. ${progress.percent}% of ${currentWorld.name} complete.`);
  renderTrackerState();
}

function renderTrackerState() {
  tracker.classList.toggle('is-collapsed', trackerCollapsed);
  const head = tracker.querySelector('[data-toggle-tracker]');
  head?.setAttribute('aria-expanded', String(!trackerCollapsed));
  const body = tracker.querySelector('[data-tracker-body]');
  if (body) body.hidden = trackerCollapsed;
}

/* ---------------------------------------------------------------- input */
const KEY_DIRECTIONS = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', W: 'up', a: 'left', A: 'left', s: 'down', S: 'down', d: 'right', D: 'right',
};

function isTypingTarget(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function directionPressed(direction) {
  return keyboardKeys.has(direction) || padKeys.has(direction);
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && dialogue.open) {
    event.preventDefault();
    closeDialogue();
    return;
  }
  if (isTypingTarget(event.target)) return;

  const controlFocused = Boolean(event.target.closest?.('button, a, [role="button"], [role="switch"]'));

  if (dialogue.open) {
    /* Let Space/Enter activate a focused dialogue button natively, but keep E
       working even when the player opened the dialogue from a quest row. */
    if (controlFocused && ['Enter', ' '].includes(event.key)) return;
    if (['e', 'E', 'Enter', ' '].includes(event.key)) {
      event.preventDefault();
      advanceDialogue();
    }
    return;
  }

  if (anyModalOpen()) return;

  const direction = KEY_DIRECTIONS[event.key];
  if (direction) {
    event.preventDefault();
    unlockAudio();
    keyboardKeys.add(direction);
    return;
  }

  if ([' ', 'Enter'].includes(event.key) && controlFocused) return;

  if (event.key === 'f' || event.key === 'F' || event.key === 'j' || event.key === 'J') {
    event.preventDefault();
    unlockAudio();
    attack();
    return;
  }

  if (event.key === 'e' || event.key === 'E' || event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    interact();
  }
});

document.addEventListener('keyup', (event) => {
  const direction = KEY_DIRECTIONS[event.key];
  if (direction) keyboardKeys.delete(direction);
});

window.addEventListener('blur', clearInputs);

/* dpad */
$$('.dpad-btn').forEach((button) => {
  const direction = button.dataset.dir;
  const press = (event) => {
    event.preventDefault();
    unlockAudio();
    padKeys.add(direction);
    button.classList.add('is-active');
    button.setPointerCapture?.(event.pointerId);
  };
  const release = () => {
    padKeys.delete(direction);
    button.classList.remove('is-active');
  };
  button.addEventListener('pointerdown', press);
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
});

window.addEventListener('pointerup', () => {
  padKeys.clear();
  $$('.dpad-btn.is-active').forEach((node) => node.classList.remove('is-active'));
}, { passive: true });

$('[data-action]')?.addEventListener('click', () => interact());
$('[data-attack]')?.addEventListener('click', () => {
  unlockAudio();
  attack();
});

/* toolbar */
$('[data-open-map]')?.addEventListener('click', openWorldMap);
$('[data-open-menu]')?.addEventListener('click', openMenu);
$('[data-open-help]')?.addEventListener('click', openHelp);
soundButton?.addEventListener('click', () => {
  const next = !getState().settings.sound;
  updateSettings({ sound: next });
  setSoundEnabled(next);
  if (next) {
    unlockAudio();
    playSound('success');
  }
  renderHUD();
  toast({
    type: 'info',
    title: next ? 'Sound on' : 'Sound off',
    text: next ? 'Tiny synthesised effects are back.' : 'The adventure is quiet now.',
    iconName: next ? 'volume' : 'volume-x',
    duration: 2200,
  });
});

/* tracker */
tracker.querySelector('[data-toggle-tracker]')?.addEventListener('click', () => {
  trackerCollapsed = !trackerCollapsed;
  renderTrackerState();
  playSound('click');
});

trackerBody.addEventListener('click', (event) => {
  const missionButton = event.target.closest('[data-mission-id]');
  if (missionButton) {
    const mission = currentWorld.missions.find((item) => item.id === missionButton.dataset.missionId);
    if (mission) openMissionBoard(mission.id);
    return;
  }
  if (event.target.closest('[data-boss-gate]')) {
    openBossDialogue();
    return;
  }
  if (event.target.closest('[data-open-missions]')) {
    openMissionBoard();
    return;
  }
  if (event.target.closest('[data-open-lessons]')) {
    openLessonPicker();
    return;
  }
  if (event.target.closest('[data-dungeon-row]')) {
    openDungeonPrompt(dungeonForWorld(currentWorld.id));
    return;
  }
  if (event.target.closest('[data-dungeon-leave]')) {
    openDungeonExit();
  }
});

/* dialogue */
dialogueBox.addEventListener('click', (event) => {
  if (event.target.closest('button')) return;
  advanceDialogue();
});
dialogueNext.addEventListener('click', (event) => {
  event.preventDefault();
  event.stopPropagation();
  advanceDialogue();
});

/* ---------------------------------------------------------------- dialogue system */
const dialogue = {
  open: false,
  config: null,
  lineIndex: 0,
  typing: false,
  fullText: '',
  timer: null,
};

function startDialogue(config) {
  closeDialogue(true);
  clearInputs();
  dialogue.open = true;
  dialogue.config = config;
  dialogue.lineIndex = 0;
  dialogueEl.hidden = false;
  dialogueEl.classList.add('is-open');
  dialogueName.textContent = config.speaker || 'Friend';
  dialogueRole.textContent = config.role || 'Adventurer';
  dialoguePortrait.innerHTML = spriteHTML(config.sprite || 'professor', { scale: 2 });
  dialogueChoices.innerHTML = '';
  announce(`${config.speaker || 'Someone'} says: ${(config.lines || []).join(' ')}`);
  showDialogueLine();
  requestAnimationFrame(() => {
    if (dialogue.open) dialogueBox.focus({ preventScroll: true });
  });
}

function showDialogueLine() {
  const config = dialogue.config;
  if (!config) return;
  const raw = config.lines?.[dialogue.lineIndex] ?? '';
  dialogue.fullText = typeof raw === 'string' ? raw : String(raw.text || '');
  dialogueText.textContent = '';
  dialogueChoices.innerHTML = '';
  dialogueNext.hidden = true;
  dialogueHint.textContent = 'Press E to continue';
  dialogueNextLabel.textContent = 'Continue';

  clearInterval(dialogue.timer);
  if (!animationsOn()) {
    dialogueText.textContent = dialogue.fullText;
    finishDialogueLine();
    return;
  }

  let index = 0;
  dialogue.typing = true;
  dialogue.timer = setInterval(() => {
    index = Math.min(dialogue.fullText.length, index + 2);
    dialogueText.textContent = dialogue.fullText.slice(0, index);
    if (index >= dialogue.fullText.length) {
      clearInterval(dialogue.timer);
      dialogue.timer = null;
      finishDialogueLine();
    }
  }, 16);
}

function finishDialogueLine() {
  dialogue.typing = false;
  dialogueText.textContent = dialogue.fullText;
  const isLast = dialogue.lineIndex >= (dialogue.config?.lines?.length || 1) - 1;
  if (isLast && dialogue.config?.choices?.length) {
    renderDialogueChoices(dialogue.config.choices);
    dialogueNext.hidden = true;
    dialogueHint.textContent = 'Choose a reply';
  } else {
    dialogueNext.hidden = false;
    dialogueNextLabel.textContent = isLast ? 'Close' : 'Continue';
    dialogueHint.textContent = isLast ? 'Press E to close' : 'Press E to continue';
  }
}

function renderDialogueChoices(choices) {
  dialogueChoices.innerHTML = '';
  choices.forEach((choice, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `btn btn--sm ${choice.variant || 'btn--outline'}`;
    button.innerHTML = `${icon(choice.icon || 'arrow-right')}<span>${escapeHTML(choice.label)}</span>`;
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const handler = choices[index]?.onSelect;
      closeDialogue();
      if (handler) setTimeout(handler, 80);
    });
    dialogueChoices.append(button);
  });
}

function advanceDialogue() {
  if (!dialogue.open) return;
  if (dialogue.typing) {
    clearInterval(dialogue.timer);
    dialogue.timer = null;
    finishDialogueLine();
    return;
  }
  const total = dialogue.config?.lines?.length || 0;
  if (dialogue.lineIndex < total - 1) {
    dialogue.lineIndex += 1;
    playSound('click');
    showDialogueLine();
    return;
  }
  if (dialogue.config?.choices?.length) {
    dialogueChoices.querySelector('button')?.focus();
    return;
  }
  closeDialogue();
}

function closeDialogue(silent = false) {
  if (!dialogue.open && silent) {
    dialogueEl.hidden = true;
    return;
  }
  clearInterval(dialogue.timer);
  dialogue.timer = null;
  dialogue.open = false;
  dialogue.typing = false;
  dialogue.config = null;
  dialogueEl.hidden = true;
  dialogueEl.classList.remove('is-open');
  dialogueChoices.innerHTML = '';
  if (!silent) {
    playSound('close');
    canvas.focus?.({ preventScroll: true });
  }
}

/* ---------------------------------------------------------------- talk + missions */
function talkTo(npc) {
  const world = currentWorld;
  const giverMissions = npc.missions || [];
  const done = giverMissions.filter((mission) => isMissionDone(world.id, mission.id)).length;
  const undone = giverMissions.filter((mission) => !isMissionDone(world.id, mission.id));
  const worldMissionsDone = (world.missions || []).filter((mission) => isMissionDone(world.id, mission.id)).length;
  const lessons = lessonsForWorld(world.id);
  const lessonsDone = lessons.filter((lesson) => isLessonDone(lesson.id)).length;

  let lines;
  if (npc.id === world.npc?.id) {
    const intro = (WORLD_INTRO[world.id] || 'Welcome, {name}. The road ahead is written in code.').replace('{name}', playerName());
    if (bossDefeated(world)) {
      lines = [intro, world.boss?.outro || 'The realm is at peace because of you.'];
    } else if (allMissionsDone(world)) {
      lines = [intro, `Every seal is broken. ${world.boss?.name || 'The boss'} waits at the eastern gate — the code duel is yours whenever you are ready.`];
    } else if (worldMissionsDone === 0) {
      lines = [intro, `There are ${world.missions.length} mission${world.missions.length === 1 ? '' : 's'} waiting. Each one is a small piece of JavaScript that this world needs.`];
    } else {
      lines = [intro, `${worldMissionsDone} of ${world.missions.length} missions complete. The rest of the realm is listening.`];
    }
  } else if (undone.length) {
    const mission = undone[0];
    const challenge = CHALLENGE_MAP[mission.challenge];
    lines = [mission.brief, challenge?.expected ? `A good result looks like this: ${challenge.expected}` : 'Write the code, check your work, and the realm will do the rest.'];
  } else {
    lines = [giverMissions[0]?.brief || `Good to see you, ${playerName()}.`, 'You have already helped me more than you know.'];
  }

  const choices = [];
  if (undone.length === 1) {
    choices.push({
      label: `Quest: ${undone[0].title}`,
      icon: 'flag',
      variant: 'btn--gold',
      onSelect: () => startMissionChallenge(undone[0]),
    });
  } else if (undone.length > 1) {
    choices.push({
      label: `${undone.length} quests open`,
      icon: 'flag',
      variant: 'btn--gold',
      onSelect: () => openMissionBoard(),
    });
  }
  choices.push({
    label: `Mission board (${worldMissionsDone}/${world.missions.length})`,
    icon: 'scroll',
    onSelect: () => openMissionBoard(),
  });
  choices.push({
    label: `Lessons (${lessonsDone}/${lessons.length})`,
    icon: 'book',
    onSelect: () => openLessonPicker(),
  });
  choices.push({
    label: bossDefeated(world) ? 'The quiet boss gate' : allMissionsDone(world) ? 'Enter the boss gate' : 'How do I open the gate?',
    icon: 'sword',
    onSelect: () => openBossDialogue(),
  });
  choices.push({
    label: `Farewell, ${npc.shortName.split(' ')[0]}`,
    icon: 'x',
    variant: 'btn--ghost',
    onSelect: () => {},
  });

  startDialogue({
    speaker: npc.name,
    role: npc.role,
    sprite: npc.id,
    lines,
    choices,
  });
  playSound('open');
}

/* ---------------------------------------------------------------- dungeon flows */
function openDungeonPrompt(dungeon) {
  if (!dungeon) return;
  const record = getDungeonRecord(currentWorld.id);
  const cleared = Boolean(record.clearedAt);
  const lines = [
    dungeon.lore,
    cleared
      ? 'You have already opened this vault. The relic is safe, and the rune no longer bars the way.'
      : `${dungeon.monsters.length} creatures guard the lower chamber. Quiet them, answer the rune gate, and the vault is yours.`,
  ];
  startDialogue({
    speaker: dungeon.name,
    role: cleared ? 'Cleared delve' : 'Dungeon delve',
    sprite: 'guardian',
    lines,
    choices: [
      {
        label: cleared ? 'Delve again' : 'Enter the dungeon',
        icon: 'flame',
        variant: 'btn--gold',
        onSelect: () => setTimeout(() => enterDungeon(dungeon), 90),
      },
      ...(record.runeSolvedAt && !record.chestOpenedAt
        ? [{ label: 'The rune is already solved', icon: 'sparkle', onSelect: () => setTimeout(() => enterDungeon(dungeon), 90) }]
        : []),
      { label: 'Not yet', icon: 'x', variant: 'btn--ghost', onSelect: () => {} },
    ],
  });
  playSound('open');
}

function openRuneGate() {
  if (scene.mode !== 'dungeon' || !scene.dungeon) return;
  const dungeon = scene.dungeon;
  if (scene.gateOpen) {
    startDialogue({
      speaker: dungeon.name,
      role: 'Open rune gate',
      sprite: 'guardian',
      lines: ['The rune glows steadily now. Whatever the vault holds is yours to claim.'],
      choices: [
        { label: 'Open the vault', icon: 'chest', variant: 'btn--gold', onSelect: () => openDungeonChest() },
        { label: 'Keep exploring', icon: 'compass', variant: 'btn--ghost', onSelect: () => {} },
      ],
    });
    return;
  }

  const remaining = dungeonMonstersRemaining();
  if (remaining > 0) {
    startDialogue({
      speaker: dungeon.name,
      role: 'Sealed rune gate',
      sprite: 'guardian',
      lines: [
        'The rune gate is warm, but it will not listen while the dungeon is restless.',
        `${remaining} creature${remaining === 1 ? '' : 's'} still guard the chamber. Quiet them all, then return.`,
      ],
      choices: [
        { label: 'Back to the fight', icon: 'sword', variant: 'btn--gold', onSelect: () => {} },
      ],
    });
    return;
  }

  clearInputs();
  closeDialogue(true);
  let modal = null;
  openChallengeModal({
    challenge: dungeon.rune,
    onComplete: () => {
      const result = solveDungeonRune(currentWorld.id, dungeon.id);
      scene.gateOpen = true;
      renderHUD();
      playSound('bell');
      pulseFlash();
      toast({
        type: 'reward',
        title: 'Rune solved!',
        text: result.firstTime ? 'The gate grinds open. The vault is just beyond.' : 'The gate remembers your code and opens again.',
        iconName: 'sparkle',
        duration: 4400,
      });
      announce('Dungeon rune solved. The vault is open.');
      setTimeout(() => modal?.close(), result.firstTime ? 1500 : 800);
    },
    onClose: () => {
      renderHUD();
    },
  }).then((instance) => { modal = instance; });
}

function openDungeonChest() {
  if (scene.mode !== 'dungeon' || !scene.dungeon) return;
  const dungeon = scene.dungeon;
  if (!scene.gateOpen) {
    toast({ type: 'info', title: 'The vault is sealed', text: 'Solve the rune gate first.', iconName: 'lock', duration: 2600 });
    return;
  }
  if (scene.chestOpened) {
    toast({ type: 'info', title: 'The vault is empty', text: 'You have already claimed this relic.', iconName: 'chest', duration: 2400 });
    return;
  }
  const result = claimDungeonChest(currentWorld.id, {
    dungeonId: dungeon.id,
    name: dungeon.name,
    xp: dungeon.reward?.xp || 70,
    coins: dungeon.reward?.coins || 35,
    relic: dungeon.relic,
  });
  scene.chestOpened = true;
  renderHUD();
  if (!result.firstTime) return;

  playSound('chest');
  confetti({ count: 70, colors: ['#ffc857', '#8fd3ff', '#e8614c', '#d7a8ff'] });
  pulseFlash();
  announce(`Vault opened. ${dungeon.relic?.name || 'Relic'} claimed.`);
  showModal({
    title: 'Vault opened!',
    subtitle: dungeon.name,
    size: 'wide',
    content: `
      <div class="victory-content">
        <span class="tag tag--gold">${icon('chest')} Dungeon cleared</span>
        ${spriteHTML('hero', { scale: 2 })}
        <h2>${escapeHTML(dungeon.relic?.name || 'Dungeon relic')}</h2>
        <p>${escapeHTML(dungeon.lore)}</p>
        <div class="victory-badges">
          <span class="tag tag--green">${icon('check')} Rune solved</span>
          <span class="tag tag--teal">${icon('zap')} +${dungeon.reward?.xp || 70} XP</span>
          <span class="tag tag--gold">${icon('coin')} +${dungeon.reward?.coins || 35} coins</span>
        </div>
      </div>
    `,
    actions: [
      { label: 'Leave the dungeon', variant: 'btn--primary', icon: 'compass', onClick: () => setTimeout(() => leaveDungeon(), 120) },
      { label: 'Keep exploring', variant: 'btn--outline', close: true },
    ],
  });
  toast({
    type: 'reward',
    title: `${dungeon.relic?.name || 'Relic'} claimed`,
    text: `+${dungeon.reward?.xp || 70} XP · +${dungeon.reward?.coins || 35} coins`,
    iconName: 'chest',
    duration: 4200,
  });
}

function openDungeonExit() {
  if (scene.mode !== 'dungeon') return;
  startDialogue({
    speaker: 'Dungeon stairs',
    role: 'Way out',
    sprite: 'guide',
    lines: ['The steps climb back toward daylight. Your progress in the dungeon is saved the moment you earn it.'],
    choices: [
      { label: 'Climb out', icon: 'compass', variant: 'btn--gold', onSelect: () => setTimeout(() => leaveDungeon(), 80) },
      { label: 'Stay a little longer', icon: 'sword', variant: 'btn--ghost', onSelect: () => {} },
    ],
  });
}

function openMissionBoard(focusId = null) {
  const world = currentWorld;
  const progress = getWorldProgress(world.id);
  const cards = (world.missions || []).map((mission) => {
    const status = missionState(world, mission);
    const challenge = CHALLENGE_MAP[mission.challenge];
    return `
      <article class="mission-card ${status === 'done' ? 'is-done' : ''}">
        <div class="mission-card__head">
          <span class="tag ${status === 'done' ? 'tag--green' : status === 'active' ? 'tag--gold' : 'tag--ink'}">
            ${icon(status === 'done' ? 'check' : status === 'active' ? 'clock' : 'flag')}
            ${status === 'done' ? 'Complete' : status === 'active' ? 'In progress' : 'Open'}
          </span>
          <span class="xp-reward">${icon('zap')} +${mission.xp ?? challenge?.xp ?? 50} XP</span>
        </div>
        <h3 class="mission-card__title">${escapeHTML(mission.title)}</h3>
        <p class="mission-card__brief">${escapeHTML(mission.brief)}</p>
        <div class="mission-card__foot">
          <span class="muted">Given by ${escapeHTML(NPC_NAMES[mission.giver] || mission.giver)}</span>
          <button type="button" class="btn ${status === 'done' ? 'btn--outline' : 'btn--primary'} btn--sm" data-start-mission="${escapeHTML(mission.id)}">
            ${icon(status === 'done' ? 'repeat' : 'play')} ${status === 'done' ? 'Practice again' : status === 'active' ? 'Continue' : 'Begin mission'}
          </button>
        </div>
      </article>
    `;
  }).join('');

  const bossChallenge = CHALLENGE_MAP[world.boss?.challenge];
  const bossCard = `
    <article class="mission-card is-boss ${bossDefeated() ? 'is-done' : ''}">
      <div class="mission-card__head">
        <span class="tag ${bossDefeated() ? 'tag--green' : allMissionsDone() ? 'tag--coral' : 'tag--ink'}">
          ${icon(bossDefeated() ? 'check' : allMissionsDone() ? 'sword' : 'lock')}
          ${bossDefeated() ? 'Defeated' : allMissionsDone() ? 'Gate open' : 'Sealed'}
        </span>
        <span class="xp-reward">${icon('zap')} +${bossChallenge?.xp ?? 40} XP</span>
      </div>
      <h3 class="mission-card__title">Boss · ${escapeHTML(world.boss?.name || 'World boss')}</h3>
      <p class="mission-card__brief">${escapeHTML(world.boss?.intro || 'A final challenge made of real code.')}</p>
      <div class="mission-card__foot">
        <span class="muted">${allMissionsDone() ? 'The gate is open.' : `${progress.missions}/${progress.missionTotal} missions complete.`}</span>
        <button type="button" class="btn ${allMissionsDone() ? 'btn--coral' : 'btn--outline'} btn--sm" data-boss-board>
          ${icon(allMissionsDone() ? 'sword' : 'lock')} ${allMissionsDone() ? 'Challenge the boss' : 'View the gate'}
        </button>
      </div>
    </article>
  `;

  const modal = showModal({
    title: `${world.name} mission board`,
    subtitle: `${progress.missions} of ${progress.missionTotal} story missions complete · ${progress.percent}% of this world explored.`,
    size: 'wide',
    content: `<div class="mission-board">${cards}${bossCard}</div>`,
  });

  modal.body.querySelectorAll('[data-start-mission]').forEach((button) => {
    button.addEventListener('click', () => {
      const mission = world.missions.find((item) => item.id === button.dataset.startMission);
      modal.close();
      if (mission) setTimeout(() => startMissionChallenge(mission), 140);
    });
  });
  modal.body.querySelector('[data-boss-board]')?.addEventListener('click', () => {
    modal.close();
    setTimeout(openBossDialogue, 140);
  });

  if (focusId) {
    const button = modal.body.querySelector(`[data-start-mission="${CSS.escape(focusId)}"]`);
    setTimeout(() => button?.focus(), 120);
  }
}

function openLessonPicker() {
  const world = currentWorld;
  const lessons = lessonsForWorld(world.id);
  const done = lessons.filter((lesson) => isLessonDone(lesson.id)).length;
  const rows = lessons.map((lesson, index) => `
    <a class="lesson-pick ${isLessonDone(lesson.id) ? 'is-done' : ''}" href="/lesson.html?lesson=${encodeURIComponent(lesson.id)}">
      <span class="lesson-pick__num">${isLessonDone(lesson.id) ? icon('check') : pad2(index + 1)}</span>
      <span style="min-width:0;flex:1">
        <strong>${escapeHTML(lesson.title)}</strong>
        <span class="lesson-pick__sub">${escapeHTML(lesson.summary || '')}</span>
      </span>
      <span class="tag ${isLessonDone(lesson.id) ? 'tag--green' : 'tag--gold'}">${isLessonDone(lesson.id) ? 'Done' : `${lesson.minutes || 7} min`}</span>
    </a>
  `).join('');

  showModal({
    title: `${world.name} lessons`,
    subtitle: `${done} of ${lessons.length} lessons complete. Lessons open in a new page and save automatically.`,
    size: 'wide',
    content: `
      <div class="lesson-picker">${rows}</div>
      <div class="travel-note" style="margin-top:.8rem">${icon('info')} New to a topic? Every lesson starts with a plain-language analogy, then a runnable demo.</div>
    `,
    actions: [
      { label: `All ${world.name} lessons`, variant: 'btn--outline', icon: 'book', href: `/lesson.html?world=${encodeURIComponent(world.id)}`, close: false },
      { label: 'Back to the adventure', variant: 'btn--primary', close: true },
    ],
  });
}

function openBossDialogue() {
  const world = currentWorld;
  const challenge = CHALLENGE_MAP[world.boss?.challenge];
  const done = allMissionsDone(world);
  const remaining = (world.missions || []).filter((mission) => !isMissionDone(world.id, mission.id)).length;

  if (bossDefeated(world)) {
    startDialogue({
      speaker: world.boss?.name || 'The gate',
      role: 'Quiet gate',
      sprite: 'boss',
      lines: [world.boss?.outro || 'The gate is quiet now.', 'Only the hum of clean, working code remains.'],
      choices: [
        { label: 'Travel to another world', icon: 'map', onSelect: openWorldMap },
        { label: 'Keep exploring', icon: 'compass', variant: 'btn--ghost', onSelect: () => {} },
      ],
    });
    return;
  }

  if (!done) {
    startDialogue({
      speaker: world.boss?.name || 'Boss gate',
      role: 'Sealed boss gate',
      sprite: 'boss',
      lines: [
        world.boss?.intro || 'Something waits behind the gate.',
        `The gate is sealed by ${remaining} unfinished mission${remaining === 1 ? '' : 's'}. Complete every story mission in ${world.name}, then come back with your best code.`,
      ],
      choices: [
        { label: `Mission board (${(world.missions || []).length - remaining}/${(world.missions || []).length})`, icon: 'flag', variant: 'btn--gold', onSelect: () => openMissionBoard() },
        { label: 'I need to prepare', icon: 'x', variant: 'btn--ghost', onSelect: () => {} },
      ],
    });
    return;
  }

  startDialogue({
    speaker: world.boss?.name || 'World boss',
    role: 'Boss battle',
    sprite: 'boss',
    lines: [world.boss?.intro || 'A final challenge made of real code.', `One code duel. ${challenge?.tests?.length || 'Several'} checks. No hints required — but they are there if you need them.`],
    choices: [
      { label: 'Begin the battle', icon: 'sword', variant: 'btn--gold', onSelect: () => setTimeout(startBossBattle, 120) },
      { label: 'Show me the brief first', icon: 'scroll', onSelect: () => openBossBrief() },
      { label: 'I need to prepare', icon: 'x', variant: 'btn--ghost', onSelect: () => {} },
    ],
  });
}

function openBossBrief() {
  const world = currentWorld;
  const challenge = CHALLENGE_MAP[world.boss?.challenge];
  if (!challenge) return;
  showModal({
    title: challenge.title,
    subtitle: 'Boss battle brief',
    size: 'wide',
    content: `
      <div class="challenge-copy">
        <p class="challenge-brief">${escapeHTML(challenge.brief || '')}</p>
        ${challenge.story ? `<p class="challenge-story">“${escapeHTML(challenge.story)}”</p>` : ''}
        <ol class="challenge-instructions">${(challenge.instructions || []).map((step) => `<li>${escapeHTML(step)}</li>`).join('')}</ol>
        <div class="challenge-expected"><strong>Success looks like</strong>${escapeHTML(challenge.expected || 'All checks pass.')}</div>
      </div>
    `,
    actions: [
      { label: 'Start the battle', variant: 'btn--coral', icon: 'sword', onClick: () => setTimeout(startBossBattle, 160) },
      { label: 'Not yet', variant: 'btn--outline', close: true },
    ],
  });
}

/* ---------------------------------------------------------------- challenge flows */
async function startMissionChallenge(mission) {
  const challenge = CHALLENGE_MAP[mission.challenge];
  if (!challenge) {
    toast({ type: 'error', title: 'That mission is missing', text: 'The challenge file could not be found.', iconName: 'alert' });
    return;
  }
  const world = currentWorld;
  const alreadyDone = isMissionDone(world.id, mission.id);
  clearInputs();
  closeDialogue(true);
  startMission(world.id, mission.id);
  renderHUD();

  let modal = null;
  modal = await openChallengeModal({
    challenge,
    onComplete: () => {
      const result = completeMission(world.id, mission.id, mission);
      renderHUD();
      if (result.firstTime) {
        playSound('quest');
        toast({
          type: 'reward',
          title: 'Mission complete!',
          text: `${mission.title} · The realm is a little safer.`,
          iconName: 'flag',
          duration: 4600,
        });
        if (allMissionsDone(world) && !bossDefeated(world)) {
          setTimeout(() => {
            toast({
              type: 'reward',
              title: 'Boss gate unlocked',
              text: `${world.boss?.name || 'The boss'} is waiting at the eastern gate.`,
              iconName: 'sword',
              duration: 5600,
            });
            playSound('bell');
          }, 1000);
        }
      }
      setTimeout(() => modal?.close(), result.firstTime ? 1500 : 600);
    },
    onClose: () => {
      renderHUD();
      saveNow();
    },
  });

  if (alreadyDone) {
    /* The challenge player shows its completed banner; nothing else to do. */
  }
}

async function startBossBattle() {
  const world = currentWorld;
  const challenge = CHALLENGE_MAP[world.boss?.challenge];
  if (!challenge) {
    toast({ type: 'error', title: 'The boss is missing', text: 'The challenge file could not be found.', iconName: 'alert' });
    return;
  }
  if (!allMissionsDone(world)) {
    openBossDialogue();
    return;
  }
  clearInputs();
  closeDialogue(true);

  let modal = null;
  modal = await openChallengeModal({
    challenge,
    onComplete: () => {
      const result = defeatBoss(world.id, { name: world.boss?.name || 'World boss', xp: challenge.xp });
      renderHUD();
      if (result.firstTime) {
        playSound('success');
        setTimeout(() => {
          modal?.close();
          setTimeout(() => showVictory(world, result.nextWorld), 320);
        }, 1100);
      } else {
        setTimeout(() => modal?.close(), 600);
      }
    },
    onClose: () => {
      renderHUD();
      saveNow();
    },
  });
}

function showVictory(world, nextWorld) {
  const isFinal = !nextWorld;
  const progress = getWorldProgress(world.id);
  confetti({ count: 90, colors: ['#ffc857', '#5fae5a', '#2fa78f', '#e8614c', '#d7a8ff'] });

  const actions = [];
  if (nextWorld) {
    actions.push({
      label: `Enter ${nextWorld.name}`,
      variant: 'btn--primary',
      icon: 'arrow-right',
      href: `/adventure.html?world=${encodeURIComponent(nextWorld.id)}`,
      close: false,
    });
  } else {
    actions.push({
      label: 'See your achievements',
      variant: 'btn--primary',
      icon: 'trophy',
      href: '/achievements.html',
      close: false,
    });
  }
  actions.push({ label: 'World map', variant: 'btn--outline', icon: 'map', href: '/worlds.html', close: false });
  actions.push({ label: 'Keep exploring', variant: 'btn--ghost', icon: 'compass', close: true });

  showModal({
    title: isFinal ? 'The realm is yours!' : 'World complete!',
    size: 'wide',
    content: `
      <div class="victory-content">
        <span class="tag tag--gold">${icon('crown')} ${isFinal ? 'Final realm cleared' : `World ${world.number} cleared`}</span>
        ${spriteHTML('hero', { scale: 2 })}
        <h2>${escapeHTML(world.name)} is free</h2>
        <p>${escapeHTML(world.boss?.outro || 'The gate is quiet. The code is clean. The realm is yours.')}</p>
        <div class="victory-badges">
          <span class="tag tag--green">${icon('check')} Boss defeated</span>
          <span class="tag tag--teal">${icon('sparkle')} ${progress.collected}/${SHARD_TOTAL} shards</span>
          <span class="tag tag--gold">${icon('zap')} ${progress.percent}% explored</span>
        </div>
      </div>
    `,
    actions,
  });
  announce(`${world.name} complete. ${isFinal ? 'The final realm is cleared.' : 'A new world is unlocked.'}`);
}

/* ---------------------------------------------------------------- world map */
function openWorldMap() {
  const cards = WORLDS.map((world) => {
    const unlocked = isWorldUnlocked(world.id);
    const current = currentWorld?.id === world.id;
    const progress = getWorldProgress(world.id);
    const cleared = Boolean(getState().worlds?.[world.id]?.bossDefeated);
    const requirement = getUnlockRequirement(world.id);
    const dungeon = dungeonForWorld(world.id);
    const dungeonRecord = getDungeonRecord(world.id);
    return `
      <button type="button" class="travel-card ${current ? 'is-current' : ''}" data-travel="${escapeHTML(world.id)}" ${!unlocked || current ? 'disabled' : ''}>
        <img src="${escapeHTML(world.art)}" alt="" loading="lazy" width="74" height="80">
        <span class="travel-card__body">
          <strong>${escapeHTML(world.name)}</strong>
          <span>Chapter ${world.number} · ${escapeHTML(world.subtitle || '')}</span>
          <span class="travel-card__meta">
            ${current ? `<span class="tag tag--gold">${icon('compass')} You are here</span>` : !unlocked ? `<span class="tag tag--ink">${icon('lock')} Sealed</span>` : cleared ? `<span class="tag tag--green">${icon('check')} Cleared</span>` : `<span class="tag tag--teal">${icon('map')} ${progress.percent}%</span>`}
            ${unlocked ? `<span class="tag tag--ink">${icon('sparkle')} ${progress.collected}/${SHARD_TOTAL}</span>` : `<span class="tag tag--coral">${icon('sword')} ${escapeHTML(requirement?.world?.boss?.name || 'Boss')}</span>`}
            ${dungeon ? `<span class="tag ${dungeonRecord.clearedAt ? 'tag--green' : 'tag--ink'}">${icon(dungeonRecord.clearedAt ? 'check' : 'flame')} ${dungeonRecord.clearedAt ? 'Vault cleared' : 'Dungeon'}</span>` : ''}
          </span>
        </span>
      </button>
    `;
  }).join('');

  const modal = showModal({
    title: 'World map',
    subtitle: 'Travel to any unlocked realm. Bosses unlock the road to the next chapter.',
    size: 'wide',
    content: `
      <div class="travel-grid">${cards}</div>
      <p class="travel-note">${icon('info')} Your hero's position is saved in each world. Locked realms open when the previous boss is defeated.</p>
    `,
    actions: [
      { label: 'Full map page', variant: 'btn--outline', icon: 'map', href: '/worlds.html', close: false },
      { label: 'Resume adventure', variant: 'btn--primary', close: true },
    ],
  });

  modal.body.querySelectorAll('[data-travel]').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.disabled) return;
      const id = button.dataset.travel;
      modal.close();
      setTimeout(() => loadWorld(id), 150);
    });
  });
}

/* ---------------------------------------------------------------- menus */
function openMenu() {
  const state = getState();
  const level = levelFromXP(state.xp || 0);
  const progress = getWorldProgress(currentWorld.id);
  const modal = showModal({
    title: 'Adventure paused',
    subtitle: `${currentWorld.name} · ${progress.percent}% explored`,
    size: 'default',
    content: `
      <div class="game-menu-stats">
        <div class="data-stat"><span>Level</span><strong>${level.level} · ${level.title}</strong></div>
        <div class="data-stat"><span>XP</span><strong>${state.xp || 0}</strong></div>
        <div class="data-stat"><span>Coins</span><strong>${state.coins || 0}</strong></div>
      </div>
      <div class="game-menu-grid">
        <button type="button" class="btn btn--outline btn--sm" data-menu-save>${icon('save')} Save now</button>
        <button type="button" class="btn btn--outline btn--sm" data-menu-map>${icon('map')} Travel</button>
        <button type="button" class="btn btn--outline btn--sm" data-menu-help>${icon('help')} How to play</button>
        <button type="button" class="btn btn--outline btn--sm" data-menu-sound>${icon(state.settings.sound ? 'volume' : 'volume-x')} Sound ${state.settings.sound ? 'on' : 'off'}</button>
      </div>
      <div class="game-menu-grid" style="margin-top:.45rem">
        <a class="btn btn--ghost btn--sm" href="/worlds.html">${icon('compass')} World map page</a>
        <a class="btn btn--ghost btn--sm" href="/challenges.html">${icon('target')} Challenges</a>
        <a class="btn btn--ghost btn--sm" href="/lesson.html?world=${encodeURIComponent(currentWorld.id)}">${icon('book')} Lessons</a>
        <a class="btn btn--ghost btn--sm" href="/settings.html">${icon('settings')} Settings</a>
      </div>
      <p class="muted" style="font-size:.76rem;margin-top:.7rem">The adventure is saved automatically. Closing the tab will not lose your place.</p>
    `,
    actions: [{ label: 'Resume adventure', variant: 'btn--primary', icon: 'play', close: true }],
  });

  modal.body.querySelector('[data-menu-save]')?.addEventListener('click', () => {
    saveNow(true);
    toast({ type: 'success', title: 'Adventure saved', text: `${currentWorld.name} remembers where you are.`, iconName: 'save', duration: 2400 });
  });
  modal.body.querySelector('[data-menu-map]')?.addEventListener('click', () => {
    modal.close();
    setTimeout(openWorldMap, 140);
  });
  modal.body.querySelector('[data-menu-help]')?.addEventListener('click', () => {
    modal.close();
    setTimeout(openHelp, 140);
  });
  modal.body.querySelector('[data-menu-sound]')?.addEventListener('click', () => {
    const next = !getState().settings.sound;
    updateSettings({ sound: next });
    setSoundEnabled(next);
    renderHUD();
    modal.close();
    setTimeout(openMenu, 180);
    if (next) { unlockAudio(); playSound('success'); }
  });
}

function openHelp() {
  showModal({
    title: 'How to play',
    subtitle: 'A tiny keyboard-and-touch guide to the adventure.',
    size: 'wide',
    content: `
      <div class="control-grid">
        <div class="control-line"><span>Walk</span><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / <kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd></span></div>
        <div class="control-line"><span>Talk / interact</span><span><kbd>E</kbd> / <kbd>Space</kbd></span></div>
        <div class="control-line"><span>Attack</span><span><kbd>F</kbd> / <kbd>J</kbd></span></div>
        <div class="control-line"><span>Advance dialogue</span><span><kbd>E</kbd> / <kbd>Space</kbd> / <kbd>Enter</kbd></span></div>
        <div class="control-line"><span>Pause</span><span><kbd>Esc</kbd> or menu</span></div>
        <div class="control-line"><span>Touch</span><span>Pad + ACT + ATK</span></div>
      </div>
      <ul class="game-tip-list">
        <li>${icon('sparkle')}<span>Walk over a floating <strong>code shard</strong> to collect it. Three are hidden in every world.</span></li>
        <li>${icon('flag')}<span>Talk to anyone with a gold <strong>!</strong> to pick up a mission. Missions are real coding challenges.</span></li>
        <li>${icon('sword')}<span>Roaming monsters guard the roads. Press <strong>F</strong> to swing; each one you quiet stays quiet.</span></li>
        <li>${icon('flame')}<span>Stone stairs lead to a <strong>dungeon</strong> in every world. Clear its creatures, answer the rune gate with code, then open the vault.</span></li>
        <li>${icon('shield')}<span>You have five hearts. Getting hit knocks you back and briefly makes you invulnerable; blacking out only returns you to the path.</span></li>
        <li>${icon('save')}<span>Monster defeats, dungeon runes and vault relics save automatically in this browser.</span></li>
        <li>${icon('accessibility')}<span>Keyboard only? Every control is reachable with Tab, and modals return focus when closed.</span></li>
      </ul>
    `,
    actions: [{ label: 'Got it', variant: 'btn--primary', icon: 'check', close: true }],
  });
}

/* ---------------------------------------------------------------- dialogue from map/availability */
function openLockedWorldNotice(world) {
  const requirement = getUnlockRequirement(world.id);
  showModal({
    title: 'That realm is still sealed',
    subtitle: `${world.name} is chapter ${world.number}.`,
    content: `
      <p style="font-size:.92rem;color:var(--ink-soft);line-height:1.6">The road is blocked by the boss of the previous realm.</p>
      <div class="travel-note" style="margin-top:.7rem">${icon('sword')} ${escapeHTML(requirement?.condition || 'Defeat the previous world boss.')}</div>
    `,
    actions: [
      { label: 'Open world map', variant: 'btn--primary', icon: 'map', href: '/worlds.html', close: false },
      { label: 'Stay in this world', variant: 'btn--outline', close: true },
    ],
  });
}

/* ---------------------------------------------------------------- camera / drawing */
function resize() {
  const rect = stage.getBoundingClientRect();
  view.w = Math.max(320, rect.width);
  view.h = Math.max(240, rect.height);
  view.dpr = Math.min(2, window.devicePixelRatio || 1);
  view.scale = Math.max(view.w / 1280, view.h / 720);
  canvas.width = Math.round(view.w * view.dpr);
  canvas.height = Math.round(view.h * view.dpr);
  canvas.style.width = `${view.w}px`;
  canvas.style.height = `${view.h}px`;
  if (ctx) {
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
  }
  if (hero) updateCamera(0, true);
}

function worldScreenWidth() {
  return 1280 * view.scale;
}

function worldScreenHeight() {
  return 720 * view.scale;
}

function updateCamera(dt, snap = false) {
  if (!hero) return;
  const maxX = Math.max(0, worldScreenWidth() - view.w);
  const maxY = Math.max(0, worldScreenHeight() - view.h);
  const targetX = clamp(hero.x * view.scale - view.w / 2, 0, maxX);
  const targetY = clamp(hero.y * view.scale - view.h * 0.62, 0, maxY);
  if (snap || !animationsOn()) {
    camera.x = targetX;
    camera.y = targetY;
    return;
  }
  const smooth = 1 - Math.exp(-9 * Math.min(0.05, dt));
  camera.x += (targetX - camera.x) * smooth;
  camera.y += (targetY - camera.y) * smooth;
}

function toScreen(x, y) {
  return {
    x: x * view.scale - renderCam.x,
    y: y * view.scale - renderCam.y,
  };
}

function rectOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function collides(x, y) {
  if (!layout) return true;
  const b = layout.bounds;
  if (x < b.left + 14 || x > b.right - 14 || y > b.bottom || y < b.top + 6) return true;
  const foot = { x: x - 12, y: y - 10, w: 24, h: 10 };
  if (layout.solids.some((rect) => rectOverlap(foot, rect))) return true;

  if (scene.mode === 'dungeon') {
    if (layout.chest && rectOverlap(foot, { x: layout.chest.x - 26, y: layout.chest.y - 20, w: 52, h: 22 })) return true;
    if (!scene.gateOpen && layout.gate && rectOverlap(foot, {
      x: layout.gate.x - layout.gate.w / 2,
      y: layout.gate.y - 34,
      w: layout.gate.w,
      h: 52,
    })) return true;
    return false;
  }

  if (layout.dungeonEntrance && rectOverlap(foot, {
    x: layout.dungeonEntrance.x - 30,
    y: layout.dungeonEntrance.y - 12,
    w: 60,
    h: 18,
  })) return true;
  for (const npc of layout.npcs) {
    if (rectOverlap(foot, { x: npc.x - 13, y: npc.y - 8, w: 26, h: 10 })) return true;
  }
  if (layout.boss && rectOverlap(foot, { x: layout.boss.x - 26, y: layout.boss.y - 14, w: 52, h: 18 })) return true;
  return false;
}

function tryMove(dx, dy) {
  if (!hero) return;
  const b = layout.bounds;
  const nextX = clamp(hero.x + dx, b.left + 14, b.right - 14);
  if (!collides(nextX, hero.y)) hero.x = nextX;
  const nextY = clamp(hero.y + dy, b.top + 8, b.bottom);
  if (!collides(hero.x, nextY)) hero.y = nextY;
}

/* ---------------------------------------------------------------- monsters */
function findOpenSpot(x, y) {
  const b = layout.bounds;
  if (!collides(x, y)) return { x, y };
  for (let radius = 26; radius <= 280; radius += 26) {
    for (let step = 0; step < 12; step += 1) {
      const angle = (step / 12) * Math.PI * 2;
      const nx = clamp(x + Math.cos(angle) * radius, b.left + 22, b.right - 22);
      const ny = clamp(y + Math.sin(angle) * radius, b.top + 24, b.bottom - 6);
      if (!collides(nx, ny)) return { x: nx, y: ny };
    }
  }
  return { x: layout.start.x, y: layout.start.y };
}

function spawnMonsters(defs, mode) {
  monsters = [];
  if (!layout || !currentWorld) return;
  (defs || []).forEach((def, index) => {
    const type = MONSTER_TYPES[def.type] ? def.type : 'slime';
    const meta = MONSTER_TYPES[type];
    const id = mode === 'dungeon'
      ? `${scene.dungeon?.id || 'dungeon'}-m${index + 1}`
      : `${currentWorld.id}-m${index + 1}`;
    if (isMonsterDefeated(currentWorld.id, id)) return;
    const spot = findOpenSpot(def.x, def.y);
    monsters.push({
      id,
      type,
      meta,
      x: spot.x,
      y: spot.y,
      home: { x: spot.x, y: spot.y },
      hp: meta.hp,
      maxHp: meta.hp,
      facing: 'down',
      state: 'idle',
      phase: index * 1.7,
      wanderTimer: 0.4 + index * 0.3,
      wanderDir: null,
      attackCooldown: 0.5,
      hitFlash: 0,
      defeated: false,
      deathTimer: 0,
    });
  });
}

function moveMonster(monster, dx, dy) {
  const nx = monster.x + dx;
  if (!collides(nx, monster.y)) monster.x = nx;
  const ny = monster.y + dy;
  if (!collides(monster.x, ny)) monster.y = ny;
}

function dungeonMonstersRemaining() {
  return monsters.filter((monster) => !monster.defeated).length;
}

/* Never drop the hero on top of a lurking monster after a save load, a
   blackout or a dungeon exit. Nearby monsters are politely resettled. */
function makeRoomAroundHero(distance = 68) {
  if (!hero) return;
  monsters.forEach((monster) => {
    if (monster.defeated) return;
    const dx = monster.x - hero.x;
    const dy = monster.y - hero.y;
    const gap = Math.hypot(dx, dy);
    if (gap >= distance) return;
    const angle = gap > 0.01 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
    const spot = findOpenSpot(hero.x + Math.cos(angle) * distance, hero.y + Math.sin(angle) * distance);
    monster.x = spot.x;
    monster.y = spot.y;
    monster.home = { ...spot };
    monster.attackCooldown = Math.max(monster.attackCooldown, 1.4);
  });
}

function updateMonsters(dt) {
  if (!hero || !layout) return;
  const paused = movementBlocked();
  for (let index = 0; index < monsters.length; index += 1) {
    const monster = monsters[index];
    if (monster.defeated) {
      monster.deathTimer = Math.max(0, monster.deathTimer - dt);
      continue;
    }
    monster.hitFlash = Math.max(0, monster.hitFlash - dt);
    monster.attackCooldown = Math.max(0, monster.attackCooldown - dt);
    if (paused) continue;

    const dx = hero.x - monster.x;
    const dy = hero.y - monster.y;
    const distance = Math.hypot(dx, dy) || 1;
    const aggro = monster.meta.aggro * (scene.mode === 'dungeon' ? 1.2 : 1);
    const chasing = distance < aggro;
    monster.state = chasing ? 'chase' : 'idle';
    monster.phase += dt * (chasing ? 7 : 3);

    let vx = 0;
    let vy = 0;
    if (chasing && distance > 28) {
      vx = dx / distance;
      vy = dy / distance;
    } else if (!chasing) {
      monster.wanderTimer -= dt;
      if (monster.wanderTimer <= 0) {
        monster.wanderTimer = 1.1 + Math.random() * 2.1;
        const angle = Math.random() * Math.PI * 2;
        monster.wanderDir = { x: Math.cos(angle), y: Math.sin(angle) };
      }
      const homeDistance = Math.hypot(monster.x - monster.home.x, monster.y - monster.home.y);
      if (homeDistance > 150) {
        vx = (monster.home.x - monster.x) / homeDistance;
        vy = (monster.home.y - monster.y) / homeDistance;
      } else if (monster.wanderDir) {
        vx = monster.wanderDir.x * 0.5;
        vy = monster.wanderDir.y * 0.5;
      }
    }

    if (vx || vy) {
      const speed = monster.meta.speed * (chasing ? 1 : 0.34);
      moveMonster(monster, vx * speed * dt, vy * speed * dt);
      monster.facing = Math.abs(vx) > Math.abs(vy)
        ? (vx > 0 ? 'right' : 'left')
        : (vy > 0 ? 'down' : 'up');
    }

    if (distance < 38 && monster.attackCooldown <= 0) {
      monster.attackCooldown = 1.05;
      damageHero(1, monster);
    }

    for (let other = index + 1; other < monsters.length; other += 1) {
      const neighbour = monsters[other];
      if (neighbour.defeated) continue;
      const ox = neighbour.x - monster.x;
      const oy = neighbour.y - monster.y;
      const overlap = Math.hypot(ox, oy);
      if (overlap > 0.001 && overlap < 30) {
        const push = (30 - overlap) / 2;
        monster.x -= (ox / overlap) * push;
        monster.y -= (oy / overlap) * push;
        neighbour.x += (ox / overlap) * push;
        neighbour.y += (oy / overlap) * push;
      }
    }
  }
}

function attack() {
  if (!hero || movementBlocked() || hero.attackCooldown > 0) return;
  hero.attackCooldown = ATTACK_COOLDOWN;
  hero.attackTime = ATTACK_ACTIVE;
  playSound('swing');
  const directions = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const [dx, dy] = directions[hero.facing] || directions.down;
  const attackX = hero.x + dx * 28;
  const attackY = hero.y + dy * 24;
  monsters.forEach((monster) => {
    if (monster.defeated) return;
    if (Math.hypot(monster.x - attackX, monster.y - attackY) < ATTACK_RANGE) {
      damageMonster(monster, 1, dx, dy);
    }
  });
}

function damageMonster(monster, amount, dx, dy) {
  monster.hp = Math.max(0, monster.hp - amount);
  monster.hitFlash = 0.22;
  monster.state = 'chase';
  moveMonster(monster, dx * 18, dy * 18);
  shakeTime = Math.max(shakeTime, 0.12);
  shake = Math.max(shake, 2.2);
  playSound('hit');
  if (monster.hp > 0) return;

  monster.defeated = true;
  monster.deathTimer = 0.7;
  const result = recordMonsterDefeat(currentWorld.id, monster.id, {
    name: monster.meta.name,
    type: monster.type,
    xp: monster.meta.xp,
    coins: monster.meta.coins,
  });
  playSound('monsterDown');
  if (result.firstTime) {
    toast({
      type: 'reward',
      title: `${monster.meta.name} quieted`,
      text: `+${monster.meta.xp} XP · +${monster.meta.coins} coins`,
      iconName: 'sword',
      duration: 2600,
    });
  }
  renderHUD();
  if (scene.mode === 'dungeon' && dungeonMonstersRemaining() === 0) {
    setTimeout(() => {
      if (scene.mode !== 'dungeon') return;
      toast({ type: 'info', title: 'The dungeon falls quiet', text: 'The rune gate is listening now. Step up and answer it.', iconName: 'sparkle', duration: 4200 });
      playSound('bell');
    }, 700);
  }
}

function damageHero(amount, source) {
  if (!hero || hero.invuln > 0 || hero.hp <= 0) return;
  hero.hp = Math.max(0, hero.hp - amount);
  hero.invuln = HURT_INVULN;
  hero.hurtFlash = 0.35;
  const dx = hero.x - source.x;
  const dy = hero.y - source.y;
  const distance = Math.hypot(dx, dy) || 1;
  tryMove((dx / distance) * 28, (dy / distance) * 28);
  shakeTime = Math.max(shakeTime, 0.32);
  shake = Math.max(shake, 6);
  hurtScreen();
  playSound('hurt');
  renderHUD();
  announce(`Ouch! ${hero.hp} of ${MAX_HEARTS} hearts left.`);
}

function heroDown() {
  if (!hero) return;
  hero.hp = MAX_HEARTS;
  hero.invuln = 2.2;
  hero.attackCooldown = 0;
  hero.attackTime = 0;
  const spawn = scene.mode === 'dungeon' ? DUNGEON_ROOM.start : layout.start;
  const spot = findOpenSpot(spawn.x, spawn.y);
  hero.x = spot.x;
  hero.y = spot.y;
  hero.facing = 'down';
  monsters.forEach((monster) => {
    if (monster.defeated) return;
    monster.hp = monster.maxHp;
    monster.x = monster.home.x;
    monster.y = monster.home.y;
    monster.state = 'idle';
    monster.attackCooldown = 1;
  });
  makeRoomAroundHero();
  updateCamera(0, true);
  renderHUD();
  playSound('error');
  toast({
    type: 'error',
    title: 'You black out…',
    text: scene.mode === 'dungeon'
      ? 'You wake at the dungeon entrance. Nothing you earned is lost.'
      : 'A kind villager drags you back to the path. Nothing you earned is lost.',
    iconName: 'heart',
    duration: 4800,
  });
}

function updateCombat(dt) {
  if (!hero) return;
  hero.invuln = Math.max(0, hero.invuln - dt);
  hero.attackCooldown = Math.max(0, hero.attackCooldown - dt);
  hero.attackTime = Math.max(0, hero.attackTime - dt);
  hero.hurtFlash = Math.max(0, hero.hurtFlash - dt);
  if (hero.hp <= 0) heroDown();
}

/* ---------------------------------------------------------------- dungeon scenes */
function buildDungeonLayout(dungeon) {
  return {
    bounds: { ...DUNGEON_ROOM.bounds },
    start: { ...DUNGEON_ROOM.start },
    npcs: [],
    shards: [],
    props: [],
    boss: null,
    portal: null,
    solids: DUNGEON_ROOM.walls.map((wall) => ({ ...wall })),
    gate: { ...DUNGEON_ROOM.gate },
    chest: { ...DUNGEON_ROOM.chest },
    exit: { ...DUNGEON_ROOM.exit },
    roamers: [],
    dungeon,
  };
}

async function enterDungeon(dungeon) {
  if (!dungeon || !currentWorld || scene.mode === 'dungeon') return;
  const token = ++loadToken;
  closeDialogue(true);
  showLoading(true);
  const returnPosition = { x: hero.x, y: hero.y, facing: hero.facing };
  saveNow(true);
  await Promise.allSettled([
    loadAsset(dungeon.art),
    loadAsset('/assets/objects/chest.png'),
    loadAsset('/assets/objects/chest-open.png'),
    loadAsset('/assets/objects/portal-teal.png'),
    ...[...new Set(dungeon.monsters)].map((type) => loadAsset(`/assets/characters/monster-${type}.png`)),
  ]);
  if (token !== loadToken) return;

  const record = getDungeonRecord(currentWorld.id);
  scene = {
    mode: 'dungeon',
    dungeon,
    gateOpen: Boolean(record.runeSolvedAt),
    chestOpened: Boolean(record.chestOpenedAt),
    returnPosition,
  };
  dungeonImage = imageFor(dungeon.art);
  layout = buildDungeonLayout(dungeon);
  visitDungeon(currentWorld.id, dungeon.id);
  hero = {
    x: DUNGEON_ROOM.start.x,
    y: DUNGEON_ROOM.start.y,
    facing: 'up',
    frame: 0,
    hp: MAX_HEARTS,
    maxHp: MAX_HEARTS,
    invuln: 1.2,
    attackTime: 0,
    attackCooldown: 0,
    hurtFlash: 0,
  };
  spawnMonsters(dungeon.monsters.map((type, index) => ({
    type,
    ...DUNGEON_ROOM.monsterSpots[index % DUNGEON_ROOM.monsterSpots.length],
  })), 'dungeon');
  makeRoomAroundHero(90);
  lastSaved = { x: hero.x, y: hero.y };
  nearest = null;
  promptKey = '';
  promptEl.hidden = true;
  walkPhase = 0;
  document.title = `${dungeon.name} — JavaScript Adventure`;
  makeParticles();
  resize();
  updateCamera(0, true);
  renderHUD();
  showLoading(false);
  playSound('gate');
  toast({
    type: 'info',
    title: dungeon.name,
    text: record.clearedAt ? 'The vault is already open. The dungeon is quiet.' : 'Quiet the creatures, solve the rune gate, then open the vault.',
    iconName: 'flame',
    duration: 5200,
  });
  announce(`Entered ${dungeon.name}. ${dungeon.lore}`);
}

function leaveDungeon({ silent = false } = {}) {
  if (scene.mode !== 'dungeon' || !currentWorld) return;
  const dungeon = scene.dungeon;
  const back = scene.returnPosition;
  scene = { mode: 'overworld', dungeon: null, gateOpen: false, chestOpened: false, returnPosition: null };
  dungeonImage = null;
  layout = buildLayout(currentWorld);
  spawnMonsters(layout.roamers, 'overworld');
  const desired = back || layout.start;
  const spot = findOpenSpot(desired.x, desired.y);
  hero = {
    x: spot.x,
    y: spot.y,
    facing: back?.facing || 'down',
    frame: 0,
    hp: MAX_HEARTS,
    maxHp: MAX_HEARTS,
    invuln: 1.6,
    attackTime: 0,
    attackCooldown: 0,
    hurtFlash: 0,
  };
  makeRoomAroundHero();
  lastSaved = { x: hero.x, y: hero.y };
  nearest = null;
  promptKey = '';
  promptEl.hidden = true;
  document.title = `${currentWorld.name} — JavaScript Adventure`;
  makeParticles();
  resize();
  updateCamera(0, true);
  renderHUD();
  if (!silent) {
    playSound('close');
    toast({
      type: 'info',
      title: 'Back to the open road',
      text: dungeon ? `${dungeon.name} lies behind you.` : 'The dungeon lies behind you.',
      iconName: 'compass',
      duration: 2800,
    });
  }
  announce(`Returned to ${currentWorld.name}.`);
}

function findNearestInteractable() {
  if (!hero || !layout) return null;
  let best = null;
  let bestDistance = Infinity;

  if (scene.mode === 'dungeon') {
    if (layout.gate) {
      const distance = Math.hypot(layout.gate.x - hero.x, layout.gate.y - hero.y);
      if (distance < 132) {
        const remaining = dungeonMonstersRemaining();
        best = {
          kind: 'rune-gate',
          x: layout.gate.x,
          y: layout.gate.y - 6,
          key: `gate:${scene.gateOpen}:${remaining}`,
          label: scene.gateOpen
            ? 'Inspect the open rune gate'
            : remaining > 0
              ? `Rune gate · ${remaining} creature${remaining === 1 ? '' : 's'} still stir`
              : 'Answer the rune gate',
          distance,
        };
        bestDistance = distance;
      }
    }
    if (layout.chest && scene.gateOpen) {
      const distance = Math.hypot(layout.chest.x - hero.x, layout.chest.y - hero.y);
      if (distance < 84 && distance < bestDistance) {
        best = {
          kind: 'dungeon-chest',
          x: layout.chest.x,
          y: layout.chest.y,
          key: `chest:${scene.chestOpened}`,
          label: scene.chestOpened ? 'The vault is empty' : 'Open the dungeon vault',
          distance,
        };
        bestDistance = distance;
      }
    }
    if (layout.exit) {
      const distance = Math.hypot(layout.exit.x - hero.x, layout.exit.y - hero.y);
      if (distance < 78 && distance < bestDistance) {
        best = {
          kind: 'dungeon-exit',
          x: layout.exit.x,
          y: layout.exit.y - 20,
          key: 'dungeon-exit',
          label: 'Leave the dungeon',
          distance,
        };
      }
    }
    return best;
  }

  for (const npc of layout.npcs) {
    const distance = Math.hypot(npc.x - hero.x, npc.y - hero.y);
    if (distance < 86 && distance < bestDistance) {
      bestDistance = distance;
      best = { kind: 'npc', npc, x: npc.x, y: npc.y, key: `npc:${npc.id}`, label: `Talk to ${npc.shortName}` };
    }
  }
  if (layout.dungeonEntrance) {
    const entrance = layout.dungeonEntrance;
    const distance = Math.hypot(entrance.x - hero.x, entrance.y - hero.y);
    if (distance < 110 && distance < bestDistance) {
      const cleared = Boolean(getDungeonRecord(currentWorld.id).clearedAt);
      bestDistance = distance;
      best = {
        kind: 'dungeon-entrance',
        dungeon: entrance.dungeon,
        x: entrance.x,
        y: entrance.y,
        key: `dungeon:${entrance.dungeon.id}`,
        label: cleared ? `Revisit ${entrance.dungeon.name}` : `Enter ${entrance.dungeon.name}`,
      };
    }
  }
  if (layout.boss) {
    const bossDistance = Math.hypot(layout.boss.x - hero.x, layout.boss.y - hero.y);
    if (bossDistance < 108 && bossDistance < bestDistance) {
      best = {
        kind: 'boss',
        x: layout.boss.x,
        y: layout.boss.y,
        key: 'boss',
        label: bossDefeated() ? 'Visit the quiet boss gate' : 'Inspect the boss gate',
      };
    }
  }
  return best;
}

function updatePrompt() {
  if (movementBlocked() || !hero) {
    promptEl.hidden = true;
    promptKey = '';
    return;
  }
  nearest = findNearestInteractable();
  if (!nearest) {
    promptEl.hidden = true;
    promptKey = '';
    return;
  }
  if (promptKey !== nearest.key) {
    promptKey = nearest.key;
    promptLabel.textContent = nearest.label;
  }
  const point = toScreen(nearest.x, nearest.y - 72);
  promptEl.style.left = `${Math.round(point.x)}px`;
  promptEl.style.top = `${Math.round(point.y)}px`;
  promptEl.hidden = false;
}

function update(dt) {
  if (!hero) return;
  time += dt;
  const blocked = movementBlocked();
  const up = directionPressed('up');
  const down = directionPressed('down');
  const left = directionPressed('left');
  const right = directionPressed('right');
  const dx = (right ? 1 : 0) - (left ? 1 : 0);
  const dy = (down ? 1 : 0) - (up ? 1 : 0);
  const wasMoving = moving;
  moving = !blocked && (dx !== 0 || dy !== 0);

  if (moving) {
    const length = Math.hypot(dx, dy) || 1;
    const vx = (dx / length) * MOVE_SPEED * dt;
    const vy = (dy / length) * MOVE_SPEED * dt;
    tryMove(vx, vy);
    if (Math.abs(dx) > Math.abs(dy)) hero.facing = dx > 0 ? 'right' : 'left';
    else hero.facing = dy > 0 ? 'down' : 'up';
    walkPhase += dt * 8.6;
    stepTimer -= dt;
    if (stepTimer <= 0 && !blocked) {
      stepTimer = 0.34;
      playSound('step');
    }
  } else {
    stepTimer = 0;
  }

  if (moving && !wasMoving) {
    hero.walkStart = time;
  }

  updateCamera(dt);
  updateMonsters(dt);
  updateCombat(dt);
  updatePrompt();
  updateShards();
  updateParticles(dt);

  if (shakeTime > 0) {
    shakeTime = Math.max(0, shakeTime - dt);
    shake *= 0.92;
  }

  if (hero) {
    const moved = Math.hypot(hero.x - lastSaved.x, hero.y - lastSaved.y);
    if (moved > 120) saveNow();
  }
}

function updateParticles(dt) {
  if (!animationsOn()) return;
  for (const particle of particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.phase += dt;
    if (particle.y < 430 || particle.x < 20 || particle.x > 1260) {
      particle.x = 40 + Math.random() * 1200;
      particle.y = 660 + Math.random() * 20;
    }
  }
}

function updateShards() {
  if (!layout || !hero) return;
  const collected = new Set(shardsFor());
  for (const shard of layout.shards) {
    if (collected.has(shard.id)) continue;
    if (Math.hypot(hero.x - shard.x, hero.y - shard.y) < 30) {
      const result = collectShard(currentWorld.id, shard.id);
      if (result.firstTime) {
        playSound('shard');
        shakeTime = 0.18;
        shake = 2.2;
        pulseFlash();
        toast({
          type: 'reward',
          title: 'Code shard found!',
          text: `${shardsFor().length} of ${SHARD_TOTAL} in ${currentWorld.name} · +5 XP, +2 coins`,
          iconName: 'sparkle',
          duration: 2600,
        });
        announce('Code shard collected.');
        renderHUD();
      }
    }
  }
}

function pulseFlash() {
  if (!animationsOn()) return;
  flashEl.classList.remove('is-active', 'is-hurt');
  void flashEl.offsetWidth;
  flashEl.classList.add('is-active');
}

function hurtScreen() {
  if (!animationsOn()) return;
  flashEl.classList.remove('is-active', 'is-hurt');
  void flashEl.offsetWidth;
  flashEl.classList.add('is-active', 'is-hurt');
}

/* ---------------------------------------------------------------- drawing */
function drawFallbackBackground() {
  const biome = BIOMES[currentWorld?.biome] || BIOMES.village;
  const gradient = ctx.createLinearGradient(0, 0, 0, view.h);
  gradient.addColorStop(0, biome.fallbackSky);
  gradient.addColorStop(0.62, biome.fallbackSky);
  gradient.addColorStop(1, biome.fallbackGround);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, view.w, view.h);

  ctx.fillStyle = 'rgba(255,255,255,.12)';
  for (let i = 0; i < 6; i++) {
    const x = ((i * 263 + 80) * view.scale - renderCam.x * 0.3) % (view.w + 300) - 150;
    const y = 70 + (i % 3) * 55;
    ctx.beginPath();
    ctx.ellipse(x, y, 70, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(20,30,24,.18)';
  ctx.beginPath();
  ctx.moveTo(0, view.h * 0.66);
  for (let x = 0; x <= view.w; x += 120) {
    ctx.quadraticCurveTo(x + 60, view.h * 0.56, x + 120, view.h * 0.66);
  }
  ctx.lineTo(view.w, view.h);
  ctx.lineTo(0, view.h);
  ctx.closePath();
  ctx.fill();
}

function drawBackground() {
  const source = scene.mode === 'dungeon' ? dungeonImage : worldImage;
  if (source) {
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(source, -renderCam.x, -renderCam.y, worldScreenWidth(), worldScreenHeight());
    ctx.imageSmoothingEnabled = false;
  } else {
    drawFallbackBackground();
  }

  const tint = ctx.createLinearGradient(0, 0, 0, view.h);
  if (scene.mode === 'dungeon') {
    tint.addColorStop(0, 'rgba(8, 6, 14, 0.55)');
    tint.addColorStop(0.45, 'rgba(10, 8, 18, 0.12)');
    tint.addColorStop(1, 'rgba(6, 5, 12, 0.55)');
  } else {
    tint.addColorStop(0, 'rgba(20, 16, 34, 0.08)');
    tint.addColorStop(0.55, 'rgba(20, 16, 34, 0.02)');
    tint.addColorStop(1, 'rgba(12, 14, 22, 0.22)');
  }
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, view.w, view.h);

  if (scene.mode === 'dungeon') {
    drawDungeonAtmosphere();
    return;
  }

  /* soft biome-coloured haze at the horizon */
  const haze = ctx.createRadialGradient(view.w * 0.5, view.h * 0.7, 10, view.w * 0.5, view.h * 0.7, view.w * 0.7);
  haze.addColorStop(0, 'rgba(255,255,255,0.04)');
  haze.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, view.w, view.h);
}

function drawDungeonAtmosphere() {
  const torches = [[330, 172], [640, 172], [950, 172]];
  torches.forEach(([x, y], index) => {
    const point = toScreen(x, y);
    const flicker = animationsOn() ? 0.82 + Math.sin(time * 7 + index * 1.7) * 0.12 : 1;
    const radius = 120 * view.scale * flicker;
    const glow = ctx.createRadialGradient(point.x, point.y, 4, point.x, point.y, radius);
    glow.addColorStop(0, 'rgba(255, 200, 87, 0.3)');
    glow.addColorStop(0.45, 'rgba(255, 160, 70, 0.12)');
    glow.addColorStop(1, 'rgba(255, 160, 70, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
    ctx.fill();
    const flameHeight = animationsOn() ? 9 + Math.sin(time * 9 + index) * 2 : 9;
    ctx.fillStyle = '#ff9c3a';
    ctx.beginPath();
    ctx.ellipse(point.x, point.y - 6, 4.5 * view.scale, flameHeight * view.scale * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.ellipse(point.x, point.y - 7, 2.4 * view.scale, flameHeight * view.scale * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  const vignette = ctx.createRadialGradient(view.w / 2, view.h * 0.45, view.w * 0.16, view.w / 2, view.h * 0.5, view.w * 0.72);
  vignette.addColorStop(0, 'rgba(4, 3, 9, 0)');
  vignette.addColorStop(1, 'rgba(4, 3, 9, 0.62)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, view.w, view.h);
}

function drawParticles() {
  ctx.save();
  for (const particle of particles) {
    const point = toScreen(particle.x, particle.y);
    if (point.x < -20 || point.x > view.w + 20 || point.y < -20 || point.y > view.h + 20) continue;
    const twinkle = 0.64 + Math.sin(time * 1.6 + particle.phase) * 0.36;
    ctx.globalAlpha = particle.alpha * twinkle;
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(point.x, point.y, particle.size * Math.max(1, view.scale * 0.7), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawShadow(x, y, width) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 14, 28, 0.32)';
  ctx.beginPath();
  ctx.ellipse(x, y, width, width * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSprite(img, frame, row, screenX, screenY, width, height) {
  if (!img) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 240, 210, .55)';
    ctx.beginPath();
    ctx.ellipse(screenX, screenY - height / 2, width * 0.3, height * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    img,
    frame * 32,
    row * 40,
    32,
    40,
    Math.round(screenX - width / 2),
    Math.round(screenY - height),
    Math.round(width),
    Math.round(height)
  );
}

function heroFrame() {
  if (!animationsOn()) return { frame: 0, row: hero.facing === 'left' ? 1 : hero.facing === 'right' ? 2 : hero.facing === 'up' ? 3 : 0 };
  const row = hero.facing === 'left' ? 1 : hero.facing === 'right' ? 2 : hero.facing === 'up' ? 3 : 0;
  if (moving) return { frame: 2 + (Math.floor(walkPhase) % 4), row };
  return { frame: Math.floor(time * 2) % 2, row };
}

function drawHero() {
  const point = toScreen(hero.x, hero.y);
  const width = SPRITE_W * view.scale;
  const height = SPRITE_H * view.scale;
  drawShadow(point.x, point.y - 2, width * 0.36);
  const { frame, row } = heroFrame();
  ctx.save();
  if (hero.invuln > 0 && animationsOn() && Math.floor(time * 16) % 2 === 0) ctx.globalAlpha = 0.45;
  drawSprite(imageFor('/assets/characters/hero-sheet.png'), frame, row, point.x, point.y, width, height);
  ctx.restore();
  drawSlash();
}

function drawNpc(npc) {
  const point = toScreen(npc.x, npc.y);
  const width = SPRITE_W * view.scale;
  const height = SPRITE_H * view.scale;
  drawShadow(point.x, point.y - 2, width * 0.34);
  const frame = animationsOn() ? Math.floor(time * 1.5 + npc.x * 0.01) % 2 : 0;
  drawSprite(imageFor(npc.sprite), frame, 0, point.x, point.y, width, height);

  const pending = npc.missions.filter((mission) => !isMissionDone(currentWorld.id, mission.id)).length;
  if (pending > 0) {
    const bob = animationsOn() ? Math.sin(time * 3 + npc.x) * 2.5 : 0;
    const bx = point.x;
    const by = point.y - height - 12 + bob;
    ctx.save();
    ctx.fillStyle = '#ffc857';
    ctx.strokeStyle = '#2a2036';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx, by, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3a2708';
    ctx.font = '700 14px "Pixelify Sans", "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', bx, by + 1);
    ctx.restore();
  }

  const labelY = point.y - height - (pending > 0 ? 34 : 9);
  drawNameplate(npc.shortName, point.x, labelY);
}

function drawNameplate(text, x, y) {
  const fontSize = view.scale > 1.4 ? 13 : 11;
  ctx.save();
  ctx.font = `700 ${fontSize}px "Pixelify Sans", "Nunito", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const width = ctx.measureText(text).width + 14;
  const height = fontSize + 8;
  const left = x - width / 2;
  const top = y - height;
  ctx.fillStyle = 'rgba(28, 22, 40, 0.78)';
  ctx.strokeStyle = 'rgba(255, 240, 210, 0.32)';
  ctx.lineWidth = 1;
  roundRect(left, top, width, height, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff6e0';
  ctx.fillText(text, x, top + height / 2 + 0.5);
  ctx.restore();
}

function roundRect(x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawShard(shard) {
  if (shardsFor().includes(shard.id)) return;
  const bob = animationsOn() ? Math.sin(time * 2.2 + shard.phase) * 5 : 0;
  const point = toScreen(shard.x, shard.y - 26 + bob);
  const radius = 10 * clamp(view.scale, 0.9, 1.8);

  ctx.save();
  const glow = ctx.createRadialGradient(point.x, point.y, 1, point.x, point.y, radius * 3.2);
  glow.addColorStop(0, 'rgba(168, 232, 255, 0.55)');
  glow.addColorStop(0.45, 'rgba(143, 211, 255, 0.22)');
  glow.addColorStop(1, 'rgba(143, 211, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(point.x, point.y, radius * 3.2, 0, Math.PI * 2);
  ctx.fill();

  const gradient = ctx.createLinearGradient(point.x, point.y - radius * 1.6, point.x, point.y + radius * 1.6);
  gradient.addColorStop(0, '#efffff');
  gradient.addColorStop(0.5, '#8fd3ff');
  gradient.addColorStop(1, '#2f8f83');
  ctx.fillStyle = gradient;
  ctx.strokeStyle = '#173c40';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(point.x, point.y - radius * 1.6);
  ctx.lineTo(point.x + radius, point.y);
  ctx.lineTo(point.x, point.y + radius * 1.6);
  ctx.lineTo(point.x - radius, point.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,.8)';
  ctx.lineWidth = 1;
  const sparkle = Math.sin(time * 3 + shard.phase) * 2;
  ctx.beginPath();
  ctx.moveTo(point.x - radius * 0.5, point.y - radius * 0.9);
  ctx.lineTo(point.x + radius * 0.1 + sparkle, point.y - radius * 0.2);
  ctx.stroke();
  ctx.restore();
}

function drawPortal() {
  const boss = layout.boss;
  const point = toScreen(boss.x, boss.y);
  const img = imageFor(layout.portal);
  const cleared = bossDefeated();
  const ready = allMissionsDone();
  const pulse = animationsOn() ? 0.5 + Math.sin(time * 2.4) * 0.5 : 0.6;
  const radius = 68 * view.scale;
  ctx.save();
  const glow = ctx.createRadialGradient(point.x, point.y - 40, 6, point.x, point.y - 40, radius);
  glow.addColorStop(0, ready && !cleared ? `rgba(255, 200, 87, ${0.4 + pulse * 0.3})` : 'rgba(140, 120, 180, 0.22)');
  glow.addColorStop(1, 'rgba(255, 200, 87, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(point.x, point.y - 40, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (img) {
    const width = img.naturalWidth * 0.68 * view.scale;
    const height = img.naturalHeight * 0.68 * view.scale;
    ctx.save();
    ctx.globalAlpha = cleared ? 0.55 : ready ? 1 : 0.65;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, point.x - width / 2, point.y - height, width, height);
    ctx.restore();
  } else {
    drawShadow(point.x, point.y - 2, 40 * view.scale);
    ctx.save();
    ctx.fillStyle = ready ? '#ffc857' : '#6a5a7a';
    ctx.strokeStyle = '#2a2036';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(point.x, point.y - 40 * view.scale, 34 * view.scale, 54 * view.scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (!ready && !cleared) {
    ctx.save();
    ctx.fillStyle = 'rgba(28, 22, 40, 0.78)';
    ctx.strokeStyle = 'rgba(255, 240, 210, 0.4)';
    ctx.lineWidth = 1.5;
    const width = 30;
    const x = point.x - width / 2;
    const y = point.y - 72 * view.scale;
    roundRect(x, y, width, width, 7);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ffe4a1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(point.x, y + 12, 6, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#ffe4a1';
    ctx.fillRect(x + 7, y + 14, width - 14, 11);
    ctx.restore();
  }
}

function drawProp(prop) {
  const img = imageFor(prop.src);
  if (!img) return;
  const point = toScreen(prop.x, prop.y);
  const width = img.naturalWidth * (prop.scale || 1) * view.scale;
  const height = img.naturalHeight * (prop.scale || 1) * view.scale;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, Math.round(point.x - width / 2), Math.round(point.y - height), Math.round(width), Math.round(height));
  ctx.restore();
}

function drawBossLabel() {
  const boss = layout.boss;
  const point = toScreen(boss.x, boss.y - 110 * 0.8);
  const cleared = bossDefeated();
  const ready = allMissionsDone();
  const text = cleared ? 'Gate cleared' : ready ? 'Boss gate · open' : 'Boss gate · sealed';
  ctx.save();
  ctx.font = `700 ${view.scale > 1.4 ? 13 : 11}px "Pixelify Sans", "Nunito", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const width = ctx.measureText(text).width + 18;
  const height = 22;
  const left = point.x - width / 2;
  const top = point.y - height;
  ctx.fillStyle = cleared ? 'rgba(31, 58, 42, .88)' : ready ? 'rgba(70, 45, 20, .9)' : 'rgba(28, 22, 40, .84)';
  ctx.strokeStyle = cleared ? '#8fd3a0' : ready ? '#ffc857' : 'rgba(255, 240, 210, .34)';
  ctx.lineWidth = 1.5;
  roundRect(left, top, width, height, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff6e0';
  ctx.fillText(text, point.x, top + height / 2 + 0.5);
  ctx.restore();
}

function drawInteractionRing() {
  if (!nearest || movementBlocked()) return;
  const point = toScreen(nearest.x, nearest.y);
  const pulse = animationsOn() ? 0.4 + Math.sin(time * 4) * 0.18 : 0.4;
  ctx.save();
  ctx.strokeStyle = `rgba(255, 216, 120, ${pulse})`;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.ellipse(point.x, point.y - 2, 26 * view.scale, 10 * view.scale, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawDungeonVault() {
  if (!layout?.chest) return;
  const scale = view.scale;
  const origin = toScreen(530, 138);
  const width = 220 * scale;
  const height = 196 * scale;
  const radius = width / 2;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(origin.x, origin.y + height);
  ctx.lineTo(origin.x, origin.y + radius);
  ctx.arc(origin.x + width / 2, origin.y + radius, radius, Math.PI, 0);
  ctx.lineTo(origin.x + width, origin.y + height);
  ctx.closePath();
  const recess = ctx.createLinearGradient(0, origin.y, 0, origin.y + height);
  recess.addColorStop(0, 'rgba(8, 6, 13, 0.82)');
  recess.addColorStop(1, 'rgba(19, 14, 28, 0.62)');
  ctx.fillStyle = recess;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 200, 87, 0.22)';
  ctx.lineWidth = 2 * scale;
  ctx.stroke();

  /* Stone altar under the chest so the relic reads as raised, not floating. */
  const altar = toScreen(590, 288);
  ctx.fillStyle = '#2c2438';
  ctx.fillRect(altar.x, altar.y - 70 * scale, 100 * scale, 70 * scale);
  ctx.fillStyle = '#3b3149';
  ctx.fillRect(altar.x + 5 * scale, altar.y - 66 * scale, 90 * scale, 8 * scale);
  ctx.fillStyle = 'rgba(255, 200, 87, 0.16)';
  ctx.fillRect(altar.x + 16 * scale, altar.y - 44 * scale, 68 * scale, 5 * scale);
  ctx.fillStyle = 'rgba(10, 8, 16, 0.45)';
  ctx.fillRect(altar.x, altar.y - 6 * scale, 100 * scale, 6 * scale);

  /* Rune marks carved into the vault arch. */
  ctx.strokeStyle = 'rgba(255, 200, 87, 0.42)';
  ctx.lineWidth = 1.5 * scale;
  for (const [rx, ry] of [[568, 206], [712, 206]]) {
    ctx.beginPath();
    ctx.arc(rx * scale - renderCam.x, ry * scale - renderCam.y, 5 * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rx * scale - renderCam.x, ry * scale - renderCam.y - 10 * scale);
    ctx.lineTo(rx * scale - renderCam.x + 5 * scale, ry * scale - renderCam.y);
    ctx.lineTo(rx * scale - renderCam.x, ry * scale - renderCam.y + 10 * scale);
    ctx.lineTo(rx * scale - renderCam.x - 5 * scale, ry * scale - renderCam.y);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function drawDungeonWalls() {
  if (scene.mode !== 'dungeon' || !layout) return;
  ctx.save();
  for (const wall of layout.solids) {
    const point = toScreen(wall.x, wall.y);
    const width = wall.w * view.scale;
    const height = wall.h * view.scale;
    if (point.x + width < -60 || point.x > view.w + 60) continue;
    ctx.fillStyle = 'rgba(24, 19, 34, 0.94)';
    ctx.fillRect(point.x, point.y, width, height);
    ctx.fillStyle = 'rgba(255, 240, 210, 0.07)';
    ctx.fillRect(point.x, point.y, width, Math.min(7, height));
    ctx.strokeStyle = 'rgba(10, 8, 16, 0.55)';
    ctx.lineWidth = 1;
    for (let y = point.y + 24; y < point.y + height; y += 34) {
      ctx.beginPath();
      ctx.moveTo(point.x, y);
      ctx.lineTo(point.x + width, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(79, 122, 84, 0.28)';
    for (let x = point.x + 12; x < point.x + width; x += 46) {
      ctx.beginPath();
      ctx.ellipse(x, point.y + height - 2, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawDungeonEntrance() {
  if (!layout?.dungeonEntrance || scene.mode !== 'overworld') return;
  const entrance = layout.dungeonEntrance;
  const point = toScreen(entrance.x, entrance.y);
  const img = imageFor(DUNGEON_ENTRANCE);
  const cleared = Boolean(getDungeonRecord(currentWorld.id).clearedAt);
  const pulse = animationsOn() ? 0.5 + Math.sin(time * 2.4) * 0.5 : 0.6;
  ctx.save();
  const glow = ctx.createRadialGradient(point.x, point.y - 26 * view.scale, 4, point.x, point.y - 26 * view.scale, 86 * view.scale);
  glow.addColorStop(0, cleared ? 'rgba(143, 211, 255, 0.26)' : `rgba(255, 200, 87, ${0.2 + pulse * 0.16})`);
  glow.addColorStop(1, 'rgba(255, 200, 87, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(point.x, point.y - 26 * view.scale, 86 * view.scale, 0, Math.PI * 2);
  ctx.fill();
  if (img) {
    const width = img.naturalWidth * 1.05 * view.scale;
    const height = img.naturalHeight * 1.05 * view.scale;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, Math.round(point.x - width / 2), Math.round(point.y - height), Math.round(width), Math.round(height));
  } else {
    drawShadow(point.x, point.y - 2, 28 * view.scale);
    ctx.fillStyle = '#241d31';
    ctx.fillRect(point.x - 28 * view.scale, point.y - 54 * view.scale, 56 * view.scale, 54 * view.scale);
  }
  ctx.restore();
  drawNameplate(cleared ? 'Dungeon · cleared' : 'Dungeon entrance', point.x, point.y - 106 * view.scale);
  if (!cleared) {
    const bob = animationsOn() ? Math.sin(time * 3) * 2.5 : 0;
    ctx.save();
    ctx.fillStyle = '#ffc857';
    ctx.strokeStyle = '#2a2036';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(point.x, point.y - 96 * view.scale + bob, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3a2708';
    ctx.font = '700 13px "Pixelify Sans", "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', point.x, point.y - 95 * view.scale + bob);
    ctx.restore();
  }
}

function drawMonster(monster) {
  if (!monster || (monster.defeated && monster.deathTimer <= 0)) return;
  const point = toScreen(monster.x, monster.y);
  const width = SPRITE_W * 0.84 * view.scale;
  const height = SPRITE_H * 0.9 * view.scale;
  const fade = monster.defeated ? clamp(monster.deathTimer / 0.7, 0, 1) : 1;
  const bob = !monster.defeated && animationsOn() ? Math.sin(monster.phase) * 2 : 0;
  const row = monster.facing === 'left' ? 1 : monster.facing === 'right' ? 2 : monster.facing === 'up' ? 3 : 0;
  const frame = monster.defeated
    ? 1
    : monster.state === 'chase'
      ? 2 + (Math.floor(monster.phase) % 4)
      : Math.floor(monster.phase * 0.6) % 2;
  ctx.save();
  ctx.globalAlpha = fade;
  drawShadow(point.x, point.y - 2, width * 0.34);
  if (monster.hitFlash > 0) ctx.filter = 'brightness(2.1) saturate(.35)';
  drawSprite(imageFor(`/assets/characters/monster-${monster.type}.png`), frame, row, point.x, point.y + bob, width, height);
  ctx.filter = 'none';
  ctx.restore();

  if (!monster.defeated && (monster.hp < monster.maxHp || monster.state === 'chase')) {
    const barWidth = 32 * view.scale;
    const barHeight = 5 * view.scale;
    const bx = point.x - barWidth / 2;
    const by = point.y - height - 13 * view.scale;
    ctx.save();
    ctx.fillStyle = 'rgba(20, 14, 28, 0.86)';
    roundRect(bx, by, barWidth, barHeight, 2 * view.scale);
    ctx.fill();
    ctx.fillStyle = '#e8614c';
    roundRect(bx + view.scale, by + view.scale, Math.max(1, (barWidth - 2 * view.scale) * (monster.hp / monster.maxHp)), barHeight - 2 * view.scale, 1 * view.scale);
    ctx.fill();
    ctx.restore();
  }
}

function drawGate() {
  if (!layout?.gate) return;
  const gate = layout.gate;
  const point = toScreen(gate.x, gate.y);
  const scale = view.scale;
  const open = scene.gateOpen;
  const pulse = animationsOn() ? 0.5 + Math.sin(time * 2.2) * 0.5 : 0.6;
  const left = point.x - (gate.w / 2) * scale;
  const top = point.y - 74 * scale;

  ctx.save();
  if (!open) {
    const glow = ctx.createRadialGradient(point.x, point.y - 30 * scale, 4, point.x, point.y - 30 * scale, 76 * scale);
    glow.addColorStop(0, `rgba(255, 200, 87, ${0.28 + pulse * 0.22})`);
    glow.addColorStop(1, 'rgba(255, 200, 87, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(point.x, point.y - 30 * scale, 76 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = open ? '#3f5a4c' : '#3a3148';
  ctx.strokeStyle = '#1c1626';
  ctx.lineWidth = 2;
  ctx.fillRect(left, top, 16 * scale, 80 * scale);
  ctx.strokeRect(left, top, 16 * scale, 80 * scale);
  ctx.fillRect(left + (gate.w - 16) * scale, top, 16 * scale, 80 * scale);
  ctx.strokeRect(left + (gate.w - 16) * scale, top, 16 * scale, 80 * scale);
  ctx.fillRect(left, top, gate.w * scale, 14 * scale);
  ctx.strokeRect(left, top, gate.w * scale, 14 * scale);

  if (!open) {
    const barrier = ctx.createLinearGradient(left, top, left + gate.w * scale, top);
    barrier.addColorStop(0, 'rgba(255, 200, 87, 0.12)');
    barrier.addColorStop(0.5, `rgba(255, 224, 161, ${0.28 + pulse * 0.18})`);
    barrier.addColorStop(1, 'rgba(255, 200, 87, 0.12)');
    ctx.fillStyle = barrier;
    ctx.fillRect(left + 18 * scale, top + 16 * scale, (gate.w - 36) * scale, 62 * scale);

    ctx.strokeStyle = `rgba(255, 224, 161, ${0.6 + pulse * 0.35})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(point.x, point.y - 20 * scale, 16 * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(point.x, point.y - 34 * scale);
    ctx.lineTo(point.x + 8 * scale, point.y - 20 * scale);
    ctx.lineTo(point.x, point.y - 6 * scale);
    ctx.lineTo(point.x - 8 * scale, point.y - 20 * scale);
    ctx.closePath();
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(127, 224, 212, 0.22)';
    ctx.fillRect(left + 18 * scale, top + 16 * scale, (gate.w - 36) * scale, 62 * scale);
  }
  ctx.restore();
}

function drawChest() {
  if (!layout?.chest) return;
  const chest = layout.chest;
  const point = toScreen(chest.x, chest.y);
  const opened = scene.chestOpened;
  const img = imageFor(opened ? '/assets/objects/chest-open.png' : '/assets/objects/chest.png');
  const pulse = animationsOn() ? 0.5 + Math.sin(time * 3.2) * 0.5 : 0.6;
  ctx.save();
  if (!opened && scene.gateOpen) {
    const glow = ctx.createRadialGradient(point.x, point.y - 14 * view.scale, 2, point.x, point.y - 14 * view.scale, 44 * view.scale);
    glow.addColorStop(0, `rgba(255, 200, 87, ${0.24 + pulse * 0.2})`);
    glow.addColorStop(1, 'rgba(255, 200, 87, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(point.x, point.y - 14 * view.scale, 44 * view.scale, 0, Math.PI * 2);
    ctx.fill();
  }
  if (img) {
    const width = img.naturalWidth * 0.8 * view.scale;
    const height = img.naturalHeight * 0.8 * view.scale;
    ctx.globalAlpha = opened ? 0.78 : 1;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, Math.round(point.x - width / 2), Math.round(point.y - height), Math.round(width), Math.round(height));
  } else {
    ctx.fillStyle = '#8a6242';
    ctx.fillRect(point.x - 20 * view.scale, point.y - 28 * view.scale, 40 * view.scale, 28 * view.scale);
  }
  ctx.restore();
}

function drawDungeonExit() {
  if (!layout?.exit) return;
  const exit = layout.exit;
  const point = toScreen(exit.x, exit.y);
  const img = imageFor('/assets/objects/portal-teal.png');
  ctx.save();
  const glow = ctx.createRadialGradient(point.x, point.y - 22 * view.scale, 2, point.x, point.y - 22 * view.scale, 54 * view.scale);
  glow.addColorStop(0, 'rgba(127, 224, 212, 0.34)');
  glow.addColorStop(1, 'rgba(127, 224, 212, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(point.x, point.y - 22 * view.scale, 54 * view.scale, 0, Math.PI * 2);
  ctx.fill();
  if (img) {
    const width = img.naturalWidth * 0.55 * view.scale;
    const height = img.naturalHeight * 0.55 * view.scale;
    ctx.globalAlpha = 0.8;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, Math.round(point.x - width / 2), Math.round(point.y - height), Math.round(width), Math.round(height));
  }
  ctx.restore();
  drawNameplate('Exit', point.x, point.y - 100 * view.scale);
}

function drawDungeonLabels() {
  if (scene.mode !== 'dungeon' || !layout?.gate) return;
  const point = toScreen(layout.gate.x, layout.gate.y - 90 * view.scale);
  drawNameplate(scene.gateOpen ? 'Rune gate · open' : 'Rune gate · sealed', point.x, point.y);
}

function drawSlash() {
  if (!hero || hero.attackTime <= 0) return;
  const point = toScreen(hero.x, hero.y - 22 * view.scale);
  const progress = 1 - hero.attackTime / ATTACK_ACTIVE;
  const base = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }[hero.facing] || 0;
  ctx.save();
  ctx.globalAlpha = Math.max(0, 0.9 * (1 - progress));
  ctx.strokeStyle = '#fff6e0';
  ctx.lineWidth = 4 * view.scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(point.x, point.y, 34 * view.scale, base - 0.85 + progress * 0.5, base + 0.85 + progress * 0.5);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 200, 87, .8)';
  ctx.lineWidth = 2 * view.scale;
  ctx.beginPath();
  ctx.arc(point.x, point.y, 40 * view.scale, base - 0.7 + progress * 0.5, base + 0.7 + progress * 0.5);
  ctx.stroke();
  ctx.restore();
}

function draw() {
  if (!ctx) return;
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  ctx.clearRect(0, 0, view.w, view.h);

  renderCam.x = camera.x;
  renderCam.y = camera.y;
  if (shakeTime > 0 && animationsOn()) {
    renderCam.x += (Math.random() * 2 - 1) * shake;
    renderCam.y += (Math.random() * 2 - 1) * shake;
  }

  drawBackground();
  drawParticles();

  if (layout && hero) {
    const drawables = [];

    if (scene.mode === 'dungeon') {
      drawDungeonWalls();
      drawDungeonVault();
      monsters.forEach((monster) => {
        if (!monster.defeated || monster.deathTimer > 0) drawables.push({ y: monster.y, draw: () => drawMonster(monster) });
      });
      if (layout.gate) drawables.push({ y: layout.gate.y, draw: drawGate });
      if (layout.chest) drawables.push({ y: layout.chest.y, draw: drawChest });
      if (layout.exit) drawables.push({ y: layout.exit.y, draw: drawDungeonExit });
      drawables.push({ y: hero.y, draw: drawHero });
      drawables.sort((a, b) => a.y - b.y);
      drawables.forEach((drawable) => drawable.draw());
      drawDungeonLabels();
      drawInteractionRing();
      return;
    }

    layout.props.forEach((prop) => drawables.push({ y: prop.y, draw: () => drawProp(prop) }));
    layout.shards.forEach((shard) => drawables.push({ y: shard.y, draw: () => drawShard(shard) }));
    layout.npcs.forEach((npc) => drawables.push({ y: npc.y, draw: () => drawNpc(npc) }));
    monsters.forEach((monster) => {
      if (!monster.defeated || monster.deathTimer > 0) drawables.push({ y: monster.y, draw: () => drawMonster(monster) });
    });
    if (layout.dungeonEntrance) drawables.push({ y: layout.dungeonEntrance.y, draw: drawDungeonEntrance });
    if (layout.boss) drawables.push({ y: layout.boss.y, draw: drawPortal });
    drawables.push({ y: hero.y, draw: drawHero });
    drawables.sort((a, b) => a.y - b.y);
    drawables.forEach((drawable) => drawable.draw());

    drawBossLabel();
    drawInteractionRing();
  }
}

/* ---------------------------------------------------------------- saving */
function saveNow(force = false) {
  if (!currentWorld || !hero) return;
  if (scene.mode === 'dungeon') return; // Dungeon coordinates must never overwrite the overworld save.
  const moved = Math.hypot(hero.x - lastSaved.x, hero.y - lastSaved.y);
  if (!force && moved < 4) return;
  setPosition(currentWorld.id, { x: Math.round(hero.x), y: Math.round(hero.y), facing: hero.facing });
  lastSaved = { x: hero.x, y: hero.y };
}

setInterval(() => saveNow(), 1400);
window.addEventListener('pagehide', () => saveNow(true));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    saveNow(true);
  } else {
    lastFrame = performance.now();
  }
});
window.addEventListener('beforeunload', () => saveNow(true));

/* ---------------------------------------------------------------- interaction */
function interact() {
  if (dialogue.open) {
    advanceDialogue();
    return;
  }
  if (anyModalOpen()) return;
  unlockAudio();
  const target = findNearestInteractable();
  if (!target) {
    playSound('click');
    return;
  }
  if (target.kind === 'npc') talkTo(target.npc);
  else if (target.kind === 'boss') openBossDialogue();
  else if (target.kind === 'dungeon-entrance') openDungeonPrompt(target.dungeon);
  else if (target.kind === 'rune-gate') openRuneGate();
  else if (target.kind === 'dungeon-chest') openDungeonChest();
  else if (target.kind === 'dungeon-exit') openDungeonExit();
}

/* ---------------------------------------------------------------- loop */
function loop(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
  lastFrame = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

/* ---------------------------------------------------------------- subscribe + start */
subscribe(({ type }) => {
  if (['change', 'mission-complete', 'boss-defeated', 'challenge-complete', 'shard-collected', 'profile-update', 'save-imported', 'progress-reset'].includes(type)) {
    renderHUD();
  }
});

window.addEventListener('resize', resize);
if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(() => resize()).observe(stage);
}

function resolveInitialWorld() {
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('world');
  const requested = WORLDS.find((world) => world.id === requestedId);
  if (requested) {
    if (isWorldUnlocked(requested.id)) return requested;
    requestedLockedWorld = requested;
  }
  const storedId = getState().position?.worldId;
  const stored = WORLDS.find((world) => world.id === storedId && isWorldUnlocked(world.id));
  if (stored) return stored;
  const currentId = getCurrentWorldId();
  return WORLDS.find((world) => world.id === currentId) || WORLDS[0];
}

/* ---------------------------------------------------------------- test hooks */
function renderGameToText() {
  if (!currentWorld || !hero) return 'adventure: loading';
  const lines = [
    `mode: ${scene.mode}`,
    `world: ${currentWorld.name}`,
    `hero: x=${Math.round(hero.x)} y=${Math.round(hero.y)} hp=${hero.hp}/${hero.maxHp} facing=${hero.facing}`,
    `monsters: ${monsters.filter((monster) => !monster.defeated).map((monster) => `${monster.id}@${Math.round(monster.x)},${Math.round(monster.y)} hp=${monster.hp}`).join(' | ') || 'none'}`,
    `nearest: ${nearest ? `${nearest.kind} — ${nearest.label}` : 'none'}`,
    `prompt: ${promptEl.hidden ? 'hidden' : promptLabel.textContent}`,
  ];
  if (scene.mode === 'dungeon' && scene.dungeon) {
    lines.push(`dungeon: ${scene.dungeon.name} gate=${scene.gateOpen ? 'open' : 'sealed'} chest=${scene.chestOpened ? 'open' : 'sealed'} foes=${dungeonMonstersRemaining()}`);
  }
  lines.push(`tracker: ${trackerBody.textContent.replace(/\s+/g, ' ').trim()}`);
  return lines.join('\n');
}

window.render_game_to_text = renderGameToText;
window.advanceTime = (ms) => {
  const total = Math.min(20000, Math.max(0, Number(ms) || 0)) / 1000;
  let elapsed = 0;
  while (elapsed < total) {
    const step = Math.min(1 / 60, total - elapsed);
    update(step);
    elapsed += step;
  }
  draw();
  return renderGameToText();
};

/* Query-string-only helpers for automated playtests. They are inert during
   normal play and never replace the real challenge checks. */
if (new URLSearchParams(window.location.search).has('qa')) {
  window.__adventureDebug = {
    hero: () => ({ x: hero?.x, y: hero?.y, hp: hero?.hp, mode: scene.mode }),
    monsters: () => monsters.map((monster) => ({
      id: monster.id, type: monster.type, x: monster.x, y: monster.y, hp: monster.hp, defeated: monster.defeated,
    })),
    teleport: (x, y) => {
      if (!hero) return;
      hero.x = Number(x) || hero.x;
      hero.y = Number(y) || hero.y;
      updateCamera(0, true);
      updatePrompt();
      draw();
    },
    attack: () => attack(),
    interact: () => interact(),
  };
}

async function start() {
  fillIcons();
  if (!ctx) {
    loadingScreen.hidden = true;
    errorScreen.hidden = false;
    return;
  }

  resize();
  const initialWorld = resolveInitialWorld();
  trackerCollapsed = window.matchMedia('(max-width: 760px)').matches;
  await loadWorld(initialWorld.id, { initial: true });
  requestAnimationFrame((now) => {
    lastFrame = now;
    loop(now);
  });

  if (requestedLockedWorld) {
    setTimeout(() => openLockedWorldNotice(requestedLockedWorld), 650);
  }
}

start();
