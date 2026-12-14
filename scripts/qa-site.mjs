import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const BASE = process.env.QA_BASE || 'http://localhost:5173';
const STORAGE_KEY = 'js-adventure.save.v1';
const axeSource = fs.readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const now = new Date().toISOString();
const seededSave = {
  version: '1.0.0', createdAt: now, updatedAt: now,
  profile: { name: 'QA Hero', avatar: 'hero', title: '' },
  xp: 940, coins: 210,
  streak: { count: 3, lastVisit: now.slice(0, 10), days: [] },
  currentWorld: 'starter-village',
  position: { worldId: 'starter-village', x: 600, y: 610, facing: 'down' },
  lessons: { 'w1-hello': { completedAt: now }, 'w1-variables': { completedAt: now } },
  challenges: { 'w1-alert': { completedAt: now, attempts: 1 } },
  missions: { 'starter-village:w1-message': { status: 'done', startedAt: now, completedAt: now } },
  worlds: {
    'starter-village': { visited: true, bossDefeated: false, collectibles: ['starter-village-shard-1'], missions: {} },
    'number-mountains': { visited: true, bossDefeated: false, collectibles: [], missions: {} },
  },
  achievements: { 'first-line': { unlockedAt: now } },
  settings: { sound: false, music: false, animations: false, theme: process.env.QA_THEME || 'auto', text: 'md' },
  stats: {
    runs: 4, lessonsCompleted: 2, practiceCompleted: 1, challengesCompleted: 1,
    missionsCompleted: 1, bossesDefeated: 0, hintsUsed: 0, coinsEarned: 210,
    xpEarned: 940, collectibles: 1, codeLines: 18, quizCorrect: 3,
    visitedPages: ['index', 'worlds', 'lesson', 'playground', 'challenges', 'achievements', 'profile', 'glossary', 'settings', 'adventure'],
  },
  daily: { date: null, quests: [] }, onboarding: { done: true }, activity: [],
};

const routes = [
  { id: 'index', path: '/index.html' },
  { id: 'worlds', path: '/worlds.html' },
  { id: 'adventure', path: '/adventure.html?world=starter-village' },
  { id: 'lesson', path: '/lesson.html?lesson=w1-hello' },
  { id: 'lesson-world', path: '/lesson.html?world=starter-village' },
  { id: 'playground', path: '/playground.html' },
  { id: 'challenges', path: '/challenges.html' },
  { id: 'challenge-deep', path: '/challenges.html?challenge=w1-alert' },
  { id: 'achievements', path: '/achievements.html' },
  { id: 'profile', path: '/profile.html' },
  { id: 'glossary', path: '/glossary.html' },
  { id: 'glossary-deep', path: '/glossary.html?term=variable' },
  { id: 'settings', path: '/settings.html' },
  { id: 'settings-accessibility', path: '/settings.html#accessibility' },
];

const errors = [];
const results = [];
const links = new Map();
let browser;

async function makePage(context) {
  const page = await context.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push({ page: page.url(), kind: 'console', text: msg.text() });
  });
  page.on('pageerror', (err) => errors.push({ page: page.url(), kind: 'pageerror', text: err.message }));
  page.on('response', (response) => {
    if (response.url().startsWith(BASE) && response.status() >= 400) {
      errors.push({ page: page.url(), kind: `HTTP ${response.status()}`, text: response.url() });
    }
  });
  return page;
}

async function load(page, path) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForFunction(() => document.querySelector('#site-header')?.children.length > 0, { timeout: 10000 }).catch(() => {});
  if (path.includes('adventure.html')) {
    await page.waitForSelector('[data-loading][hidden]', { timeout: 20000 });
  }
  await page.evaluate(() => document.fonts?.ready);
  await sleep(700);
}

browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-gpu', '--window-size=1440,900'] });
const context = await browser.createBrowserContext();
const page = await makePage(context);
await page.evaluateOnNewDocument((key, data) => {
  if (window.top !== window) return;
  try {
    if (sessionStorage.getItem('__qa_seed__')) return;
    sessionStorage.setItem('__qa_seed__', '1');
    localStorage.setItem(key, JSON.stringify(data));
  } catch {}
}, STORAGE_KEY, seededSave);

