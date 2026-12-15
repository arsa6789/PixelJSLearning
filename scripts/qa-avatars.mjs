import puppeteer from 'puppeteer-core';

const BASE = process.env.QA_BASE || 'http://localhost:5173';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
const errors = [];
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
page.on('pageerror', (err) => errors.push(err.message));
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

/* Onboarding: fresh state, no save. */
await page.goto(`${BASE}/index.html`, { waitUntil: 'domcontentloaded' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForSelector('.modal-layer', { timeout: 10000 }).catch(() => {});
await new Promise((resolve) => setTimeout(resolve, 600));
const onboarding = await page.evaluate(() => {
  const options = [...document.querySelectorAll('.avatar-option')].map((node) => {
    const rect = node.getBoundingClientRect();
    return { label: node.getAttribute('aria-label'), width: Math.round(rect.width), height: Math.round(rect.height), background: getComputedStyle(node).backgroundImage };
  });
  return { modal: Boolean(document.querySelector('.modal-layer')), options };
});
console.log('onboarding', JSON.stringify(onboarding, null, 2));
await page.screenshot({ path: '/tmp/opencode/avatars-onboarding.png' });

/* Profile: seeded state with an NPC avatar. */
const now = new Date().toISOString();
const save = {
  version: '1.0.0', createdAt: now, updatedAt: now,
  profile: { name: 'QA Hero', avatar: 'merchant', title: '' },
  xp: 940, coins: 210,
  streak: { count: 3, lastVisit: now.slice(0, 10), days: [] },
  currentWorld: 'starter-village', position: null,
  lessons: {}, challenges: {}, missions: {}, worlds: {}, achievements: {},
  settings: { sound: false, music: false, animations: false, theme: 'light', text: 'md' },
  stats: {}, daily: { date: null, quests: [] }, onboarding: { done: true }, activity: [],
};
await page.evaluate((data) => localStorage.setItem('js-adventure.save.v1', JSON.stringify(data)), save);
await page.goto(`${BASE}/profile.html`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => document.querySelector('[data-profile-avatar]')?.style.backgroundImage, { timeout: 10000 }).catch(() => {});
await new Promise((resolve) => setTimeout(resolve, 500));
const profile = await page.evaluate(() => {
  const node = document.querySelector('[data-profile-avatar]');
  const rect = node?.getBoundingClientRect();
  return { width: Math.round(rect?.width || 0), height: Math.round(rect?.height || 0), background: node?.style.backgroundImage, className: node?.className };
});
console.log('profile', JSON.stringify(profile, null, 2));
await page.screenshot({ path: '/tmp/opencode/avatars-profile.png' });

const edit = await page.$('[data-edit-profile]');
if (edit) {
  await page.evaluate(() => document.querySelector('[data-edit-profile]')?.click());
  await new Promise((resolve) => setTimeout(resolve, 500));
  const modalOptions = await page.evaluate(() => [...document.querySelectorAll('.modal-layer .avatar-option')].map((node) => {
    const rect = node.getBoundingClientRect();
    return { label: node.getAttribute('aria-label'), width: Math.round(rect.width), height: Math.round(rect.height) };
  }));
  console.log('profile picker', JSON.stringify(modalOptions, null, 2));
  await page.screenshot({ path: '/tmp/opencode/avatars-picker.png' });
} else {
  console.log('no edit-profile trigger found');
}
console.log('errors', errors);
await browser.close();
