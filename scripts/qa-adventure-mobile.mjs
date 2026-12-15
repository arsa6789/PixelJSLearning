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
  lessons: {}, challenges: {}, missions: {}, worlds: {}, achievements: {},
  settings: { sound: false, music: false, animations: true, theme: 'light', text: 'md' },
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
const width = Number(process.env.QW || 390);
const height = Number(process.env.QH || 844);
await page.setViewport({ width, height, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.evaluateOnNewDocument((data) => { try { localStorage.setItem('js-adventure.save.v1', JSON.stringify(data)); } catch (error) {} }, save);
const errors = [];
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
page.on('pageerror', (err) => errors.push(err.message));
await page.goto(`${BASE}/adventure.html?qa=1&world=starter-village`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => typeof window.render_game_to_text === 'function', { timeout: 15000 });
await new Promise((resolve) => setTimeout(resolve, 900));
const layout = await page.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
  hearts: document.querySelector('[data-hud-hearts]')?.getBoundingClientRect().toJSON(),
  attack: document.querySelector('[data-attack]')?.getBoundingClientRect().toJSON(),
  act: document.querySelector('[data-action]')?.getBoundingClientRect().toJSON(),
  stats: document.querySelector('.game-stats')?.getBoundingClientRect().toJSON(),
  toolbar: document.querySelector('.game-toolbar')?.getBoundingClientRect().toJSON(),
  top: document.querySelector('.game-top')?.getBoundingClientRect().toJSON(),
}));
console.log(JSON.stringify(layout, null, 2));
console.log(await page.evaluate(() => window.render_game_to_text()));
await page.screenshot({ path: '/tmp/opencode/adventure-mobile.png', fullPage: false });
console.log('errors', errors);
await browser.close();
