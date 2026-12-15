import puppeteer from 'puppeteer-core';

const BASE = process.env.QA_BASE || 'http://localhost:5173';
const now = new Date().toISOString();
const save = {
  version: '1.0.0', createdAt: now, updatedAt: now,
  profile: { name: 'QA Hero', avatar: 'hero', title: '' },
  xp: 0, coins: 0,
  streak: { count: 1, lastVisit: now.slice(0, 10), days: [] },
  currentWorld: 'starter-village',
  position: { worldId: 'starter-village', x: 610, y: 640, facing: 'down' },
  lessons: {}, challenges: {}, missions: {}, worlds: {}, achievements: {},
  settings: { sound: false, music: false, animations: false, theme: 'light', text: 'md' },
  stats: {
    runs: 0, lessonsCompleted: 0, practiceCompleted: 0, challengesCompleted: 0,
    missionsCompleted: 0, bossesDefeated: 0, monstersDefeated: 0, dungeonsCleared: 0,
    dungeonChests: 0, dungeonVisits: 0, hintsUsed: 0, coinsEarned: 0,
    xpEarned: 0, collectibles: 0, codeLines: 0, quizCorrect: 0, visitedPages: [],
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
  try {
    localStorage.setItem('js-adventure.save.v1', JSON.stringify(data));
  } catch (error) {
    // The sandboxed code-preview iframe has an opaque origin and cannot use localStorage.
  }
}, save);

const text = () => page.evaluate(() => window.render_game_to_text());
const advance = (ms) => page.evaluate((value) => window.advanceTime(value), ms);
const press = async (key) => {
  await page.evaluate((value) => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keyup', { key: value, bubbles: true }));
  }, key);
  await sleep(80);
};

await page.goto(`${BASE}/adventure.html?qa=1&world=starter-village`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => typeof window.render_game_to_text === 'function', { timeout: 15000 });
await sleep(700);

// Go to the dungeon entrance and interact.
await page.evaluate(() => window.__adventureDebug.teleport(200, 637));
await press('e');
await page.waitForSelector('.dialogue-layer.is-open', { timeout: 5000 });
console.log('--- entrance dialogue ---');
for (let step = 0; step < 6; step += 1) {
  const ready = await page.evaluate(() => Boolean([...document.querySelectorAll('.dialogue-choices button')].find((node) => node.textContent.includes('Enter the dungeon'))));
  if (ready) break;
  await press('e');
  await sleep(260);
}
await page.evaluate(() => {
  const button = [...document.querySelectorAll('.dialogue-choices button')].find((node) => node.textContent.includes('Enter the dungeon'));
  button?.click();
});
await page.waitForFunction(() => window.render_game_to_text().startsWith('mode: dungeon'), { timeout: 10000 });
await sleep(400);
console.log('--- inside dungeon ---');
console.log(await text());
await page.screenshot({ path: '/tmp/opencode/dungeon-inside.png' });

// Quiet all four dungeon monsters through the normal combat path.
for (let round = 0; round < 12; round += 1) {
  const alive = await page.evaluate(() => window.__adventureDebug.monsters().filter((m) => !m.defeated));
  if (!alive.length) break;
  const target = alive[0];
  await page.evaluate((monster) => window.__adventureDebug.teleport(monster.x, monster.y - 28), target);
  await advance(40);
  for (let hit = 0; hit < 3; hit += 1) {
    await page.evaluate(() => window.__adventureDebug.attack());
    await advance(420);
  }
}
console.log('--- monsters cleared ---');
console.log(await page.evaluate(() => window.__adventureDebug.monsters()));

// Approach the gate and solve its rune in the real challenge workspace.
await page.evaluate(() => window.__adventureDebug.teleport(640, 438));
await advance(60);
await press('e');
await page.waitForSelector('.modal-layer', { timeout: 5000 });
await sleep(500);
console.log('--- rune modal title ---', await page.evaluate(() => document.querySelector('.modal-layer h2, .modal-layer h3')?.textContent));
await page.evaluate(() => {
  const area = document.querySelector('.modal-layer .editor-textarea');
  area.value = 'let ring = "awake";\nconsole.log(ring);';
  area.dispatchEvent(new Event('input', { bubbles: true }));
});
await page.click('.modal-layer [data-run]');
await page.waitForFunction(() => document.querySelector('.modal-layer .validation')?.className.includes('validation--success'), { timeout: 10000 }).catch(async () => {
  console.log('validation class:', await page.evaluate(() => document.querySelector('.modal-layer .validation')?.className));
});
await sleep(2200);
console.log('--- after rune ---');
console.log(await text());
await page.screenshot({ path: '/tmp/opencode/dungeon-rune.png' });

// Claim the vault.
await page.evaluate(() => window.__adventureDebug.teleport(640, 262));
await advance(60);
await press('e');
await sleep(900);
console.log('--- vault modal ---');
console.log((await page.evaluate(() => document.querySelector('.modal-layer')?.innerText))?.slice(0, 400));
console.log(await text());
await page.screenshot({ path: '/tmp/opencode/dungeon-vault.png' });

// Leave through the modal action.
await page.evaluate(() => {
  const button = [...document.querySelectorAll('.modal-layer button')].find((node) => node.textContent.includes('Leave the dungeon'));
  button?.click();
});
await page.waitForFunction(() => window.render_game_to_text().startsWith('mode: overworld'), { timeout: 10000 });
await sleep(500);
console.log('--- back outside ---');
console.log(await text());

const state = await page.evaluate(() => JSON.parse(localStorage.getItem('js-adventure.save.v1')));
console.log('--- saved dungeon record ---', JSON.stringify(state.worlds['starter-village']?.dungeon));
console.log('--- saved monsters ---', JSON.stringify(state.worlds['starter-village']?.monsters));
console.log('--- stats ---', JSON.stringify({
  monstersDefeated: state.stats.monstersDefeated,
  dungeonsCleared: state.stats.dungeonsCleared,
  dungeonChests: state.stats.dungeonChests,
  dungeonVisits: state.stats.dungeonVisits,
  xp: state.xp,
  coins: state.coins,
}));
console.log('--- errors ---', errors);
await browser.close();