for (const route of routes) {
  await load(page, route.path);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await sleep(250);
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(150);

  const audit = await page.evaluate(async () => {
    const images = [...document.images];
    const brokenImages = images.filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.currentSrc || img.src);
    const h1s = document.querySelectorAll('h1');
    const headerLinks = document.querySelectorAll('#site-header a').length;
    const internal = [...document.querySelectorAll('a[href]')]
      .map((a) => a.getAttribute('href'))
      .filter((href) => href && href.startsWith('/') && !href.startsWith('//'));
    return {
      title: document.title,
      h1: h1s.length,
      h1Text: h1s[0]?.textContent?.trim() || '',
      headerLinks,
      brokenImages,
      internal: [...new Set(internal)],
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      bodyText: document.body.innerText.slice(0, 60).replace(/\s+/g, ' '),
      canvas: Boolean(document.querySelector('canvas')),
      editor: Boolean(document.querySelector('.editor-textarea, textarea')),
    };
  });

  await page.evaluate(axeSource);
  const axe = await page.evaluate(async () => {
    const report = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      resultTypes: ['violations'],
    });
    return report.violations.map((v) => ({
      id: v.id, impact: v.impact, help: v.help,
      nodes: v.nodes.slice(0, 3).map((n) => ({ target: n.target.join(' '), summary: n.failureSummary?.split('\n')[0] })),
      count: v.nodes.length,
    }));
  });

  audit.internal.forEach((href) => links.set(href, route.id));
  const serious = axe.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  results.push({
    route: route.id,
    path: route.path,
    ...audit,
    axeCount: axe.length,
    axe: axe.map((v) => `${v.impact}:${v.id}(${v.count})`),
    seriousAxe: serious,
  });
  console.log(`PAGE ${route.id} ${JSON.stringify({ title: audit.title, h1: audit.h1, headerLinks: audit.headerLinks, images: audit.brokenImages.length, overflow: audit.overflow, axe: axe.map((v) => `${v.impact}:${v.id}(${v.count})`), serious: serious.length })}`);
}

/* ------------------------------------------------------------- mobile audit */
const mobile = await makePage(context);
await mobile.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const mobileResults = [];
for (const route of routes.filter((r) => !['settings-accessibility', 'challenge-deep', 'glossary-deep', 'lesson-world'].includes(r.id))) {
  await load(mobile, route.path);
  await sleep(200);
  const info = await mobile.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    h1: document.querySelectorAll('h1').length,
    tapTargets: [...document.querySelectorAll('button, a.btn')].filter((node) => {
      const rect = node.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && rect.height < 32;
    }).length,
  }));
  mobileResults.push({ route: route.id, ...info });
}

/* ------------------------------------------------------------- link check */
const linkChecks = [];
for (const href of links.keys()) {
  const url = `${BASE}${href}`;
  let status = 0;
  try {
    const response = await fetch(url, { redirect: 'follow' });
    status = response.status;
  } catch (err) {
    status = -1;
  }
  linkChecks.push({ href, status, ok: status === 200 });
}

/* ------------------------------------------------------------- summary */
const broken = linkChecks.filter((l) => !l.ok);
const serious = results.flatMap((r) => r.seriousAxe.map((v) => ({ route: r.route, ...v })));
console.log('\nSUMMARY');
console.log('ROUTES', results.length);
console.log('MOBILE-OVERFLOW', JSON.stringify(mobileResults.filter((r) => r.overflow > 0)));
console.log('MOBILE-SMALL-TAPS', JSON.stringify(mobileResults.filter((r) => r.tapTargets > 0).map((r) => [r.route, r.tapTargets])));
console.log('BROKEN-IMAGES', JSON.stringify(results.filter((r) => r.brokenImages.length).map((r) => [r.route, r.brokenImages])));
console.log('UNIQUE-INTERNAL-LINKS', linkChecks.length);
console.log('BROKEN-LINKS', JSON.stringify(broken));
console.log('AXE-TOTAL', JSON.stringify(results.map((r) => [r.route, r.axe])));
console.log('AXE-SERIOUS', JSON.stringify(serious, null, 2));
console.log('ERRORS', JSON.stringify(errors, null, 2));

fs.writeFileSync('/tmp/opencode/site-audit.json', JSON.stringify({ results, mobileResults, linkChecks, errors }, null, 2));
await browser.close();
