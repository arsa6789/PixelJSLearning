export const APP_NAME = 'JavaScript Adventure';
export const APP_VERSION = 1;
export const STORAGE_KEY = 'js-adventure.save.v1';
export const SESSION_KEY = 'js-adventure.session';

export const REWARDS = {
  lesson: 20,
  practice: 10,
  quiz: 5,
  mission: 50,
  boss: 100,
  world: 250,
  collectible: 5,
  daily: 15,
  achievement: 20,
  coins: {
    lesson: 10,
    practice: 5,
    mission: 25,
    boss: 50,
    world: 100,
    collectible: 2,
    daily: 10,
    achievement: 15,
  },
};

/** Level thresholds. L2 = 100 XP, then each level needs 30 more XP than the last. */
export const LEVELS = (() => {
  const arr = [0];
  let need = 100;
  while (arr.length < 100) {
    arr.push(arr[arr.length - 1] + need);
    need += 30;
  }
  return arr;
})();

export const LEVEL_TITLES = [
  { min: 1, title: 'Curious Explorer' },
  { min: 3, title: 'Village Apprentice' },
  { min: 5, title: 'Logic Scout' },
  { min: 7, title: 'Loop Ranger' },
  { min: 9, title: 'Function Adept' },
  { min: 11, title: 'DOM Architect' },
  { min: 13, title: 'Object Scholar' },
  { min: 15, title: 'JavaScript Hero' },
  { min: 20, title: 'Legend of the Realm' },
];

export function levelFromXP(xp = 0) {
  let level = 1;
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i]) level = i + 1;
    else break;
  }
  const base = LEVELS[level - 1] || 0;
  const next = LEVELS[level] ?? LEVELS[LEVELS.length - 1] + 1000;
  const into = xp - base;
  const needed = Math.max(1, next - base);
  return {
    level,
    base,
    next,
    into,
    needed,
    progress: Math.min(100, Math.round((into / needed) * 100)),
    title: levelTitle(level),
  };
}

export function levelTitle(level = 1) {
  let title = LEVEL_TITLES[0].title;
  for (const t of LEVEL_TITLES) if (level >= t.min) title = t.title;
  return title;
}

export const DIFFICULTIES = ['beginner', 'easy', 'intermediate', 'advanced'];

export const DIFFICULTY_LABELS = {
  beginner: 'Beginner',
  easy: 'Easy',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const AVATARS = [
  { id: 'hero', name: 'The Adventurer', sprite: 'hero' },
  { id: 'professor', name: 'Professor Byte', sprite: 'npc-professor', frame: 0 },
  { id: 'guide', name: 'Guide Rowan', sprite: 'npc-guide', frame: 0 },
  { id: 'merchant', name: 'Array Merchant', sprite: 'npc-merchant', frame: 0 },
  { id: 'wizard', name: 'Function Wizard', sprite: 'npc-wizard', frame: 0 },
  { id: 'guardian', name: 'Loop Guardian', sprite: 'npc-guardian', frame: 0 },
  { id: 'engineer', name: 'DOM Engineer', sprite: 'npc-engineer', frame: 0 },
  { id: 'villager', name: 'Ellie the Villager', sprite: 'npc-villager', frame: 0 },
];

export const NPC_NAMES = {
  professor: 'Professor Byte',
  guide: 'Guide Rowan',
  merchant: 'Mira the Array Merchant',
  guardian: 'The Loop Guardian',
  wizard: 'The Function Wizard',
  engineer: 'Bolt the DOM Engineer',
  boss: 'The Broken Messenger',
  villager: 'Ellie',
  smith: 'Bram the Smith',
};

export const DAILY_POOL = [
  { id: 'daily-lesson', icon: 'book', title: 'One small lesson', desc: 'Finish any lesson today.', type: 'lesson', target: 1, xp: 15 },
  { id: 'daily-run', icon: 'terminal', title: 'Warm up the console', desc: 'Run code 3 times.', type: 'run', target: 3, xp: 15 },
  { id: 'daily-challenge', icon: 'target', title: 'Take a challenge', desc: 'Complete any coding challenge.', type: 'challenge', target: 1, xp: 20 },
  { id: 'daily-shard', icon: 'sparkle', title: 'Shard hunter', desc: 'Collect 2 code shards in an adventure.', type: 'collect', target: 2, xp: 15 },
  { id: 'daily-mission', icon: 'flag', title: 'Help someone', desc: 'Complete a story mission.', type: 'mission', target: 1, xp: 20 },
  { id: 'daily-practice', icon: 'sword', title: 'Practice makes power', desc: 'Finish 2 practice exercises.', type: 'practice', target: 2, xp: 15 },
];

export const TOPIC_ICONS = {
  variables: 'box',
  strings: 'scroll',
  numbers: 'zap',
  loops: 'repeat',
  conditions: 'braces',
  arrays: 'list',
  functions: 'wand',
  events: 'mouse',
  dom: 'layers',
  objects: 'box',
  browser: 'globe',
  validation: 'shield',
  errors: 'bug',
  alerts: 'bell',
  syntax: 'code',
  mission: 'flag',
};

export const KEYBOARD_HINTS = {
  interact: 'E',
  menu: 'Esc',
  move: 'WASD / Arrows',
  run: 'Shift',
  jump: 'Space',
};
