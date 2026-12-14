import { storage } from './storage.js';
import {
  APP_VERSION,
  DAILY_POOL,
  LEVELS,
  REWARDS,
  STORAGE_KEY,
  levelFromXP,
  levelTitle,
} from './config.js';
import { addDays, dayDiff, seededRandom, shuffle, todayKey } from './utils.js';
import worldsData from '../../data/worlds.json';

export const WORLDS = worldsData.worlds;

const listeners = new Set();
let lastKnownLevel = 1;

function nowIso() {
  return new Date().toISOString();
}

function defaultState() {
  return {
    version: APP_VERSION,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    profile: { name: 'Adventurer', avatar: 'hero', title: '' },
    xp: 0,
    coins: 0,
    streak: { count: 0, lastVisit: null, days: [] },
    currentWorld: 'starter-village',
    position: null,
    lessons: {},
    challenges: {},
    missions: {},
    worlds: {},
    achievements: {},
    settings: {
      sound: true,
      music: false,
      animations: true,
      theme: 'auto',
      text: 'md',
    },
    stats: {
      runs: 0,
      lessonsCompleted: 0,
      practiceCompleted: 0,
      challengesCompleted: 0,
      missionsCompleted: 0,
      bossesDefeated: 0,
      monstersDefeated: 0,
      dungeonsCleared: 0,
      dungeonChests: 0,
      dungeonVisits: 0,
      hintsUsed: 0,
      coinsEarned: 0,
      xpEarned: 0,
      collectibles: 0,
      codeLines: 0,
      quizCorrect: 0,
      visitedPages: [],
    },
    daily: { date: null, quests: [] },
    onboarding: { done: false },
    activity: [],
  };
}

function mergeDeep(base, patch) {
  if (!patch || typeof patch !== 'object') return base;
  const out = Array.isArray(base) ? [...base] : { ...base };
  for (const [key, value] of Object.entries(patch)) {
    if (value && typeof value === 'object' && !Array.isArray(value) && base?.[key] && typeof base[key] === 'object' && !Array.isArray(base[key])) {
      out[key] = mergeDeep(base[key], value);
    } else if (value !== undefined) {
      out[key] = value;
    }
  }
  return out;
}

function loadState() {
  const stored = storage.get(STORAGE_KEY, null);
  if (!stored || typeof stored !== 'object') return defaultState();
  return mergeDeep(defaultState(), stored);
}

let state = loadState();
lastKnownLevel = levelFromXP(state.xp).level;

function emit(type, detail = {}) {
  for (const fn of listeners) {
    try {
      fn({ type, detail, state });
    } catch (err) {
      console.error('[state listener]', err);
    }
  }
}

function persist() {
  state.updatedAt = nowIso();
  storage.set(STORAGE_KEY, state);
}

function commit(type, detail = {}) {
  persist();
  emit('change', { source: type, ...detail });
  if (type) emit(type, detail);
  const level = levelFromXP(state.xp).level;
  if (level > lastKnownLevel) {
    lastKnownLevel = level;
    emit('levelup', { level, title: levelTitle(level) });
  }
}

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function save() {
  persist();
}

/* --------------------------------------------------------------- helpers */
function grantXP(amount) {
  const value = Math.max(0, Math.round(amount));
  state.xp += value;
  state.stats.xpEarned += value;
  return value;
}

function grantCoins(amount) {
  const value = Math.max(0, Math.round(amount));
  state.coins += value;
  state.stats.coinsEarned += value;
  return value;
}

function pushActivity(kind, title, detail = '') {
  state.activity.unshift({ kind, title, detail, at: nowIso() });
  state.activity = state.activity.slice(0, 16);
}

function getWorldRef(worldId) {
  if (!state.worlds[worldId]) {
    state.worlds[worldId] = {
      visited: false,
      bossDefeated: false,
      completedAt: null,
      collectibles: [],
      missions: {},
      monsters: {},
      dungeon: {},
    };
  }
  const world = state.worlds[worldId];
  if (!world.monsters || typeof world.monsters !== 'object') world.monsters = {};
  if (!world.dungeon || typeof world.dungeon !== 'object') world.dungeon = {};
  return world;
}

function missionKey(worldId, missionId) {
  return `${worldId}:${missionId}`;
}

function worldMeta(worldId) {
  return WORLDS.find((w) => w.id === worldId) || WORLDS[0];
}

