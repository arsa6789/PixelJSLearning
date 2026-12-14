import achievementData from '../../data/achievements.json';
import { levelFromXP } from './config.js';
import { getState, isChallengeDone, isLessonDone, unlockAchievement, WORLDS } from './state.js';

export const ACHIEVEMENTS = achievementData.achievements;
export const ACHIEVEMENT_MAP = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));

function allLessons() {
  return WORLDS.flatMap((w) => w.lessons || []);
}

function evaluate(condition, state) {
  if (!condition) return false;
  switch (condition.type) {
    case 'stat':
      return Number(state.stats?.[condition.key] || 0) >= Number(condition.value || 0);
    case 'challenges': {
      const ids = condition.ids || [];
      const done = ids.filter((id) => isChallengeDone(id)).length;
      return condition.all === false ? done > 0 : done === ids.length && ids.length > 0;
    }
    case 'lessons': {
      if (condition.ids) {
        const done = condition.ids.filter((id) => isLessonDone(id)).length;
        return done === condition.ids.length;
      }
      const total = allLessons().filter((id) => isLessonDone(id)).length;
      return total >= Number(condition.count || 0);
    }
    case 'world': {
      return Boolean(state.worlds?.[condition.id]?.bossDefeated);
    }
    case 'streak':
      return Number(state.streak?.count || 0) >= Number(condition.value || 0);
    case 'level':
      return levelFromXP(state.xp || 0).level >= Number(condition.value || 0);
    case 'collectibles':
      return Number(state.stats?.collectibles || 0) >= Number(condition.value || 0);
    case 'any':
      return (condition.conditions || []).some((c) => evaluate(c, state));
    case 'all':
      return (condition.conditions || []).every((c) => evaluate(c, state));
    default:
      return false;
  }
}

export function isUnlocked(id) {
  return Boolean(getState().achievements?.[id]?.unlockedAt);
}

export function checkAchievements() {
  const state = getState();
  const unlocked = [];
  for (const achievement of ACHIEVEMENTS) {
    if (state.achievements?.[achievement.id]?.unlockedAt) continue;
    if (evaluate(achievement.condition, state)) {
      const first = unlockAchievement(achievement.id, { xp: achievement.xp || 20 });
      if (first) unlocked.push(achievement);
    }
  }
  return unlocked;
}

export function achievementProgress(achievement) {
  const state = getState();
  const c = achievement.condition || {};
  switch (c.type) {
    case 'stat': {
      const current = Math.min(Number(c.value || 0), Number(state.stats?.[c.key] || 0));
      return { current, target: Number(c.value || 0), label: `${current} / ${c.value}` };
    }
    case 'challenges': {
      const ids = c.ids || [];
      const done = ids.filter(isChallengeDone).length;
      return { current: done, target: ids.length, label: `${done} / ${ids.length} challenges` };
    }
    case 'lessons': {
      if (c.ids) {
        const done = c.ids.filter(isLessonDone).length;
        return { current: done, target: c.ids.length, label: `${done} / ${c.ids.length} lessons` };
      }
      const total = allLessons().filter(isLessonDone).length;
      return { current: Math.min(total, c.count), target: c.count, label: `${Math.min(total, c.count)} / ${c.count} lessons` };
    }
    case 'world':
      return { current: state.worlds?.[c.id]?.bossDefeated ? 1 : 0, target: 1, label: state.worlds?.[c.id]?.bossDefeated ? 'Complete' : 'Boss not defeated' };
    case 'streak':
      return { current: Math.min(state.streak?.count || 0, c.value), target: c.value, label: `${Math.min(state.streak?.count || 0, c.value)} / ${c.value} days` };
    case 'level': {
      const level = levelFromXP(state.xp || 0).level;
      return { current: Math.min(level, c.value), target: c.value, label: `Level ${Math.min(level, c.value)} / ${c.value}` };
    }
    case 'collectibles':
      return { current: Math.min(state.stats?.collectibles || 0, c.value), target: c.value, label: `${Math.min(state.stats?.collectibles || 0, c.value)} / ${c.value} shards` };
    case 'any':
      return { current: evaluate(c, state) ? 1 : 0, target: 1, label: evaluate(c, state) ? 'Complete' : 'Not yet' };
    default:
      return { current: 0, target: 1, label: 'Hidden' };
  }
}

export function achievementStatus(id) {
  const achievement = ACHIEVEMENT_MAP[id];
  if (!achievement) return { achievement: null, unlocked: false, progress: null };
  return { achievement, unlocked: isUnlocked(id), progress: achievementProgress(achievement) };
}

export function completedAchievementCount() {
  return ACHIEVEMENTS.filter((a) => isUnlocked(a.id)).length;
}
