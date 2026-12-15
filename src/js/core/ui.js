import { icon } from './utils.js';
import { playSound } from './audio.js';
import { prefersReducedMotion } from './utils.js';

const SPRITE_FILES = {
  hero: '/assets/characters/hero-sheet.png',
  professor: '/assets/characters/npc-professor.png',
  guide: '/assets/characters/npc-guide.png',
  merchant: '/assets/characters/npc-merchant.png',
  guardian: '/assets/characters/npc-guardian.png',
  wizard: '/assets/characters/npc-wizard.png',
  engineer: '/assets/characters/npc-engineer.png',
  boss: '/assets/characters/npc-boss.png',
  villager: '/assets/characters/npc-villager.png',
  smith: '/assets/characters/npc-smith.png',
};

export const SPRITES = SPRITE_FILES;

export function spriteStyle(key = 'hero', { frame = 0, row = 0, scale = 2 } = {}) {
  if (key === 'hero') {
    const w = 32 * scale;
    const h = 40 * scale;
    return `background-image:url('${SPRITE_FILES.hero}');background-size:${192 * scale}px ${160 * scale}px;background-position:${-frame * w}px ${-row * h}px;width:${w}px;height:${h}px;image-rendering:pixelated;background-repeat:no-repeat`;
  }
  const w = 32 * scale;
  const h = 40 * scale;
  const file = SPRITE_FILES[key] || SPRITE_FILES.hero;
  return `background-image:url('${file}');background-size:${64 * scale}px ${40 * scale}px;background-position:${-frame * w}px 0;width:${w}px;height:${h}px;image-rendering:pixelated;background-repeat:no-repeat`;
}

export function spriteHTML(key = 'hero', opts = {}) {
  return `<span class="sprite" style="${spriteStyle(key, opts)}" aria-hidden="true"></span>`;
}

export function portraitHTML(key = 'hero', { animate = true } = {}) {
  const style = spriteStyle(key, { scale: 2 });
  return `<div class="portrait-frame"><span class="sprite ${animate ? 'sprite-portrait' : ''}" style="${style};transform:scale(0.92) translateY(5px)" aria-hidden="true"></span></div>`;
}

const AVATAR_ROLES = new Set(['hero', 'professor', 'guide', 'merchant', 'wizard', 'guardian', 'engineer', 'villager', 'boss', 'smith']);

/* Square portraits cropped from the character sheets. The role's button,
   header bubble and profile card all scale the same file with `contain`, so
   NPCs and the hero keep a consistent silhouette in every context. */
export function avatarStyle(key = 'hero') {
  const roleKey = String(key || 'hero').replace(/^npc-/, '');
  const role = AVATAR_ROLES.has(roleKey) ? roleKey : 'hero';
  return `background-image:url('/assets/avatars/${role}.png');background-size:contain;background-position:center;background-repeat:no-repeat`;
}

/* ---------------------------------------------------------------- toasts */
function ensureToastRegion() {
  let region = document.querySelector('.toast-region');
  if (!region) {
    region = document.createElement('div');
    region.className = 'toast-region';
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('aria-atomic', 'false');
    document.body.append(region);
  }
  return region;
}

const TOAST_ICONS = {
  success: 'check',
  reward: 'star',
  info: 'info',
  error: 'alert',
  achievement: 'trophy',
  quest: 'flag',
  level: 'zap',
};

