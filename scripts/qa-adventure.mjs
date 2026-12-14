import puppeteer from 'puppeteer-core';

const errors = [];
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--window-size=1440,900'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
});
page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));

await page.goto('http://localhost:5173/adventure.html?world=starter-village', { waitUntil: 'networkidle2' });
await page.waitForSelector('[data-loading][hidden]', { timeout: 15000 });
await new Promise((r) => setTimeout(r, 500));

const hud = await page.evaluate(() => ({
  world: document.querySelector('[data-hud-world]')?.textContent,
  chapter: document.querySelector('[data-hud-chapter]')?.textContent,
  shards: document.querySelector('[data-hud-shards]')?.textContent,
  tracker: document.querySelector('[data-tracker-body]')?.innerText,
  canvas: {
    width: document.querySelector('#game-canvas')?.width,
    height: document.querySelector('#game-canvas')?.height,
  },
}));
console.log('HUD', JSON.stringify(hud, null, 2));

await page.screenshot({ path: '/tmp/opencode/adventure-start.png' });

// Walk toward the professor and talk.
await page.keyboard.down('ArrowUp');
await new Promise((r) => setTimeout(r, 340));
await page.keyboard.up('ArrowUp');
await new Promise((r) => setTimeout(r, 200));
const promptBefore = await page.evaluate(() => ({
  hidden: document.querySelector('[data-prompt]')?.hidden,
  label: document.querySelector('[data-prompt-label]')?.textContent,
}));
console.log('PROMPT', JSON.stringify(promptBefore));
await page.keyboard.press('e');
await page.waitForSelector('[data-dialogue]:not([hidden])', { timeout: 4000 });
await new Promise((r) => setTimeout(r, 500));
for (let i = 0; i < 10; i++) {
  const count = await page.evaluate(() => document.querySelectorAll('[data-dialogue-choices] button').length);
  if (count) break;
  await page.keyboard.press('e');
  await new Promise((r) => setTimeout(r, 350));
}
const dialogue = await page.evaluate(() => ({
  name: document.querySelector('[data-dialogue-name]')?.textContent,
  text: document.querySelector('[data-dialogue-text]')?.textContent,
  choices: [...document.querySelectorAll('[data-dialogue-choices] button')].map((b) => b.innerText.trim()),
}));
console.log('DIALOGUE', JSON.stringify(dialogue, null, 2));
await page.screenshot({ path: '/tmp/opencode/adventure-dialogue.png' });

// Open the first mission and complete it with real code.
const questButton = await page.$$('[data-dialogue-choices] button');
const quest = questButton[0];
if (!quest) throw new Error('No quest choice found');
await quest.click();
await page.waitForSelector('.modal-layer .challenge-player', { timeout: 8000 });
await new Promise((r) => setTimeout(r, 400));
const editor = await page.$('.modal-layer .editor-textarea');
if (!editor) throw new Error('Editor did not open');
await editor.click();
await page.keyboard.down('Control');
await page.keyboard.press('a');
await page.keyboard.up('Control');
await page.keyboard.type('alert("The village bell rings again!");');
await page.click('.modal-layer .code-action--run');
await page.waitForSelector('.modal-layer .challenge-result-banner', { timeout: 15000 });
const challengeOk = await page.evaluate(() => ({
  banner: document.querySelector('.modal-layer .challenge-result-banner')?.innerText.trim(),
  results: document.querySelector('.modal-layer .validation')?.innerText.trim(),
}));
console.log('CHALLENGE', JSON.stringify(challengeOk, null, 2));
await page.screenshot({ path: '/tmp/opencode/adventure-challenge.png' });

// Wait for the mission modal to auto-close.
await new Promise((r) => setTimeout(r, 2200));
const missionSaved = await page.evaluate(() => {
  const raw = localStorage.getItem('js-adventure.save.v1');
  const save = raw ? JSON.parse(raw) : null;
  return {
    missions: save?.missions,
    xp: save?.xp,
    coins: save?.coins,
    modalStillOpen: Boolean(document.querySelector('.modal-layer')),
  };
});
console.log('MISSION-SAVED', JSON.stringify(missionSaved, null, 2));

// Map modal.
await page.click('[data-open-map]');
await page.waitForSelector('.modal-layer .travel-grid', { timeout: 4000 });
const travel = await page.evaluate(() => ({
  cards: document.querySelectorAll('.travel-card').length,
  current: document.querySelector('.travel-card.is-current strong')?.textContent,
}));
console.log('TRAVEL', JSON.stringify(travel));
await page.screenshot({ path: '/tmp/opencode/adventure-map.png' });
await page.keyboard.press('Escape');
await new Promise((r) => setTimeout(r, 300));

// Help modal.
await page.click('[data-open-help]');
await page.waitForSelector('.modal-layer .control-grid', { timeout: 4000 });
console.log('HELP-OPEN', true);
await page.screenshot({ path: '/tmp/opencode/adventure-help.png' });
await page.keyboard.press('Escape');
await new Promise((r) => setTimeout(r, 250));

// Pause menu.
await page.click('[data-open-menu]');
await page.waitForSelector('.modal-layer .game-menu-grid', { timeout: 4000 });
console.log('MENU-OPEN', true);
await page.keyboard.press('Escape');

console.log('ERRORS', JSON.stringify(errors, null, 2));
await browser.close();
