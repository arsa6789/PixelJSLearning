import { initApp, icon } from '../core/app.js';
import {
  WORLDS,
  getOverallProgress,
  getState,
  getStreakDayKeys,
  getWorldProgress,
  isWorldUnlocked,
  levelFromXP,
  subscribe,
  updateProfile,
} from '../core/state.js';
import { ACHIEVEMENTS, isUnlocked } from '../core/achievements.js';
import { AVATARS } from '../core/config.js';
import { avatarStyle, openModal, toast } from '../core/ui.js';
import { escapeHTML, dateLabel, relativeTime } from '../core/utils.js';
import { playSound } from '../core/audio.js';

initApp({ page: 'profile' });

document.querySelectorAll('[data-icon-slot]').forEach((node) => {
  node.innerHTML = icon(node.dataset.iconSlot);
  node.classList.add('icon');
});

const ACTIVITY_ICON = {
  lesson: 'book',
  challenge: 'target',
  mission: 'flag',
  boss: 'sword',
  collect: 'sparkles',
  achievement: 'trophy',
};

function setText(selector, value) {
  const node = document.querySelector(selector);
  if (node) node.textContent = value;
}

function renderHero() {
  const state = getState();
  const level = levelFromXP(state.xp);
  const avatar = document.querySelector('[data-profile-avatar]');
  if (avatar) {
    avatar.style.cssText = avatarStyle(state.profile.avatar || 'hero');
    avatar.className = `profile-avatar ${state.profile.avatar === 'hero' ? '' : 'profile-avatar--npc'}`;
    avatar.setAttribute('role', 'img');
    avatar.setAttribute('aria-label', `Avatar of ${state.profile.name}`);
  }
  setText('[data-name]', state.profile.name || 'Adventurer');
  setText('[data-title]', `${state.profile.title || level.title} · Level ${level.level}`);
  setText('[data-meta="level"]', `Level ${level.level} · ${level.title}`);
  setText('[data-meta="streak"]', `${state.streak.count || 0} day streak`);
  setText('[data-meta="joined"]', `Joined ${dateLabel(state.createdAt || new Date().toISOString())}`);
  setText('[data-level-number]', level.level);
  setText('[data-level-hint]', `${level.title} — ${level.needed - level.into} XP until level ${level.level + 1}.`);
  setText('[data-level-xp]', `${state.xp} XP`);
  setText('[data-level-current]', `${level.into} / ${level.needed} XP into this level`);
  setText('[data-level-next]', `${level.next} XP total for level ${level.level + 1}`);
  const bar = document.querySelector('[data-level-bar]');
  if (bar) bar.style.width = `${level.progress}%`;

  setText('[data-stat="xp"]', state.stats.xpEarned || 0);
  setText('[data-stat="coins"]', state.coins || 0);
  setText('[data-stat="runs"]', state.stats.runs || 0);
  setText('[data-stat="lines"]', state.stats.codeLines || 0);
}

function renderJourney() {
  const state = getState();
  const items = [
    { label: 'Lessons', value: state.stats.lessonsCompleted || 0, iconName: 'book' },
    { label: 'Challenges', value: state.stats.challengesCompleted || 0, iconName: 'target' },
    { label: 'Missions', value: state.stats.missionsCompleted || 0, iconName: 'flag' },
    { label: 'Bosses calmed', value: state.stats.bossesDefeated || 0, iconName: 'sword' },
    { label: 'Code shards', value: state.stats.collectibles || 0, iconName: 'sparkles' },
    { label: 'Quiz answers', value: state.stats.quizCorrect || 0, iconName: 'circle-check' },
    { label: 'Hints used', value: state.stats.hintsUsed || 0, iconName: 'lightbulb' },
    { label: 'Pages visited', value: (state.stats.visitedPages || []).length, iconName: 'compass' },
  ];
  const mount = document.querySelector('[data-journey-stats]');
  if (mount) {
    mount.innerHTML = items.map((item) => `
      <div class="stat-card">
        <span class="icon-tile icon-tile--teal" style="width:1.9rem;height:1.9rem">${icon(item.iconName)}</span>
        <div>
          <div class="stat-card__value" style="font-size:1.25rem">${item.value}</div>
          <div class="stat-card__label">${item.label}</div>
        </div>
      </div>
    `).join('');
  }
}

