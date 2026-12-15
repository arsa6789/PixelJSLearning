import puppeteer from 'puppeteer-core';
import worldsData from '../src/data/worlds.json' assert { type: 'json' };
import { DUNGEONS } from '../src/data/dungeons.js';

const WORLDS = worldsData.worlds;

const BASE = process.env.QA_BASE || 'http://localhost:5173';
const now = new Date().toISOString();
const worlds = {};
for (const world of WORLDS) worlds[world.id] = { visited: true, bossDefeated: false, collectibles: [], missions: {} };
const save = {
  version: '1.0.0', createdAt: now, updatedAt: now,
  profile: { name: 'QA Hero', avatar: 'hero', title: '' },
  xp: 0, coins: 0,
  streak: { count: 1, lastVisit: now.slice(0, 10), days: [] },
  currentWorld: 'starter-village',
  position: null,
  lessons: {}, challenges: {}, missions: {}, worlds, achievements: {},
  settings: { sound: false, music: false, animations: false, theme: 'light', text: 'md' },
  stats: {
    runs: 0, lessonsCompleted: 0, practiceCompleted: 0, challengesCompleted: 0,
    missionsCompleted: 0, bossesDefeated: 0, monstersDefeated: 0, dungeonsCleared: 0,
    dungeonChests: 0, dungeonVisits: 0, hintsUsed: 0, coinsEarned: 0,
    xpEarned: 0, collectibles: 0, codeLines: 0, quizCorrect: 0, visitedPages: [],
  },
  daily: { date: null, quests: [] }, onboarding: { done: true }, activity: [],
};
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
const errors = [];
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
page.on('pageerror', (err) => errors.push(err.message));
await page.evaluateOnNewDocument((data) => { try { localStorage.setItem('js-adventure.save.v1', JSON.stringify(data)); } catch (error) {} }, save);

for (const world of WORLDS) {
  const dungeon = DUNGEONS[world.id];
  await page.goto(`${BASE}/adventure.html?qa=1&world=${world.id}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof window.render_game_to_text === 'function', { timeout: 15000 }).catch(() => {});
  await new Promise((resolve) => setTimeout(resolve, 700));
  await page.evaluate((spot) => window.__adventureDebug?.teleport(spot.x + 70, spot.y - 4), dungeon.entrance);
  await page.evaluate(() => window.advanceTime(250));
  const text = await page.evaluate(() => window.render_game_to_text());
  const ok = text.includes('dungeon-entrance');
  console.log(`${world.id}: ${ok ? 'reachable prompt' : 'NO PROMPT'} — ${text.split('\n').find((line) => line.startsWith('nearest'))}`);
  await page.screenshot({ path: `/tmp/opencode/world-${world.number}-${world.id}.png` });
}
console.log('errors', errors);
await browser.close();
