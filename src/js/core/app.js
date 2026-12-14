import '../../css/main.css';
import { icon } from './utils/icons.js';
import { $, $$ } from './utils.js';
import { AVATARS, REWARDS, levelFromXP } from './config.js';
import {
  completeOnboarding,
  getState,
  initState,
  markPageVisited,
  subscribe,
} from './state.js';
import { playSound, setMusicEnabled, setSoundEnabled, unlockAudio } from './audio.js';
import {
  applySettings,
  achievementToast,
  avatarStyle,
  confetti,
  levelUpFx,
  openModal,
  setupReveal,
  toast,
} from './ui.js';
import { ACHIEVEMENT_MAP, checkAchievements } from './achievements.js';
import { initAnalytics } from './analytics.js';

const NAV = [
  { page: 'index', href: '/', label: 'Home', icon: 'home' },
  { page: 'worlds', href: '/worlds.html', label: 'World Map', icon: 'map' },
  { page: 'adventure', href: '/adventure.html', label: 'Adventure', icon: 'gamepad' },
  { page: 'lesson', href: '/lesson.html', label: 'Lessons', icon: 'book' },
  { page: 'playground', href: '/playground.html', label: 'Playground', icon: 'terminal' },
  { page: 'challenges', href: '/challenges.html', label: 'Challenges', icon: 'target' },
  { page: 'achievements', href: '/achievements.html', label: 'Achievements', icon: 'trophy' },
  { page: 'profile', href: '/profile.html', label: 'Profile', icon: 'user' },
  { page: 'glossary', href: '/glossary.html', label: 'Glossary', icon: 'scroll' },
  { page: 'settings', href: '/settings.html', label: 'Settings', icon: 'settings' },
];

const PRIMARY = ['worlds', 'adventure', 'lesson', 'playground', 'challenges'];

let initialized = false;
let checkTimer = null;
let unsubscribers = [];

function navLink(item, currentPage, mobile = false) {
  const current = item.page === currentPage;
  return `<a href="${item.href}" ${current ? 'aria-current="page"' : ''} class="${mobile ? '' : 'nav-link'}">
    ${icon(item.icon)}<span>${item.label}</span>
    ${mobile && current ? icon('chevron-right') : ''}
  </a>`;
}

export function renderHeader(currentPage) {
  const mount = $('#site-header');
  if (!mount) return;
  const links = NAV.filter((n) => PRIMARY.includes(n.page));
  mount.innerHTML = `
    <header class="site-header" data-header>
      <div class="header-inner">
        <a class="brand" href="/">
          <span class="brand-mark" aria-hidden="true">${icon('logo')}</span>
          <span class="brand-name">JavaScript Adventure<small>Learn by playing</small></span>
        </a>
        <nav class="nav-primary" aria-label="Primary">
          ${links.map((l) => navLink(l, currentPage)).join('')}
        </nav>
        <div class="header-actions">
          <a class="hud-pill hud-pill--streak" href="/profile.html" data-tip="Daily streak">
            ${icon('flame')}<span class="sr-only">Day streak:&nbsp;</span><span data-hud="streak">1</span>
          </a>
          <a class="hud-pill hud-pill--coins" href="/profile.html" data-tip="Coins earned">
            ${icon('coins')}<span class="sr-only">Coins:&nbsp;</span><span data-hud="coins">0</span>
          </a>
          <a class="hud-pill hud-pill--xp" href="/profile.html" data-tip="Experience points">
            <span class="sr-only">Level&nbsp;</span>
            <span class="level-chip"><span>Lv</span> <span data-hud="level">1</span></span>
            <span data-hud="xp">0 XP</span>
          </a>
          <button type="button" class="btn btn--outline btn--icon" data-audio-toggle aria-label="Toggle sound" aria-pressed="true" data-tip="Sound on/off">
            ${icon('volume')}
          </button>
          <a class="header-avatar" href="/profile.html" data-avatar aria-label="Your profile"></a>
          <button type="button" class="btn btn--outline btn--icon menu-toggle" data-menu-toggle aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav">
            ${icon('menu')}
          </button>
        </div>
      </div>
    </header>
    <div class="mobile-nav" id="mobile-nav" aria-hidden="true" inert>
      <div class="mobile-nav__panel" role="dialog" aria-modal="true" aria-label="Site menu">
        <div class="mobile-nav__head">
          <a class="brand" href="/">
            <span class="brand-mark" aria-hidden="true">${icon('logo')}</span>
            <span class="brand-name">JavaScript Adventure<small>Learn by playing</small></span>
          </a>
          <button type="button" class="btn btn--outline btn--icon" data-menu-close aria-label="Close menu">${icon('x')}</button>
        </div>
        <div class="mobile-nav__stats">
          <div class="stat-card"><div><div class="stat-card__value" data-hud="streak-mobile">1</div><div class="stat-card__label">Day streak</div></div></div>
          <div class="stat-card"><div><div class="stat-card__value" data-hud="coins-mobile">0</div><div class="stat-card__label">Coins</div></div></div>
        </div>
        <nav class="mobile-nav__links" aria-label="All pages">
          ${NAV.map((l) => navLink(l, currentPage, true)).join('')}
        </nav>
        <div style="margin-top:1.2rem;display:grid;gap:.5rem">
          <button type="button" class="btn btn--primary btn--block" data-mobile-continue>${icon('play')} Continue the adventure</button>
          <button type="button" class="btn btn--ghost btn--block" data-audio-toggle>${icon('volume')} Toggle sound</button>
        </div>
      </div>
    </div>
  `;
}