function renderWorlds() {
  const state = getState();
  const mount = document.querySelector('[data-world-progress]');
  if (!mount) return;
  mount.innerHTML = WORLDS.map((world) => {
    const progress = getWorldProgress(world.id);
    const unlocked = isWorldUnlocked(world.id);
    const done = state.worlds[world.id]?.bossDefeated;
    return `
      <a class="profile-world-row" href="${unlocked ? `/adventure.html?world=${world.id}` : '/worlds.html'}" style="text-decoration:none;color:inherit">
        <img src="${world.art}" alt="" loading="lazy" width="44" height="30">
        <span>
          <span class="profile-world-row__name">${done ? icon('check') : unlocked ? icon('compass') : icon('lock')} ${escapeHTML(world.name)}</span>
          <span class="progress" style="margin-top:.25rem"><i class="progress__fill" style="width:${progress.percent}%"></i></span>
        </span>
        <span class="profile-world-row__pct">${progress.percent}%</span>
      </a>
    `;
  }).join('');
  setText('[data-overall]', `${getOverallProgress().percent}% complete`);
}

function renderActivity() {
  const state = getState();
  const mount = document.querySelector('[data-activity]');
  if (!mount) return;
  if (!state.activity?.length) {
    mount.innerHTML = `
      <div class="empty-state" style="padding:1.4rem">
        <span class="icon-tile icon-tile--gold">${icon('footprints')}</span>
        <h3 style="font-size:1rem">No footprints yet</h3>
        <p class="muted" style="font-size:.84rem">Finish a lesson, run some code or help a villager and it will appear here.</p>
        <a class="btn btn--primary btn--sm" href="/lesson.html">Start a lesson</a>
      </div>
    `;
    return;
  }
  mount.innerHTML = state.activity.slice(0, 8).map((item) => `
    <div class="profile-quest" style="align-items:center">
      <span class="icon-tile icon-tile--green" style="width:1.9rem;height:1.9rem;flex:none">${icon(ACTIVITY_ICON[item.kind] || 'sparkles')}</span>
      <span style="flex:1;min-width:0">
        <strong style="font-size:.84rem">${escapeHTML(item.title)}</strong>
        ${item.detail ? `<span class="muted" style="display:block;font-size:.76rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHTML(item.detail)}</span>` : ''}
      </span>
      <span class="muted" style="font-size:.72rem;white-space:nowrap">${relativeTime(item.at)}</span>
    </div>
  `).join('');
}

function renderDaily() {
  const state = getState();
  const mount = document.querySelector('[data-daily-quests]');
  setText('[data-daily-date]', `A fresh set each day · ${dateLabel(state.daily?.date || new Date().toISOString())}`);
  if (!mount) return;
  const quests = state.daily?.quests || [];
  if (!quests.length) {
    mount.innerHTML = '<p class="muted" style="font-size:.84rem">Quests will appear after your next visit.</p>';
    return;
  }
  mount.innerHTML = quests.map((quest) => {
    const percent = Math.min(100, Math.round(((quest.progress || 0) / (quest.target || 1)) * 100));
    return `
      <div class="profile-quest ${quest.claimed ? 'is-done' : ''}">
        <span class="dot">${quest.claimed ? icon('check') : icon(quest.icon || 'flag')}</span>
        <span style="flex:1;min-width:0">
          <strong style="font-size:.84rem">${escapeHTML(quest.title)}</strong>
          <span class="muted" style="display:block;font-size:.74rem">${escapeHTML(quest.desc)} · +${quest.xp} XP</span>
          <span class="progress" style="margin-top:.3rem"><i class="progress__fill" style="width:${percent}%"></i></span>
        </span>
        <span class="muted" style="font-size:.7rem;font-weight:900;white-space:nowrap">${quest.progress || 0}/${quest.target}</span>
      </div>
    `;
  }).join('');
}

function renderStreak() {
  const state = getState();
  setText('[data-streak-label]', state.streak.count > 0 ? `${state.streak.count} day${state.streak.count === 1 ? '' : 's'} in a row` : 'Start a streak today');
  const mount = document.querySelector('[data-streak-week]');
  if (!mount) return;
  mount.innerHTML = getStreakDayKeys(7).map((day) => {
    const label = day.today ? 'Today' : new Date(`${day.key}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
    return `<span class="streak-day ${day.done ? 'is-done' : ''} ${day.today ? 'is-today' : ''}">
      <i>${day.done ? icon('flame') : new Date(`${day.key}T12:00:00`).getDate()}</i>
      <span>${label}</span>
    </span>`;
  }).join('');
}

