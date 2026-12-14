import puppeteer from 'puppeteer-core';

const STORAGE_KEY = 'js-adventure.save.v1';
const errors = [];
const WORLD_IDS = [
  'starter-village', 'number-mountains', 'logic-forest', 'array-ocean', 'looping-desert',
  'function-kingdom', 'event-city', 'dom-castle', 'object-academy', 'final-realm',
];
const WORLD_NAMES = [
  'Starter Village', 'Number Mountains', 'Logic Forest', 'Array Ocean', 'Looping Desert',
  'Function Kingdom', 'Event City', 'DOM Castle', 'Object Academy', 'Final Developer Realm',
];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function seedSave({ allVisited = false, missionsDone = false } = {}) {
  const now = new Date().toISOString();
  const worlds = {};
  WORLD_IDS.forEach((id, index) => {
    worlds[id] = {
      visited: allVisited || index === 0,
      bossDefeated: false,
      completedAt: null,
      collectibles: index === 0 ? ['starter-village-shard-1'] : [],
      missions: {},
    };
  });
  const missions = missionsDone
    ? Object.fromEntries(['w1-message', 'w1-inventory', 'w1-numbers'].map((id) => [
        `starter-village:${id}`,
        { status: 'done', startedAt: now, completedAt: now },
      ]))
    : {};
  return {
    version: '1.0.0', createdAt: now, updatedAt: now,
    profile: { name: 'QA Hero', avatar: 'hero', title: '' },
    xp: 480, coins: 120,
    streak: { count: 2, lastVisit: now.slice(0, 10), days: [] },
    currentWorld: 'starter-village', position: null,
    lessons: {}, challenges: {}, missions, worlds, achievements: {},
    settings: { sound: false, music: false, animations: false, theme: 'auto', text: 'md' },
    stats: {
      runs: 1, lessonsCompleted: 0, practiceCompleted: 0, challengesCompleted: 0,
      missionsCompleted: missionsDone ? 3 : 0, bossesDefeated: 0, hintsUsed: 0,
      coinsEarned: 120, xpEarned: 480, collectibles: 0, codeLines: 0, quizCorrect: 0,
      visitedPages: ['adventure'],
    },
    daily: { date: null, quests: [] }, onboarding: { done: true }, activity: [],
  };
}

function watch(page, label) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`${label} console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`${label} pageerror: ${err.message}`));
}

async function waitForGame(page) {
  await page.waitForSelector('[data-loading][hidden]', { timeout: 20000 });
  await sleep(250);
}

async function seededPage(context, save, viewport = { width: 1440, height: 900, deviceScaleFactor: 1 }) {
  const page = await context.newPage();
  await page.setViewport(viewport);
  watch(page, 'game');
  await page.evaluateOnNewDocument((key, data) => {
    /* Child iframes (the code sandbox) have an opaque origin: never touch
       storage there. Only seed the first top-level document of this tab. */
    if (window.top !== window) return;
    try {
      if (sessionStorage.getItem('__qa_seeded__')) return;
      sessionStorage.setItem('__qa_seeded__', '1');
      localStorage.setItem(key, JSON.stringify(data));
    } catch (err) {
      /* A storage-restricted browser would make this test meaningless. */
    }
  }, STORAGE_KEY, save);
  await page.goto('http://localhost:5173/adventure.html?world=starter-village', { waitUntil: 'domcontentloaded' });
  await waitForGame(page);
  return page;
}

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--window-size=1440,900'],
});

/* ------------------------------------------------------------ 1. all worlds */
const worldContext = await browser.createBrowserContext();
const worldPage = await seededPage(worldContext, seedSave({ allVisited: true }));
const worldsResult = [];
for (let index = 0; index < WORLD_IDS.length; index++) {
  const id = WORLD_IDS[index];
  await worldPage.goto(`http://localhost:5173/adventure.html?world=${id}`, { waitUntil: 'domcontentloaded' });
  await waitForGame(worldPage);
  const info = await worldPage.evaluate(() => ({
    world: document.querySelector('[data-hud-world]')?.textContent,
    errorShown: !document.querySelector('[data-error]')?.hidden,
    trackerRows: document.querySelectorAll('[data-tracker-body] .quest-row').length,
    canvasVisible: getComputedStyle(document.querySelector('#game-canvas')).opacity,
  }));
  worldsResult.push({ id, expected: WORLD_NAMES[index], ...info, ok: info.world === WORLD_NAMES[index] && !info.errorShown && info.trackerRows > 0 });
  if (index === 1 || index === 9) {
    await worldPage.screenshot({ path: `/tmp/opencode/adventure-${id}.png` });
  }
}
console.log('ALL-WORLDS-OK', worldsResult.every((entry) => entry.ok), JSON.stringify(worldsResult.map((entry) => [entry.id, entry.world, entry.ok])));
await worldContext.close();

/* ------------------------------------------------------ 2. boss + unlock flow */
const bossContext = await browser.createBrowserContext();
const bossPage = await seededPage(bossContext, seedSave({ missionsDone: true }));

await bossPage.click('[data-boss-gate]');
await bossPage.waitForSelector('[data-dialogue]:not([hidden])', { timeout: 4000 });
await sleep(200);
for (let i = 0; i < 8; i++) {
  const ready = await bossPage.evaluate(() => [...document.querySelectorAll('[data-dialogue-choices] button')].some((button) => /Begin the battle/i.test(button.innerText)));
  if (ready) break;
  await bossPage.keyboard.press('e');
  await sleep(260);
}
const bossChoices = await bossPage.evaluate(() => [...document.querySelectorAll('[data-dialogue-choices] button')].map((button) => button.innerText.trim()));
console.log('BOSS-CHOICES', JSON.stringify(bossChoices));

