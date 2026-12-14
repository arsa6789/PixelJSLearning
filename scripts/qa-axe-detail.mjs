import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const BASE = process.env.QA_BASE || 'http://localhost:5173';
const STORAGE_KEY = 'js-adventure.save.v1';
const axeSource = fs.readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const now = new Date().toISOString();
const save = {
  version: '1.0.0', profile: { name: 'QA Hero', avatar: 'hero' }, xp: 940, coins: 210,
  currentWorld: 'starter-village', position: null, lessons: {}, challenges: {}, missions: {},
  worlds: { 'starter-village': { visited: true, bossDefeated: false, collectibles: [], missions: {} } },
  achievements: {}, settings: { sound: false, animations: false, theme: process.env.QA_THEME || 'auto' }, stats: { runs: 4, visitedPages: [] },
  daily: { date: null, quests: [] }, onboarding: { done: true }, activity: [],
};
const routes = process.argv.slice(2).length ? process.argv.slice(2) : ['/index.html', '/worlds.html', '/lesson.html?lesson=w1-hello', '/playground.html', '/challenges.html', '/achievements.html', '/profile.html', '/glossary.html'];

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-gpu'] });
const context = await browser.createBrowserContext();
const page = await context.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.evaluateOnNewDocument((key, data) => {
  if (window.top !== window) return;
  try { if (!sessionStorage.getItem('__qa_seed__')) { sessionStorage.setItem('__qa_seed__', '1'); localStorage.setItem(key, JSON.stringify(data)); } } catch {}
}, STORAGE_KEY, save);

for (const path of routes) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelector('#site-header')?.children.length > 0).catch(() => {});
  await page.evaluate(() => document.fonts?.ready);
  await sleep(500);
  await page.evaluate(axeSource);
  const report = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] });
    return r.violations.filter((v) => ['color-contrast', 'label-content-name-mismatch', 'aria-prohibited-attr', 'scrollable-region-focusable'].includes(v.id)).map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({ target: n.target.join(' '), summary: n.failureSummary, data: n.any?.[0]?.data, all: n.all?.map((a) => a.message) })),
    }));
  });
  console.log(`\n===== ${path}`);
  for (const violation of report) {
    console.log(`\n${violation.id}`);
    for (const node of violation.nodes) {
      console.log('TARGET', node.target);
      console.log('SUMMARY', (node.summary || '').replace(/\n/g, ' | '));
      if (node.data) console.log('DATA', JSON.stringify(node.data));
      if (node.all?.length) console.log('ALL', JSON.stringify(node.all));
    }
  }
}
await browser.close();
