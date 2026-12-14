export { icon, ICONS } from './utils/icons.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'html') node.innerHTML = value;
    else if (key === 'text') node.textContent = value;
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else node.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of [].concat(children)) {
    if (child == null || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

export const escapeHTML = (str = '') =>
  String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
export const lerp = (a, b, t) => a + (b - a) * t;

export function formatNumber(n) {
  const num = Number(n) || 0;
  if (Math.abs(num) >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace('.0', '')}m`;
  if (Math.abs(num) >= 10_000) return `${(num / 1000).toFixed(1).replace('.0', '')}k`;
  return num.toLocaleString('en-US');
}

export function plural(n, one, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

export const capitalize = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);

export function debounce(fn, ms = 180) {
  let t;
  const wrapped = (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
  wrapped.cancel = () => clearTimeout(t);
  return wrapped;
}

export function throttle(fn, ms = 100) {
  let last = 0;
  let timer;
  return (...args) => {
    const now = Date.now();
    const left = ms - (now - last);
    if (left <= 0) {
      clearTimeout(timer);
      last = now;
      fn(...args);
    } else {
      clearTimeout(timer);
      timer = setTimeout(() => {
        last = Date.now();
        fn(...args);
      }, left);
    }
  };
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function shuffle(arr, rnd = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function seededRandom(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededInt(seed) {
  const rnd = seededRandom(seed);
  return (min, max) => Math.floor(rnd() * (max - min + 1)) + min;
}

export function parseQuery(search = window.location.search) {
  return Object.fromEntries(new URLSearchParams(search));
}

export function setQuery(params, { replace = true } = {}) {
  const url = new URL(window.location.href);
  for (const [k, v] of Object.entries(params)) {
    if (v == null || v === '') url.searchParams.delete(k);
    else url.searchParams.set(k, v);
  }
  window.history[replace ? 'replaceState' : 'pushState']({}, '', url);
}

export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(key, delta) {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return todayKey(dt);
}

export function dayDiff(a, b) {
  const [ya, ma, da] = a.split('-').map(Number);
  const [yb, mb, db] = b.split('-').map(Number);
  const ta = Date.UTC(ya, ma - 1, da);
  const tb = Date.UTC(yb, mb - 1, db);
  return Math.round((tb - ta) / 86_400_000);
}

export function dateLabel(iso, opts = { month: 'short', day: 'numeric', year: 'numeric' }) {
  try {
    return new Intl.DateTimeFormat('en-US', opts).format(new Date(iso));
  } catch {
    return '';
  }
}

export function relativeTime(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return dateLabel(iso, { month: 'short', day: 'numeric' });
}

export function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function countUp(node, to, { duration = 700, format = formatNumber } = {}) {
  const from = Number(node.dataset.value || 0);
  node.dataset.value = to;
  if (prefersReducedMotion()) {
    node.textContent = format(to);
    return;
  }
  const start = performance.now();
  const step = (now) => {
    const t = clamp((now - start) / duration, 0, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    node.textContent = format(Math.round(lerp(from, to, eased)));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function safe(fn, fallback = null) {
  try {
    return fn();
  } catch (err) {
    console.warn('[JavaScript Adventure]', err);
    return fallback;
  }
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}

export function downloadFile(filename, content, type = 'application/json') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function stripHtml(html) {
  const t = document.createElement('template');
  t.innerHTML = html;
  return t.content.textContent || '';
}

export function highlightCode(source = '') {
  const escaped = escapeHTML(source);
  const tokens = [];
  const stash = (html) => {
    tokens.push(html);
    return `\u0000${tokens.length - 1}\u0000`;
  };
  let out = escaped;
  out = out.replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g, (m) => stash(`<span class="tok-comment">${m}</span>`));
  out = out.replace(/(&quot;(?:[^&\\]|\\.)*?&quot;|&#39;(?:[^&\\]|\\.)*?&#39;|`(?:[^`\\]|\\.)*?`)/g,
    (m) => stash(`<span class="tok-string">${m}</span>`));
  out = out.replace(/\b(let|const|var|function|return|if|else|for|while|do|break|continue|switch|case|default|new|this|typeof|instanceof|try|catch|finally|throw|class|extends|import|export|from|async|await|of|in|delete|void)\b/g,
    (m) => stash(`<span class="tok-keyword">${m}</span>`));
  out = out.replace(/\b(true|false|null|undefined|NaN)\b/g, (m) => stash(`<span class="tok-boolean">${m}</span>`));
  out = out.replace(/\b(\d+(?:\.\d+)?)\b/g, (m) => stash(`<span class="tok-number">${m}</span>`));
  out = out.replace(/\b(console|alert|prompt|document|window|Math|JSON|Array|Object|String|Number|Boolean|setTimeout|parseInt|parseFloat|prompt)\b/g,
    (m) => stash(`<span class="tok-function">${m}</span>`));
  out = out.replace(/([{}()[\];,.])/g, (m) => stash(`<span class="tok-punct">${m}</span>`));
  out = out.replace(/([+\-*/%=<>!&|?:]+)/g, (m) => stash(`<span class="tok-operator">${m}</span>`));
  out = out.replace(/\u0000(\d+)\u0000/g, (_, i) => tokens[Number(i)]);
  return out;
}

export function jsString(v) {
  if (typeof v === 'string') return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  if (Array.isArray(v)) return `[${v.map(jsString).join(', ')}]`;
  if (v && typeof v === 'object') return `{ ${Object.entries(v).map(([k, val]) => `${k}: ${jsString(val)}`).join(', ')} }`;
  return String(v);
}

export function parseImport(text) {
  const data = JSON.parse(text);
  if (!data || typeof data !== 'object' || !data.profile || typeof data.xp !== 'number') {
    throw new Error('That file does not look like a JavaScript Adventure save.');
  }
  return data;
}