export function toast({ type = 'info', title = '', text = '', duration = 4200, iconName = null, action = null } = {}) {
  const region = ensureToastRegion();
  const node = document.createElement('div');
  node.className = `toast toast--${type}`;
  node.innerHTML = `
    <span class="toast__icon">${icon(iconName || TOAST_ICONS[type] || 'sparkle')}</span>
    <div class="toast__body">
      <div class="toast__title"></div>
      ${text ? '<div class="toast__text"></div>' : ''}
      ${action ? `<button type="button" class="toast__action btn btn--sm" style="margin-top:.45rem">${action.label}</button>` : ''}
    </div>
    <button type="button" class="toast__close" aria-label="Dismiss notification">${icon('x')}</button>
  `;
  node.querySelector('.toast__title').textContent = title;
  if (text) node.querySelector('.toast__text').textContent = text;

  let timer = null;
  const dismiss = () => {
    clearTimeout(timer);
    if (node.classList.contains('is-leaving')) return;
    node.classList.add('is-leaving');
    setTimeout(() => node.remove(), 260);
  };
  node.querySelector('.toast__close').addEventListener('click', dismiss);
  if (action) {
    node.querySelector('.toast__action').addEventListener('click', () => {
      action.onClick?.();
      dismiss();
    });
  }
  if (duration > 0) timer = setTimeout(dismiss, duration);

  region.append(node);
  while (region.childElementCount > 4) region.firstElementChild?.remove();
  return { dismiss, element: node };
}

export function achievementToast(achievement) {
  toast({
    type: 'achievement',
    title: 'Achievement unlocked!',
    text: `${achievement.name} · +${achievement.xp || 20} XP`,
    iconName: achievement.icon || 'trophy',
    duration: 6000,
    action: { label: 'View achievements', onClick: () => { window.location.href = `/achievements.html#${achievement.id}`; } },
  });
}

/* ---------------------------------------------------------------- modal */
let modalStack = 0;

