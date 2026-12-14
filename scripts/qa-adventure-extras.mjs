import puppeteer from 'puppeteer-core';

const STORAGE_KEY = 'js-adventure.save.v1';
const errors = [];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function baseSave() {
  const now = new Date().toISOString();
  return {
    version: '1.0.0', createdAt: now, updatedAt: now,
    profile: { name: 'QA Hero', avatar: 'hero', title: '' },
    xp: 480, coins: 120,
    streak: { count: 2, lastVisit: null, days: [] },
    currentWorld: 'starter-village', position: null,
    lessons: {}, challenges: {}, missions: {},
    worlds: {
      'starter-village': { visited: true, bossDefeated: false, completedAt: null, collectibles: [], missions: {} },
      'number-mountains': { visited: true, bossDefeated: false, completedAt: null, collectibles: [], missions: {} },
    },
    achievements: {},
    settings: { sound: false, music: false, animations: false, theme: 'auto', text: 'md' },
    stats: { runs: 1, lessonsCompleted: 0, practiceCompleted: 0, challengesCompleted: 0, missionsCompleted: 0, bossesDefeated: 0, hintsUsed: 0, coinsEarned: 120, xpEarned: 480, collectibles: 0, codeLines: 0, quizCorrect: 0, visitedPages: [] },
    daily: { date: null, quests: [] }, onboarding: { done: true }, activity: [],
  };
}

function watch(page) {
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(`console: ${msg.text()}`); });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
}

async function waitGame(page) {
  await page.waitForSelector('[data-loading][hidden]', { timeout: 20000 });
  await sleep(250);
}

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-gpu', '--window-size=1440,900'] });
const context = await browser.createBrowserContext();
const page = await context.newPage();
await page.setViewport({ width: 1440, height: 900 });
watch(page);
await page.evaluateOnNewDocument((key, save) => {
  if (window.top !== window) return;
  try {
    if (sessionStorage.getItem('__qa_seeded__')) return;
    sessionStorage.setItem('__qa_seeded__', '1');
    localStorage.setItem(key, JSON.stringify(save));
  } catch {}
}, STORAGE_KEY, baseSave());
await page.goto('http://localhost:5173/adventure.html?world=starter-village', { waitUntil: 'domcontentloaded' });
await waitGame(page);

/* shard collection */
await page.keyboard.down('ArrowLeft');
await sleep(2300);
await page.keyboard.up('ArrowLeft');
await sleep(1700);
const shard = await page.evaluate(() => {
  const save = JSON.parse(localStorage.getItem('js-adventure.save.v1'));
  return {
    collectibles: save.worlds['starter-village'].collectibles,
    xp: save.xp,
    coins: save.coins,
    hud: document.querySelector('[data-hud-shards]')?.textContent,
    toast: document.querySelector('.toast')?.innerText.trim() || null,
  };
});
console.log('SHARD', JSON.stringify(shard, null, 2));
await page.screenshot({ path: '/tmp/opencode/adventure-shard.png' });

/* travel via map modal */
await page.click('[data-open-map]');
await page.waitForSelector('.modal-layer .travel-grid', { timeout: 5000 });
const travelState = await page.evaluate(() => ({
  cards: [...document.querySelectorAll('.travel-card')].map((card) => ({ label: card.querySelector('strong')?.textContent, disabled: card.disabled, current: card.classList.contains('is-current') })),
}));
console.log('TRAVEL-CARDS', JSON.stringify(travelState, null, 2));
const target = await page.evaluateHandle(() => [...document.querySelectorAll('.travel-card')].find((card) => /Number Mountains/.test(card.innerText)));
await target.asElement().click();
await page.waitForFunction(() => document.querySelector('[data-hud-world]')?.textContent === 'Number Mountains', { timeout: 10000 });
await waitGame(page);
console.log('TRAVEL', await page.evaluate(() => ({ world: document.querySelector('[data-hud-world]')?.textContent, url: location.search, modal: Boolean(document.querySelector('.modal-layer')) })));

/* lesson picker */
await page.click('[data-open-lessons]');
await page.waitForSelector('.modal-layer .lesson-picker', { timeout: 5000 });
const lessons = await page.evaluate(() => ({
  count: document.querySelectorAll('.lesson-pick').length,
  hrefs: [...document.querySelectorAll('.lesson-pick')].map((a) => a.getAttribute('href')),
  titles: [...document.querySelectorAll('.lesson-pick strong')].map((node) => node.textContent),
}));
console.log('LESSONS', JSON.stringify(lessons, null, 2));
await page.keyboard.press('Escape');
await sleep(300);
await context.close();

/* locked world deep link */
const lockedContext = await browser.createBrowserContext();
const lockedPage = await lockedContext.newPage();
await lockedPage.setViewport({ width: 1440, height: 900 });
watch(lockedPage);
await lockedPage.evaluateOnNewDocument((key, save) => {
  if (window.top !== window) return;
  try {
    if (sessionStorage.getItem('__qa_seeded__')) return;
    sessionStorage.setItem('__qa_seeded__', '1');
    localStorage.setItem(key, JSON.stringify(save));
  } catch {}
}, STORAGE_KEY, baseSave());
await lockedPage.goto('http://localhost:5173/adventure.html?world=logic-forest', { waitUntil: 'domcontentloaded' });
await waitGame(lockedPage);
await lockedPage.waitForSelector('.modal-layer', { timeout: 5000 });
const locked = await lockedPage.evaluate(() => ({
  world: document.querySelector('[data-hud-world]')?.textContent,
  title: document.querySelector('.modal-layer .modal-title')?.textContent || document.querySelector('.modal-layer h2')?.textContent,
  modalText: document.querySelector('.modal-layer')?.innerText.slice(0, 220),
}));
console.log('LOCKED', JSON.stringify(locked, null, 2));
await lockedPage.screenshot({ path: '/tmp/opencode/adventure-locked.png' });
await lockedContext.close();

console.log('ERRORS', JSON.stringify(errors, null, 2));
await browser.close();