/* --------------------------------------------------------------- daily */
function dailySeed(date) {
  let h = 2166136261;
  for (let i = 0; i < date.length; i++) {
    h ^= date.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeDaily(date) {
  const rnd = seededRandom(dailySeed(date));
  const pool = shuffle(DAILY_POOL, rnd);
  const picks = [];
  const usedTypes = new Set();
  for (const quest of pool) {
    if (picks.length >= 3) break;
    if (usedTypes.has(quest.type)) continue;
    usedTypes.add(quest.type);
    picks.push({ ...quest, progress: 0, claimed: false });
  }
  while (picks.length < 3) {
    const q = pool[picks.length];
    picks.push({ ...q, progress: 0, claimed: false });
  }
  return { date, quests: picks };
}

function progressQuests(type, amount = 1) {
  if (!state.daily?.quests?.length) return [];
  const completed = [];
  for (const quest of state.daily.quests) {
    if (quest.type === type && !quest.claimed) {
      quest.progress = Math.min(quest.target, (quest.progress || 0) + amount);
      if (quest.progress >= quest.target && !quest.claimed) {
        quest.claimed = true;
        grantXP(quest.xp || REWARDS.daily);
        grantCoins(REWARDS.coins.daily);
        completed.push(quest);
      }
    }
  }
  return completed;
}

function ensureDaily(today) {
  if (!state.daily || state.daily.date !== today) {
    state.daily = makeDaily(today);
  }
}

/* --------------------------------------------------------------- init */
export function initState() {
  const today = todayKey();
  let changed = false;

  if (state.streak.lastVisit !== today) {
    if (state.streak.lastVisit && dayDiff(state.streak.lastVisit, today) === 1) {
      state.streak.count = (state.streak.count || 0) + 1;
    } else {
      state.streak.count = 1;
    }
    state.streak.lastVisit = today;
    state.streak.days = [...new Set([...(state.streak.days || []), today])].slice(-60);
    changed = true;
  }
  if (state.daily.date !== today) {
    ensureDaily(today);
    changed = true;
  }
  if (changed) persist();
  emit('change', { source: 'init' });
  return state;
}

/* --------------------------------------------------------------- profile */
export function updateProfile(patch) {
  state.profile = { ...state.profile, ...patch };
  if (typeof state.profile.name === 'string') state.profile.name = state.profile.name.trim().slice(0, 24) || 'Adventurer';
  commit('profile-update', { profile: state.profile });
}

export function completeOnboarding(name, avatar) {
  if (name) state.profile.name = String(name).trim().slice(0, 24) || 'Adventurer';
  if (avatar) state.profile.avatar = avatar;
  state.onboarding.done = true;
  commit('onboarding-complete');
}

export function updateSettings(patch) {
  state.settings = { ...state.settings, ...patch };
  commit('settings-update', { settings: state.settings });
}

export function markPageVisited(page) {
  if (!state.stats.visitedPages.includes(page)) {
    state.stats.visitedPages.push(page);
    persist();
  }
}

/* --------------------------------------------------------------- learning */
export function completeLesson(lesson, { quizCorrect = false, xp = REWARDS.lesson } = {}) {
  const id = typeof lesson === 'string' ? lesson : lesson.id;
  const wasDone = Boolean(state.lessons[id]?.completedAt);
  const record = state.lessons[id] || {};
  record.completedAt ||= nowIso();
  record.quizCorrect ||= quizCorrect;
  record.attempts = (record.attempts || 0) + 1;
  state.lessons[id] = record;

  let quests = [];
  let leveled = false;
  if (!wasDone) {
    grantXP(xp);
    grantCoins(REWARDS.coins.lesson);
    state.stats.lessonsCompleted += 1;
    if (quizCorrect) state.stats.quizCorrect += 1;
    pushActivity('lesson', 'Completed a lesson', typeof lesson === 'string' ? lesson : lesson.title || '');
    quests = progressQuests('lesson');
    leveled = levelFromXP(state.xp).level > lastKnownLevel;
  }
  commit('lesson-complete', { lessonId: id, firstTime: !wasDone, xp: wasDone ? 0 : xp });
  emit('quests-complete', { quests });
  return { firstTime: !wasDone, leveled, quests };
}

export function markQuizPassed(lessonId) {
  state.lessons[lessonId] = state.lessons[lessonId] || {};
  if (!state.lessons[lessonId].quizCorrect) {
    state.lessons[lessonId].quizCorrect = true;
    state.stats.quizCorrect += 1;
    grantXP(REWARDS.quiz);
    commit('quiz-complete', { lessonId });
  }
}

export function recordRun({ code = '', success = true, challengeId = null, silent = false } = {}) {
  state.stats.runs += 1;
  if (success) state.stats.codeLines += String(code).split('\n').length;
  if (challengeId) {
    state.challenges[challengeId] = state.challenges[challengeId] || { attempts: 0, completedAt: null };
    state.challenges[challengeId].attempts = (state.challenges[challengeId].attempts || 0) + 1;
    state.challenges[challengeId].lastRunAt = nowIso();
  }
  const quests = success ? progressQuests('run') : [];
  if (!silent) {
    persist();
    emit('run-recorded', { success, quests });
    emit('quests-complete', { quests });
  }
  return quests;
}

export function startChallenge(challengeId) {
  state.challenges[challengeId] = state.challenges[challengeId] || { attempts: 0, completedAt: null };
  persist();
}

export function completeChallenge(challenge) {
  const id = typeof challenge === 'string' ? challenge : challenge.id;
  const meta = typeof challenge === 'string' ? { id } : challenge;
  const wasDone = Boolean(state.challenges[id]?.completedAt);
  state.challenges[id] = state.challenges[id] || { attempts: 0 };
  state.challenges[id].completedAt ||= nowIso();

  let quests = [];
  if (!wasDone) {
    grantXP(meta.xp ?? REWARDS.practice);
    grantCoins(meta.coins ?? REWARDS.coins.practice);
    state.stats.challengesCompleted += 1;
    if (meta.kind === 'practice') state.stats.practiceCompleted += 1;
    pushActivity('challenge', 'Solved a challenge', meta.title || id);
    quests = progressQuests(meta.kind === 'practice' ? 'practice' : 'challenge');
  }
  commit('challenge-complete', { challengeId: id, firstTime: !wasDone, xp: wasDone ? 0 : meta.xp });
  emit('quests-complete', { quests });
  return { firstTime: !wasDone, quests };
}

export function useHint(challengeId) {
  state.stats.hintsUsed += 1;
  state.challenges[challengeId] = state.challenges[challengeId] || { attempts: 0, completedAt: null };
  state.challenges[challengeId].hintsUsed = (state.challenges[challengeId].hintsUsed || 0) + 1;
  persist();
}

/* --------------------------------------------------------------- adventure */
export function startMission(worldId, missionId) {
  const key = missionKey(worldId, missionId);
  if (state.missions[key]?.status === 'done') return;
  if (!state.missions[key]) {
    state.missions[key] = { status: 'active', startedAt: nowIso() };
    commit('mission-started', { worldId, missionId });
  }
}

export function completeMission(worldId, missionId, mission = {}) {
  const key = missionKey(worldId, missionId);
  const wasDone = state.missions[key]?.status === 'done';
  state.missions[key] = { ...(state.missions[key] || {}), status: 'done', completedAt: nowIso() };
  let quests = [];
  if (!wasDone) {
    grantXP(mission.xp || REWARDS.mission);
    grantCoins(REWARDS.coins.mission);
    state.stats.missionsCompleted += 1;
    pushActivity('mission', 'Completed a mission', mission.title || missionId);
    quests = progressQuests('mission');
  }
  commit('mission-complete', { worldId, missionId, firstTime: !wasDone });
  emit('quests-complete', { quests });
  return { firstTime: !wasDone };
}

export function visitWorld(worldId) {
  const world = getWorldRef(worldId);
  world.visited = true;
  state.currentWorld = worldId;
  commit('world-visited', { worldId });
}

export function setPosition(worldId, position) {
  state.position = { worldId, ...position };
  persist();
}

export function collectShard(worldId, shardId) {
  const world = getWorldRef(worldId);
  if (world.collectibles.includes(shardId)) return { firstTime: false };
  world.collectibles.push(shardId);
  grantXP(REWARDS.collectible);
  grantCoins(REWARDS.coins.collectible);
  state.stats.collectibles += 1;
  pushActivity('collect', 'Found a code shard', worldMeta(worldId).name);
  const quests = progressQuests('collect');
  commit('shard-collected', { worldId, shardId });
  emit('quests-complete', { quests });
  return { firstTime: true };
}

export function defeatBoss(worldId, boss = {}) {
  const world = getWorldRef(worldId);
  if (world.bossDefeated) return { firstTime: false };
  world.bossDefeated = true;
  world.completedAt = nowIso();
  state.stats.bossesDefeated += 1;
  grantXP(boss.xp || REWARDS.boss);
  grantCoins(REWARDS.coins.boss);
  grantXP(REWARDS.world);
  grantCoins(REWARDS.coins.world);
  pushActivity('boss', 'Defeated a world boss', boss.name || worldMeta(worldId).name);
  const quests = progressQuests('challenge');
  const next = WORLDS.find((w) => w.number === worldMeta(worldId).number + 1);
  commit('boss-defeated', { worldId, nextWorldId: next?.id || null });
  emit('world-complete', { worldId, nextWorldId: next?.id || null, nextWorld: next || null });
  emit('quests-complete', { quests });
  return { firstTime: true, nextWorld: next || null };
}

/* --------------------------------------------------------------- monsters & dungeons */
export function isMonsterDefeated(worldId, monsterId) {
  return Boolean(getWorldRef(worldId).monsters[monsterId]?.defeatedAt);
}

export function monsterDefeats(worldId) {
  return Object.values(getWorldRef(worldId).monsters || {}).filter((record) => record.defeatedAt).length;
}

export function defeatMonster(worldId, monsterId, { name = 'A monster', type = 'slime', xp = 10, coins = 4 } = {}) {
  const world = getWorldRef(worldId);
  if (world.monsters[monsterId]?.defeatedAt) return { firstTime: false };
  world.monsters[monsterId] = { defeatedAt: nowIso(), type };
  state.stats.monstersDefeated += 1;
  grantXP(xp);
  grantCoins(coins);
  pushActivity('monster', `Quieted ${name}`, worldMeta(worldId).name);
  commit('monster-defeated', { worldId, monsterId, name, xp, coins });
  return { firstTime: true, xp, coins };
}

export function getDungeonRecord(worldId) {
  const dungeon = getWorldRef(worldId).dungeon || {};
  return {
    visits: dungeon.visits || 0,
    runeSolvedAt: dungeon.runeSolvedAt || null,
    chestOpenedAt: dungeon.chestOpenedAt || null,
    clearedAt: dungeon.clearedAt || null,
    relic: dungeon.relic || null,
  };
}

export function visitDungeon(worldId, dungeonId) {
  const world = getWorldRef(worldId);
  world.dungeon ||= {};
  world.dungeon.visits = (world.dungeon.visits || 0) + 1;
  state.stats.dungeonVisits += 1;
  pushActivity('dungeon', 'Entered a dungeon', dungeonId);
  commit('dungeon-entered', { worldId, dungeonId });
}

export function solveDungeonRune(worldId, dungeonId) {
  const world = getWorldRef(worldId);
  world.dungeon ||= {};
  if (world.dungeon.runeSolvedAt) return { firstTime: false };
  world.dungeon.runeSolvedAt = nowIso();
  pushActivity('rune', 'Solved a dungeon rune', dungeonId);
  commit('dungeon-rune-solved', { worldId, dungeonId });
  return { firstTime: true };
}

export function claimDungeonChest(worldId, { dungeonId = '', name = 'Dungeon vault', xp = 60, coins = 30, relic = null } = {}) {
  const world = getWorldRef(worldId);
  world.dungeon ||= {};
  if (world.dungeon.chestOpenedAt) return { firstTime: false };
  const stamp = nowIso();
  world.dungeon.chestOpenedAt = stamp;
  world.dungeon.clearedAt = stamp;
  if (relic) world.dungeon.relic = relic;
  state.stats.dungeonChests += 1;
  state.stats.dungeonsCleared += 1;
  grantXP(xp);
  grantCoins(coins);
  pushActivity('dungeon', 'Cleared a dungeon', dungeonId || name);
  const quests = progressQuests('challenge');
  commit('dungeon-cleared', { worldId, dungeonId, relic });
  emit('quests-complete', { quests });
  return { firstTime: true, xp, coins, relic };
}

/* --------------------------------------------------------------- achievements */
export function unlockAchievement(id, { xp = REWARDS.achievement, coins = REWARDS.coins.achievement } = {}) {
  if (!id || state.achievements[id]?.unlockedAt) return false;
  state.achievements[id] = { unlockedAt: nowIso(), seen: false };
  grantXP(xp);
  grantCoins(coins);
  pushActivity('achievement', 'Unlocked an achievement', id);
  commit('achievement-unlocked', { achievementId: id });
  return true;
}

export function markAchievementSeen(id) {
  if (state.achievements[id]) {
    state.achievements[id].seen = true;
    persist();
  }
}

/* --------------------------------------------------------------- derived */
export function isWorldUnlocked(worldId) {
  const world = WORLDS.find((w) => w.id === worldId);
  if (!world) return false;
  if (world.number === 1) return true;
  if (state.worlds[worldId]?.visited || state.worlds[worldId]?.bossDefeated) return true;
  const prev = WORLDS.find((w) => w.number === world.number - 1);
  return Boolean(prev && state.worlds[prev.id]?.bossDefeated);
}

export function getUnlockRequirement(worldId) {
  const world = WORLDS.find((w) => w.id === worldId);
  if (!world || world.number === 1) return null;
  const prev = WORLDS.find((w) => w.number === world.number - 1);
  return prev ? { world: prev, condition: `Defeat ${prev.boss?.name || 'the boss'} in ${prev.name}` } : null;
}

export function getCurrentWorldId() {
  const unlocked = WORLDS.filter((w) => isWorldUnlocked(w.id));
  const unfinished = unlocked.find((w) => !state.worlds[w.id]?.bossDefeated);
  return unfinished?.id || unlocked[unlocked.length - 1]?.id || WORLDS[0].id;
}

export function getWorldProgress(worldId) {
  const world = WORLDS.find((w) => w.id === worldId);
  if (!world) return { percent: 0, lessons: 0, missions: 0, boss: 0, total: 1, collected: 0 };
  const lessons = world.lessons || [];
  const missions = world.missions || [];
  const total = lessons.length + missions.length + 1;
  const lessonsDone = lessons.filter((l) => state.lessons[l]?.completedAt).length;
  const missionsDone = missions.filter((m) => state.missions[missionKey(worldId, m.id)]?.status === 'done').length;
  const bossDone = state.worlds[worldId]?.bossDefeated ? 1 : 0;
  return {
    percent: Math.round(((lessonsDone + missionsDone + bossDone) / Math.max(1, total)) * 100),
    lessons: lessonsDone,
    lessonTotal: lessons.length,
    missions: missionsDone,
    missionTotal: missions.length,
    boss: bossDone,
    total,
    collected: (state.worlds[worldId]?.collectibles || []).length,
  };
}

export function getOverallProgress() {
  const lessonTotal = WORLDS.reduce((n, w) => n + (w.lessons?.length || 0), 0);
  const lessonDone = WORLDS.reduce((n, w) => n + (w.lessons || []).filter((l) => state.lessons[l]?.completedAt).length, 0);
  const missionTotal = WORLDS.reduce((n, w) => n + (w.missions?.length || 0), 0);
  const missionDone = WORLDS.reduce((n, w) => n + (w.missions || []).filter((m) => state.missions[missionKey(w.id, m.id)]?.status === 'done').length, 0);
  const bossDone = WORLDS.filter((w) => state.worlds[w.id]?.bossDefeated).length;
  const total = lessonTotal + missionTotal + WORLDS.length;
  const done = lessonDone + missionDone + bossDone;
  return { percent: Math.round((done / Math.max(1, total)) * 100), done, total, lessonDone, lessonTotal, missionDone, missionTotal, bossDone };
}

export function getLessonDoneCount() {
  return Object.values(state.lessons).filter((l) => l.completedAt).length;
}

export function isLessonDone(id) {
  return Boolean(state.lessons[id]?.completedAt);
}

export function isChallengeDone(id) {
  return Boolean(state.challenges[id]?.completedAt);
}

export function isMissionDone(worldId, missionId) {
  return state.missions[missionKey(worldId, missionId)]?.status === 'done';
}

export function getStreakDayKeys(count = 14) {
  const today = todayKey();
  return Array.from({ length: count }, (_, i) => {
    const key = addDays(today, -(count - 1 - i));
    return { key, done: state.streak.days.includes(key), today: key === today };
  });
}

/* --------------------------------------------------------------- reset/export */
export function exportSave() {
  return JSON.stringify({ ...state, exportedAt: nowIso(), app: 'javascript-adventure' }, null, 2);
}

export function importSave(data) {
  if (!data || typeof data !== 'object') throw new Error('Invalid save data.');
  const merged = mergeDeep(defaultState(), data);
  merged.version = APP_VERSION;
  merged.updatedAt = nowIso();
  state = merged;
  lastKnownLevel = levelFromXP(state.xp).level;
  ensureDaily(todayKey());
  commit('save-imported');
  return state;
}

export function resetProgress() {
  state = defaultState();
  ensureDaily(todayKey());
  state.streak.count = 1;
  state.streak.lastVisit = todayKey();
  state.streak.days = [todayKey()];
  lastKnownLevel = 1;
  persist();
  emit('change', { source: 'reset' });
  emit('progress-reset', {});
  return state;
}

export { levelFromXP, LEVELS, REWARDS };
