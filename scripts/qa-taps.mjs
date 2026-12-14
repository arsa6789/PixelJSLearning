import puppeteer from 'puppeteer-core';

const BASE = 'http://localhost:5173';
const STORAGE_KEY = 'js-adventure.save.v1';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const now = new Date().toISOString();
const save = {
  version: '1.0.0', profile: { name: 'QA Hero', avatar: 'hero' }, xp: 940, coins: 210,
  currentWorld: 'starter-village', position: null, lessons: {}, challenges: {}, missions: {},
  worlds: { 'starter-village': { visited: true, bossDefeated: false, collectibles: [], missions: {} } },
  achievements: {}, settings: { sound: false, animations: false }, stats: { runs: 4, visitedPages: [] },
  daily: { date: null, quests: [] }, onboarding: { done: true }, activity: [],
};
const routes = ['/index.html', '/worlds.html', '/lesson.html?lesson=w1-hello', '/playground.html', '/challenges.html', '/achievements.html', '/profile.html', '/glossary.html', '/settings.html'];
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-gpu'] });
const context = await browser.createBrowserContext();
const page = await context.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.evaluateOnNewDocument((key, data) => {
  if (window.top !== window) return;
  try { if (!sessionStorage.getItem('__qa_seed__')) { sessionStorage.setItem('__qa_seed__', '1'); localStorage.setItem(key, JSON.stringify(data)); } } catch {}
}, STORAGE_KEY, save);
for (const path of routes) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelector('#site-header')?.children.length > 0).catch(() => {});
  if (path.includes('adventure')) await page.waitForSelector('[data-loading][hidden]', { timeout: 20000 });
  await page.evaluate(() => document.fonts?.ready);
  await sleep(500);
  const small = await page.evaluate(() => [...document.querySelectorAll('button, a.btn')].map((node) => {
    const rect = node.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0 || rect.height >= 32) return null;
    return {
      tag: node.tagName,
      cls: node.className?.toString().slice(0, 60),
      text: node.innerText.replace(/\s+/g, ' ').trim().slice(0, 40),
      w: Math.round(rect.width),
      h: Math.round(rect.height),
      data: JSON.stringify(node.dataset).slice(0, 100),
    };
  }).filter(Boolean));
  console.log(`\n===== ${path} (${small.length})`);
  for (const s of small.slice(0, 15)) console.log(JSON.stringify(s));
}
await browser.close();
