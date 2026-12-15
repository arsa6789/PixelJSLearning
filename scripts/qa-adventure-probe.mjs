import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const BASE = process.env.QA_BASE || 'http://localhost:5173';
const now = new Date().toISOString();
const save = {
  version: '1.0.0', createdAt: now, updatedAt: now,
  profile: { name: 'QA Hero', avatar: 'hero', title: '' },
  xp: 940, coins: 210,
  streak: { count: 3, lastVisit: now.slice(0, 10), days: [] },
  currentWorld: 'starter-village',
  position: { worldId: 'starter-village', x: 610, y: 640, facing: 'down' },
  lessons: {}, challenges: {}, missions: {},
  worlds: {},
  achievements: {},
  settings: { sound: false, music: false, animations: false, theme: 'light', text: 'md' },
  stats: {
    runs: 4, lessonsCompleted: 0, practiceCompleted: 0, challengesCompleted: 0,
    missionsCompleted: 0, bossesDefeated: 0, monstersDefeated: 0, dungeonsCleared: 0,
    dungeonChests: 0, dungeonVisits: 0, hintsUsed: 0, coinsEarned: 210,
    xpEarned: 940, collectibles: 0, codeLines: 18, quizCorrect: 0, visitedPages: [],
  },
  daily: { date: null, quests: [] }, onboarding: { done: true }, activity: [],
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
const errors = [];
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
page.on('pageerror', (err) => errors.push(err.message));
await page.evaluateOnNewDocument((data) => {
  localStorage.setItem('js-adventure.save.v1', JSON.stringify(data));
}, save);
await page.goto(`${BASE}/adventure.html?qa=1&world=starter-village`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => typeof window.render_game_to_text === 'function', { timeout: 15000 });
await sleep(900);
console.log('--- initial ---');
console.log(await page.evaluate(() => window.render_game_to_text()));
console.log('--- debug monsters ---');
console.log(await page.evaluate(() => window.__adventureDebug.monsters()));

// Walk left toward the dungeon entrance.
await page.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' })));
await page.evaluate(() => window.advanceTime(2400));
await page.evaluate(() => document.dispatchEvent(new KeyboardEvent('keyup', { key: 'a' })));
console.log('--- after walking left ---');
console.log(await page.evaluate(() => window.render_game_to_text()));
await page.screenshot({ path: '/tmp/opencode/adventure-dungeon-walk.png' });

console.log('--- monsters after approach ---');
console.log(await page.evaluate(() => window.__adventureDebug.monsters()));
console.log('--- errors ---', errors);
await browser.close();