const begin = await bossPage.evaluateHandle(() => [...document.querySelectorAll('[data-dialogue-choices] button')].find((button) => /Begin the battle/i.test(button.innerText)));
await begin.asElement().click();
await bossPage.waitForSelector('.modal-layer .challenge-player', { timeout: 10000 });
await sleep(400);
const editor = await bossPage.$('.modal-layer .editor-textarea');
await editor.click();
await bossPage.keyboard.down('Control');
await bossPage.keyboard.press('a');
await bossPage.keyboard.up('Control');
await bossPage.keyboard.type('const traveler = "Robin";\nconst message = "Greetings, " + traveler + "!";\nalert(message);');
await bossPage.click('.modal-layer .code-action--run');
await bossPage.waitForSelector('.modal-layer .challenge-result-banner', { timeout: 15000 });
const bossResult = await bossPage.evaluate(() => ({
  banner: document.querySelector('.modal-layer .challenge-result-banner')?.innerText.trim(),
  results: document.querySelector('.modal-layer .validation')?.innerText.trim(),
}));
console.log('BOSS-RESULT', JSON.stringify(bossResult, null, 2));

await bossPage.waitForSelector('.modal-layer .victory-content', { timeout: 12000 });
await sleep(500);
const victory = await bossPage.evaluate(() => ({
  heading: document.querySelector('.victory-content h2')?.textContent,
  body: document.querySelector('.victory-content p')?.textContent,
  actions: [...document.querySelectorAll('.modal-layer .modal-actions a, .modal-layer .modal-actions button')].map((node) => node.innerText.trim()),
  save: (() => { const s = JSON.parse(localStorage.getItem('js-adventure.save.v1')); return { xp: s.xp, coins: s.coins, boss: s.worlds['starter-village'].bossDefeated, completedAt: Boolean(s.worlds['starter-village'].completedAt) }; })(),
}));
console.log('VICTORY', JSON.stringify(victory, null, 2));
await bossPage.screenshot({ path: '/tmp/opencode/adventure-victory.png' });

const nextHref = await bossPage.evaluate(() => [...document.querySelectorAll('.modal-layer a')].find((a) => /Enter Number Mountains/i.test(a.innerText))?.getAttribute('href'));
console.log('NEXT-HREF', nextHref);
const verifyPage = await bossContext.newPage();
watch(verifyPage, 'unlock');
await verifyPage.setViewport({ width: 1440, height: 900 });
await verifyPage.goto(`http://localhost:5173${nextHref || '/adventure.html?world=number-mountains'}`, { waitUntil: 'domcontentloaded' });
await waitForGame(verifyPage);
const unlocked = await verifyPage.evaluate(() => ({
  world: document.querySelector('[data-hud-world]')?.textContent,
  errorShown: !document.querySelector('[data-error]')?.hidden,
  url: location.search,
}));
console.log('NEXT-WORLD', JSON.stringify(unlocked));
await bossContext.close();

/* ------------------------------------------------------ 3. position persistence */
const persistContext = await browser.createBrowserContext();
const persistPage = await seededPage(persistContext, seedSave());
await persistPage.keyboard.down('ArrowRight');
await sleep(800);
await persistPage.keyboard.up('ArrowRight');
await sleep(1700);
const beforeReload = await persistPage.evaluate(() => JSON.parse(localStorage.getItem('js-adventure.save.v1')).position);
await persistPage.reload({ waitUntil: 'domcontentloaded' });
await waitForGame(persistPage);
const afterReload = await persistPage.evaluate(() => JSON.parse(localStorage.getItem('js-adventure.save.v1')).position);
const persisted = beforeReload && afterReload && beforeReload.x === afterReload.x && beforeReload.y === afterReload.y;
console.log('PERSIST', JSON.stringify({ beforeReload, afterReload, persisted }));
await persistContext.close();

/* ------------------------------------------------------ 4. mobile + touch */
const mobileContext = await browser.createBrowserContext();
const mobilePage = await seededPage(mobileContext, seedSave(), { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const mobileInfo = await mobilePage.evaluate(() => ({
  overflow: document.documentElement.scrollWidth - window.innerWidth,
  trackerCollapsed: document.querySelector('[data-tracker]')?.classList.contains('is-collapsed'),
  dpadDisplay: getComputedStyle(document.querySelector('.dpad')).display,
  actionDisplay: getComputedStyle(document.querySelector('.game-action-btn')).display,
  canvas: { w: document.querySelector('#game-canvas')?.clientWidth, h: document.querySelector('#game-canvas')?.clientHeight },
}));
console.log('MOBILE', JSON.stringify(mobileInfo));
await mobilePage.screenshot({ path: '/tmp/opencode/adventure-mobile.png' });

const rightBtn = await mobilePage.$('.dpad-btn[data-dir="right"]');
const box = await rightBtn.boundingBox();
const startPos = await mobilePage.evaluate(() => JSON.parse(localStorage.getItem('js-adventure.save.v1')).position);
if (box) {
  await mobilePage.touchscreen.touchStart(box.x + box.width / 2, box.y + box.height / 2);
  await sleep(700);
  await mobilePage.touchscreen.touchEnd();
  await sleep(1600);
}
const endPos = await mobilePage.evaluate(() => JSON.parse(localStorage.getItem('js-adventure.save.v1')).position);
console.log('TOUCH-MOVE', JSON.stringify({ startPos, endPos, moved: Boolean(startPos && endPos && endPos.x !== startPos.x) }));
await mobileContext.close();

console.log('ERRORS', JSON.stringify(errors, null, 2));
await browser.close();