export function openModal({
  title = '',
  subtitle = '',
  content = '',
  actions = [],
  size = 'default',
  dark = false,
  flush = false,
  dismissible = true,
  className = '',
  onOpen = null,
  onClose = null,
  labelledBy = null,
} = {}) {
  const previousFocus = document.activeElement;
  const layer = document.createElement('div');
  layer.className = 'modal-layer';
  const panel = document.createElement('div');
  const classes = ['modal-panel'];
  if (size === 'wide') classes.push('modal-panel--wide');
  if (size === 'full') classes.push('modal-panel--full');
  if (dark) classes.push('modal-panel--dark');
  if (flush) classes.push('modal-panel--flush');
  if (className) classes.push(className);
  panel.className = classes.join(' ');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  if (labelledBy) panel.setAttribute('aria-labelledby', labelledBy);
  else if (title) panel.setAttribute('aria-label', title);

  const titleId = `modal-title-${Date.now()}`;
  panel.innerHTML = `
    ${dismissible ? `<button type="button" class="modal-close" aria-label="Close dialog">${icon('x')}</button>` : ''}
    ${title ? `<div class="modal-header">
      <h2 class="modal-title" ${labelledBy ? '' : `id="${titleId}"`}>${title}</h2>
      ${subtitle ? `<p class="modal-sub">${subtitle}</p>` : ''}
    </div>` : ''}
    <div class="modal-body"></div>
    ${actions.length ? '<div class="modal-actions"></div>' : ''}
  `;
  const body = panel.querySelector('.modal-body');
  if (content instanceof Node) body.append(content);
  else body.innerHTML = content;

  const actionRow = panel.querySelector('.modal-actions');
  for (const action of actions) {
    const btn = document.createElement(action.href ? 'a' : 'button');
    btn.className = `btn ${action.variant || 'btn--primary'} ${action.small ? 'btn--sm' : ''}`;
    btn.innerHTML = `${action.icon ? icon(action.icon) : ''}<span>${action.label}</span>`;
    if (action.href) btn.href = action.href;
    else btn.type = 'button';
    btn.addEventListener('click', async () => {
      if (action.onClick) {
        const result = await action.onClick(close);
        if (result === false) return;
      }
      if (action.close !== false) close();
    });
    actionRow.append(btn);
  }

  layer.append(panel);
  document.body.append(layer);
  document.body.style.overflow = 'hidden';
  modalStack += 1;

  const focusable = () =>
    [...panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter((node) => node.offsetParent !== null);

  function onKey(event) {
    if (event.key === 'Escape' && dismissible) {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const nodes = focusable();
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey);
    layer.remove();
    modalStack = Math.max(0, modalStack - 1);
    if (modalStack === 0) document.body.style.overflow = '';
    onClose?.();
    playSound('close');
    if (previousFocus?.focus) previousFocus.focus();
  }

  layer.addEventListener('click', (event) => {
    if (event.target === layer && dismissible) close();
  });
  panel.querySelector('.modal-close')?.addEventListener('click', close);
  document.addEventListener('keydown', onKey);

  requestAnimationFrame(() => {
    const autoFocus = panel.querySelector('[autofocus]') || focusable()[0];
    autoFocus?.focus();
  });

  onOpen?.(panel, close);
  playSound('open');

  return { close, panel, body };
}

export function confirmDialog({
  title = 'Are you sure?',
  message = '',
  confirmLabel = 'Yes, continue',
  cancelLabel = 'Cancel',
  tone = 'primary',
  iconName = 'help',
} = {}) {
  return new Promise((resolve) => {
    let settled = false;
    const controller = openModal({
      title: '',
      content: `
        <div class="modal-header" style="padding-right:2.2rem">
          <div class="confirm-figure">${icon(iconName)}</div>
          <h2 class="modal-title">${title}</h2>
          ${message ? `<p class="modal-sub">${message}</p>` : ''}
        </div>
      `,
      actions: [
        { label: cancelLabel, variant: 'btn--outline', close: true, onClick: () => { settled = true; resolve(false); } },
        { label: confirmLabel, variant: tone === 'danger' ? 'btn--coral' : 'btn--primary', close: true, onClick: () => { settled = true; resolve(true); } },
      ],
      onClose: () => { if (!settled) resolve(false); },
      dismissible: true,
    });
    return controller;
  });
}

/* ---------------------------------------------------------------- effects */
export function confetti({ count = 70, colors = null } = {}) {
  if (prefersReducedMotion()) return;
  const palette = colors || ['#ffc857', '#5fae5a', '#2fa78f', '#e8614c', '#7d5bb8', '#ffe4a1', '#fff8e8'];
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('i');
    piece.className = 'confetti-piece';
    const left = Math.random() * 100;
    const dx = (Math.random() - 0.5) * 220;
    const fall = 2.1 + Math.random() * 1.7;
    const rot = 180 + Math.random() * 720;
    piece.style.left = `${left}vw`;
    piece.style.background = palette[Math.floor(Math.random() * palette.length)];
    piece.style.setProperty('--dx', `${dx}px`);
    piece.style.setProperty('--fall', `${fall}s`);
    piece.style.setProperty('--rot', `${rot}deg`);
    piece.style.width = `${4 + Math.random() * 7}px`;
    piece.style.height = `${7 + Math.random() * 9}px`;
    piece.style.borderRadius = Math.random() > 0.7 ? '50%' : '2px';
    piece.style.animationDelay = `${Math.random() * 0.35}s`;
    frag.append(piece);
    setTimeout(() => piece.remove(), (fall + 0.6) * 1000);
  }
  document.body.append(frag);
}

export function levelUpFx(level, title = '') {
  const node = document.createElement('div');
  node.className = 'level-up';
  node.innerHTML = `<strong>Level ${level}!</strong><span>${title || 'You grew stronger'}</span>`;
  document.body.append(node);
  setTimeout(() => node.remove(), 2600);
  confetti({ count: 90 });
  playSound('levelup');
}

/* ---------------------------------------------------------------- misc */
export function setupReveal(root = document) {
  const items = [...root.querySelectorAll('.reveal:not(.is-visible)')];
  if (!items.length) return;
  if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
    items.forEach((n) => n.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  items.forEach((n) => observer.observe(n));
}

export function applySettings(settings = {}) {
  const html = document.documentElement;
  html.dataset.theme = settings.theme || 'auto';
  html.dataset.text = settings.text || 'md';
  html.dataset.animations = settings.animations === false ? 'off' : 'on';
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    const night = settings.theme === 'night' || (settings.theme === 'auto' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
    themeMeta.setAttribute('content', night ? '#17142a' : '#f7eed9');
  }
}

export function renderIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((node) => {
    const name = node.dataset.icon;
    if (name) node.innerHTML = icon(name);
  });
}
