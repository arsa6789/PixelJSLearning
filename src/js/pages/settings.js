import { initApp, icon } from '../core/app.js';
import {
  getState,
  exportSave,
  importSave,
  levelFromXP,
  resetProgress,
  subscribe,
  updateSettings,
} from '../core/state.js';
import { applySettings, confirmDialog, toast } from '../core/ui.js';
import { playSound, setMusicEnabled, setSoundEnabled, unlockAudio } from '../core/audio.js';
import { dateLabel, downloadFile, relativeTime } from '../core/utils.js';

initApp({ page: 'settings' });

document.querySelectorAll('[data-icon-slot]').forEach((node) => {
  node.innerHTML = icon(node.dataset.iconSlot);
  node.classList.add('icon');
});
document.querySelectorAll('[data-btn-icon]').forEach((node) => {
  node.insertAdjacentHTML('afterbegin', icon(node.dataset.btnIcon));
});

const state = getState();

/* ---------------------------------------------------------------- reflect settings */
function renderControls() {
  const settings = getState().settings;
  document.querySelectorAll('[data-toggle]').forEach((button) => {
    const key = button.dataset.toggle;
    const on = Boolean(settings[key]);
    button.setAttribute('aria-checked', on ? 'true' : 'false');
  });
  document.querySelectorAll('[data-theme-choice]').forEach((button) => {
    button.setAttribute('aria-pressed', settings.theme === button.dataset.themeChoice ? 'true' : 'false');
  });
  document.querySelectorAll('[data-text-choice]').forEach((button) => {
    button.setAttribute('aria-pressed', settings.text === button.dataset.textChoice ? 'true' : 'false');
  });
}

/* ---------------------------------------------------------------- save status */
function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function renderSaveStatus() {
  const current = getState();
  const level = levelFromXP(current.xp);
  const saveSize = new Blob([JSON.stringify(current)]).size;
  const set = (selector, value) => {
    const node = document.querySelector(selector);
    if (node) node.textContent = value;
  };
  set('[data-save-name]', current.profile.name || 'Adventurer');
  set('[data-save-level]', `${level.level} · ${level.title}`);
  set('[data-save-size]', formatBytes(saveSize));
  set('[data-save-updated]', relativeTime(current.updatedAt));
  if (navigator.storage?.estimate) {
    navigator.storage.estimate().then((estimate) => {
      if (estimate?.quota) set('[data-save-storage]', `${formatBytes(estimate.usage || saveSize)} of ${formatBytes(estimate.quota)}`);
    }).catch(() => {});
  }
}

/* ---------------------------------------------------------------- toggles */
document.querySelectorAll('[data-toggle]').forEach((button) => {
  button.addEventListener('click', () => {
    const key = button.dataset.toggle;
    const next = !getState().settings[key];
    updateSettings({ [key]: next });
    if (key === 'sound') setSoundEnabled(next);
    if (key === 'music') setMusicEnabled(next);
    if (key === 'sound' && next) {
      unlockAudio();
      playSound('success');
    }
    if (key === 'music' && next) {
      unlockAudio();
      playSound('open');
    }
    renderControls();
    toast({
      type: 'info',
      title: next ? 'Enabled' : 'Disabled',
      text: key === 'animations' ? 'Animated details updated.' : key === 'music' ? 'Background music updated.' : 'Sound effects updated.',
      iconName: key === 'music' ? 'music' : key === 'animations' ? 'sparkles' : 'volume',
      duration: 2400,
    });
    renderSaveStatus();
  });
});

/* ---------------------------------------------------------------- theme + text */
document.querySelectorAll('[data-theme-choice]').forEach((button) => {
  button.addEventListener('click', () => {
    updateSettings({ theme: button.dataset.themeChoice });
    applySettings(getState().settings);
    renderControls();
    playSound('click');
    renderSaveStatus();
  });
});

document.querySelectorAll('[data-text-choice]').forEach((button) => {
  button.addEventListener('click', () => {
    updateSettings({ text: button.dataset.textChoice });
    applySettings(getState().settings);
    renderControls();
    playSound('click');
    renderSaveStatus();
  });
});