export function renderFooter() {
  const mount = $('#site-footer');
  if (!mount) return;
  mount.innerHTML = `
    <footer class="site-footer">
      <div class="wrap-wide footer-inner">
        <div class="footer-grid">
          <div class="footer-brand">
            <a class="brand" href="/">
              <span class="brand-mark" aria-hidden="true">${icon('logo')}</span>
              <span class="brand-name">JavaScript Adventure<small>Learn by playing</small></span>
            </a>
            <p>A cosy, story-driven JavaScript course for absolute beginners. Ten worlds, real code, and a dragon-sized amount of curiosity.</p>
            <p style="margin-top:.7rem"><span class="footer-badge">${icon('shield')} No account needed</span></p>
          </div>
          <div class="footer-col">
            <h3>Learn</h3>
            <a href="/worlds.html">World map</a>
            <a href="/lesson.html">Lessons</a>
            <a href="/playground.html">Code playground</a>
            <a href="/challenges.html">Challenges</a>
          </div>
          <div class="footer-col">
            <h3>Your journey</h3>
            <a href="/adventure.html">Adventure mode</a>
            <a href="/achievements.html">Achievements</a>
            <a href="/profile.html">Profile &amp; progress</a>
            <a href="/glossary.html">Glossary</a>
          </div>
          <div class="footer-col">
            <h3>About</h3>
            <a href="/settings.html">Settings &amp; data</a>
            <a href="/settings.html#accessibility">Accessibility</a>
            <a href="/settings.html#shortcuts">Keyboard shortcuts</a>
            <button type="button" class="footer-linklike" data-footer-top>Back to top ↑</button>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} JavaScript Adventure. Built for curious beginners.</span>
          <span><span class="footer-badge">${icon('heart')} Learn gently</span> <span class="footer-badge">${icon('sparkle')} Original pixel art</span></span>
        </div>
      </div>
    </footer>
  `;
}