function renderAchievements() {
  const unlocked = ACHIEVEMENTS.filter((achievement) => isUnlocked(achievement.id));
  setText('[data-achievement-count]', `${unlocked.length} of ${ACHIEVEMENTS.length} unlocked`);
  const mount = document.querySelector('[data-achievement-mini]');
  if (!mount) return;
  const latest = [...unlocked].sort((a, b) => {
    const aDate = getState().achievements[a.id]?.unlockedAt || '';
    const bDate = getState().achievements[b.id]?.unlockedAt || '';
    return bDate.localeCompare(aDate);
  }).slice(0, 6);
  mount.innerHTML = latest.length
    ? latest.map((achievement) => `
        <span class="medallion medallion--${achievement.tone || 'gold'}" style="width:2.4rem;height:2.4rem" data-tip="${escapeHTML(achievement.name)}" role="img" aria-label="${escapeHTML(achievement.name)}">${icon(achievement.icon)}</span>
      `).join('')
    : `<p class="muted" style="font-size:.82rem">Your first medal is waiting. Run a line of code to begin.</p>`;
}

function renderAll() {
  renderHero();
  renderJourney();
  renderWorlds();
  renderActivity();
  renderDaily();
  renderStreak();
  renderAchievements();
}

/* ---------------------------------------------------------------- edit profile */
function openEditor() {
  const state = getState();
  let choice = state.profile.avatar || 'hero';
  const content = `
    <form data-profile-form style="display:grid;gap:.9rem" novalidate>
      <label class="field">
        <span class="field-label">Adventurer name</span>
        <input class="input" name="name" maxlength="24" value="${escapeHTML(state.profile.name || '')}" autocomplete="nickname" required>
        <span class="field-hint">Up to 24 characters. This is only stored in your browser.</span>
      </label>
      <label class="field">
        <span class="field-label">Title <span class="muted" style="font-weight:600">(optional)</span></span>
        <input class="input" name="title" maxlength="32" value="${escapeHTML(state.profile.title || '')}" placeholder="e.g. Keeper of the Lantern">
        <span class="field-hint">Leave blank to use your level title: ${escapeHTML(levelFromXP(state.xp).title)}.</span>
      </label>
      <div class="field">
        <span class="field-label">Avatar</span>
        <div class="avatar-grid" role="group" aria-label="Choose an avatar">
          ${AVATARS.map((avatar) => `
            <button type="button" class="avatar-option" data-edit-avatar="${avatar.id}" aria-pressed="${avatar.id === choice}" aria-label="${avatar.name}" style="${avatarStyle(avatar.sprite)}"></button>
          `).join('')}
        </div>
      </div>
    </form>
  `;

  const modal = openModal({
    title: 'Edit your profile',
    subtitle: 'Nothing here is uploaded. It lives in this browser with your progress.',
    content,
    size: 'wide',
    actions: [
      { label: 'Cancel', variant: 'btn--outline' },
      {
        label: 'Save profile',
        variant: 'btn--primary',
        icon: 'check',
        close: false,
        onClick: (close) => {
          const form = modal.panel.querySelector('[data-profile-form]');
          const name = form.name.value.trim();
          if (!name) {
            form.name.focus();
            toast({ type: 'error', title: 'A name is needed', text: 'Even “Adventurer” works.', iconName: 'alert' });
            playSound('error');
            return false;
          }
          updateProfile({ name, title: form.title.value.trim(), avatar: choice });
          toast({ type: 'success', title: 'Profile updated', text: `Welcome back, ${name}.`, iconName: 'user' });
          playSound('success');
          renderAll();
          close();
          return false;
        },
      },
    ],
    onOpen: (panel) => {
      panel.querySelectorAll('[data-edit-avatar]').forEach((button) => {
        button.addEventListener('click', () => {
          choice = button.dataset.editAvatar;
          panel.querySelectorAll('[data-edit-avatar]').forEach((node) => {
            node.setAttribute('aria-pressed', node === button ? 'true' : 'false');
          });
          playSound('click');
        });
      });
    },
  });
  return modal;
}

document.querySelector('[data-edit-profile]')?.addEventListener('click', openEditor);

subscribe(({ type }) => {
  if (['profile-update', 'change', 'levelup', 'quests-complete'].includes(type)) renderAll();
});

renderAll();