/* ---------------------------------------------------------------- sound test */
document.querySelector('[data-test-sound]')?.addEventListener('click', async () => {
  unlockAudio();
  if (!getState().settings.sound) {
    toast({ type: 'info', title: 'Sound effects are off', text: 'Turn on “Sound effects” above, then try again.', iconName: 'volume-x' });
    return;
  }
  playSound('click');
  setTimeout(() => playSound('shard'), 220);
  setTimeout(() => playSound('success'), 460);
  toast({ type: 'success', title: 'That is the sound kit', text: 'Short synthesised tones — no downloads.', iconName: 'music' });
});

/* ---------------------------------------------------------------- export */
document.querySelector('[data-export]')?.addEventListener('click', () => {
  const stamp = new Date().toISOString().slice(0, 10);
  downloadFile(`javascript-adventure-save-${stamp}.json`, exportSave(), 'application/json');
  playSound('success');
  toast({ type: 'success', title: 'Backup exported', text: 'Keep the file somewhere safe. Import it on any browser.', iconName: 'download' });
});

/* ---------------------------------------------------------------- import */
const fileInput = document.querySelector('[data-import-file]');
document.querySelector('[data-import]')?.addEventListener('click', () => fileInput?.click());

fileInput?.addEventListener('change', async () => {
  const file = fileInput.files?.[0];
  fileInput.value = '';
  if (!file) return;
  let data;
  try {
    const text = await file.text();
    data = JSON.parse(text);
  } catch (error) {
    toast({ type: 'error', title: 'That file could not be read', text: 'Choose a JSON save exported from this app.', iconName: 'alert' });
    playSound('error');
    return;
  }
  if (!data || typeof data !== 'object' || !data.profile) {
    toast({ type: 'error', title: 'Not a JavaScript Adventure save', text: 'The file is missing a profile.', iconName: 'alert' });
    playSound('error');
    return;
  }
  const lessons = Object.values(data.lessons || {}).filter((record) => record?.completedAt).length;
  const level = levelFromXP(data.xp || 0);
  const confirmed = await confirmDialog({
    title: 'Replace this save?',
    message: `This backup belongs to <strong>${String(data.profile.name || 'Adventurer').replace(/[<>&"]/g, '')}</strong> — level ${level.level}, ${lessons} lesson${lessons === 1 ? '' : 's'} completed. Your current progress will be replaced.`,
    confirmLabel: 'Import and replace',
    cancelLabel: 'Keep current save',
    tone: 'danger',
    iconName: 'upload',
  });
  if (!confirmed) return;
  try {
    importSave(data);
    applySettings(getState().settings);
    setSoundEnabled(getState().settings.sound);
    setMusicEnabled(getState().settings.music);
    toast({ type: 'success', title: 'Save imported', text: 'Your adventure has been restored. Reloading…', iconName: 'check' });
    renderControls();
    renderSaveStatus();
    setTimeout(() => window.location.reload(), 900);
  } catch (error) {
    toast({ type: 'error', title: 'Import failed', text: error.message || 'The save file is damaged.', iconName: 'alert' });
  }
});

/* ---------------------------------------------------------------- reset */
document.querySelector('[data-reset-progress]')?.addEventListener('click', async () => {
  const confirmed = await confirmDialog({
    title: 'Erase all progress?',
    message: 'Your lessons, XP, coins, achievements, streak and adventure position will be deleted from this browser. This cannot be undone.',
    confirmLabel: 'Yes, erase everything',
    cancelLabel: 'Keep my adventure',
    tone: 'danger',
    iconName: 'trash',
  });
  if (!confirmed) return;
  resetProgress();
  applySettings(getState().settings);
  toast({ type: 'info', title: 'A fresh start', text: 'Progress cleared. Welcome back to Starter Village.', iconName: 'sparkles' });
  playSound('close');
  setTimeout(() => { window.location.href = '/'; }, 1000);
});

/* ---------------------------------------------------------------- init */
renderControls();
renderSaveStatus();

subscribe(({ type }) => {
  if (['change', 'settings-update', 'profile-update', 'save-imported', 'progress-reset'].includes(type)) {
    renderControls();
    renderSaveStatus();
  }
});