export function updateHUD() {
  const state = getState();
  $$('[data-hud="streak"], [data-hud="streak-mobile"]').forEach((n) => { n.textContent = String(state.streak.count || 1); });
  $$('[data-hud="coins"], [data-hud="coins-mobile"]').forEach((n) => { n.textContent = String(state.coins || 0); });
  const level = levelFromXP(state.xp || 0).level;
  $$('[data-hud="level"]').forEach((n) => { n.textContent = String(level); });
  $$('[data-hud="xp"]').forEach((n) => { n.textContent = `${state.xp || 0} XP`; });
  $$('[data-avatar]').forEach((n) => {
    n.style.cssText = avatarStyle(state.profile.avatar);
  });
  $$('[data-audio-toggle]').forEach((n) => {
    const on = state.settings.sound;
    n.setAttribute('aria-pressed', String(on));
    n.innerHTML = `${icon(on ? 'volume' : 'volume-x')}${n.classList.contains('btn--block') ? `<span>${on ? 'Sound on' : 'Sound off'}</span>` : ''}`;
  });
}

function openMobileMenu(open) {
  const nav = $('#mobile-nav');
  const toggle = $('[data-menu-toggle]');
  if (!nav) return;
  const hadFocus = nav.contains(document.activeElement);
  nav.classList.toggle('is-open', open);
  nav.setAttribute('aria-hidden', String(!open));
  nav.inert = !open;
  toggle?.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) {
    playSound('open');
    nav.querySelector('[data-menu-close]')?.focus();
  } else if (hadFocus) {
    toggle?.focus();
  } else {
    toggle?.focus();
  }
}

function bindHeader() {
  const header = $('[data-header]');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  document.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-menu-toggle]');
    if (toggle) { openMobileMenu(true); return; }
    const close = event.target.closest('[data-menu-close]');
    if (close) { openMobileMenu(false); return; }
    if (event.target.closest('.mobile-nav__links a')) { openMobileMenu(false); return; }
    const nav = $('#mobile-nav');
    if (nav?.classList.contains('is-open') && event.target === nav) openMobileMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      const nav = $('#mobile-nav');
      if (nav?.classList.contains('is-open')) openMobileMenu(false);
    }
  });
  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-audio-toggle]');
    if (!btn) return;
    event.preventDefault();
    const state = getState();
    const next = !state.settings.sound;
    import('./state.js').then(({ updateSettings }) => updateSettings({ sound: next }));
    if (next) { unlockAudio(); playSound('click'); }
    toast({
      type: next ? 'success' : 'info',
      title: next ? 'Sound enabled' : 'Sound muted',
      text: next ? 'Clicks, chimes and shards will play as you explore.' : 'The realm is quiet for now.',
      duration: 2400,
    });
  });
  $('[data-footer-top]')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  $('[data-mobile-continue]')?.addEventListener('click', () => {
    openMobileMenu(false);
    window.location.href = '/adventure.html';
  });
}

function bindSoundUnlock() {
  const unlock = () => {
    unlockAudio();
    document.removeEventListener('pointerdown', unlock);
    document.removeEventListener('keydown', unlock);
  };
  document.addEventListener('pointerdown', unlock, { once: true });
  document.addEventListener('keydown', unlock, { once: true });
}

function bindClickSound() {
  document.addEventListener('click', (event) => {
    if (event.target.closest('.btn, .nav-link, .filter-chip, .map-node__btn, .quiz-option, .game-icon-btn')) {
      playSound('click');
    }
  }, { passive: true });
}

/* ---------------------------------------------------------------- onboarding */
function showOnboarding() {
  const content = document.createElement('div');
  content.innerHTML = `
    <div class="modal-header" style="padding-right:2.2rem">
      <span class="eyebrow">Welcome, traveler</span>
      <h2 class="modal-title" style="margin-top:.4rem">What should we call you?</h2>
      <p class="modal-sub">Your progress is saved in this browser only. You can change this later on your profile.</p>
    </div>
    <label class="field-label" for="onboard-name">Adventurer name</label>
    <input class="input" id="onboard-name" maxlength="24" placeholder="e.g. Robin" autocomplete="given-name" autofocus>
    <p class="field-label" style="margin-top:1rem">Choose your adventurer</p>
    <div class="avatar-grid" role="group" aria-label="Choose your avatar">
      ${AVATARS.map((a) => `
        <button type="button" class="avatar-option" data-avatar-choice="${a.id}" aria-pressed="${a.id === 'hero'}" aria-label="${a.name}" style="${avatarStyle(a.sprite)}"></button>
      `).join('')}
    </div>
    <p class="muted" style="font-size:.78rem;margin-top:.8rem">${icon('lightbulb')} Tip: press <kbd>E</kbd> to talk to villagers in Adventure mode.</p>
  `;
  let choice = 'hero';
  const controller = openModal({
    title: '',
    content,
    size: 'wide',
    dismissible: true,
    actions: [
      {
        label: 'Explore later',
        variant: 'btn--ghost',
        close: true,
        onClick: () => {
          completeOnboarding('', 'hero');
        },
      },
      {
        label: 'Start my adventure',
        variant: 'btn--primary',
        icon: 'play',
        close: true,
        onClick: () => {
          const name = content.querySelector('#onboard-name').value;
          completeOnboarding(name, choice);
          playSound('success');
          confetti({ count: 50 });
          toast({
            type: 'success',
            title: `Welcome, ${name.trim() || 'Adventurer'}!`,
            text: 'Your first quest is waiting in Starter Village.',
          });
        },
      },
    ],
    onOpen: (panel) => {
      const buttons = [...panel.querySelectorAll('[data-avatar-choice]')];
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          choice = btn.dataset.avatarChoice;
          buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
          playSound('hover');
        });
      });
      panel.querySelector('#onboard-name')?.focus();
    },
  });
  return controller;
}

/* ---------------------------------------------------------------- init */
export function initApp({ page = 'index', onboarding = true } = {}) {
  if (initialized) return getState();
  initialized = true;

  initState();
  initAnalytics();
  const state = getState();
  applySettings(state.settings);

  renderHeader(page);
  renderFooter();
  updateHUD();
  bindHeader();
  bindSoundUnlock();
  bindClickSound();
  markPageVisited(page);

  // Keep UI in sync with state changes.
  unsubscribers.push(subscribe(({ type, detail }) => {
    if (type === 'change' || type === 'settings-update' || type === 'profile-update') {
      applySettings(getState().settings);
      updateHUD();
    }
    if (type === 'settings-update') {
      setSoundEnabled(getState().settings.sound);
      setMusicEnabled(getState().settings.music);
    }
    if (type === 'levelup') {
      levelUpFx(detail.level, detail.title);
      toast({ type: 'reward', title: `Level ${detail.level}!`, text: `${detail.title} · Keep exploring.`, duration: 4200, iconName: 'zap' });
    }
    if (type === 'achievement-unlocked') {
      const achievement = ACHIEVEMENT_MAP[detail.achievementId];
      if (achievement) achievementToast(achievement);
    }
    if (type === 'quests-complete') {
      for (const quest of detail.quests || []) {
        toast({
          type: 'quest',
          title: 'Daily quest complete!',
          text: `${quest.title} · +${quest.xp} XP, +${REWARDS.coins.daily} coins`,
          iconName: quest.icon || 'flag',
          duration: 5000,
        });
      }
    }
    if (type === 'world-complete') {
      confetti({ count: 80 });
    }
    if (type === 'change') {
      clearTimeout(checkTimer);
      checkTimer = setTimeout(() => checkAchievements(), 250);
    }
  }));

  setSoundEnabled(state.settings.sound);
  setMusicEnabled(state.settings.music);

  // Achievements earned retroactively (e.g. after an import) plus initial sync.
  setTimeout(() => checkAchievements(), 600);

  // System-theme changes should refresh the meta color.
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    applySettings(getState().settings);
  });

  // Scroll reveals.
  setupReveal();

  // Onboarding.
  if (onboarding && !getState().onboarding.done) {
    setTimeout(() => {
      if (!document.body.classList.contains('game-page')) showOnboarding();
    }, 700);
  }

  // Page load fade-in.
  document.body.style.opacity = '0';
  requestAnimationFrame(() => {
    document.body.style.transition = 'opacity .25s ease';
    document.body.style.opacity = '1';
  });

  return getState();
}

export { $, $$, icon, avatarStyle, NAV };
