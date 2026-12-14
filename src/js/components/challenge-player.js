import { createEditor } from '../core/editor.js';
import { Sandbox, validateResults } from '../core/sandbox.js';
import {
  completeChallenge,
  isChallengeDone,
  recordRun,
  useHint,
} from '../core/state.js';
import { DIFFICULTY_LABELS, TOPIC_ICONS } from '../core/config.js';
import { icon } from '../core/utils/icons.js';
import { confetti, toast } from '../core/ui.js';
import { playSound } from '../core/audio.js';
import { createConsole } from './console-view.js';

const KIND_LABEL = {
  mission: 'Story mission',
  boss: 'Boss battle',
  challenge: 'Practice challenge',
  practice: 'Lesson practice',
};

function testIcon(pass) {
  return pass ? icon('circle-check') : icon('circle-x');
}

/**
 * Builds the full interactive challenge workspace and returns its element.
 * Works inline (lesson practice) and inside the challenge modal.
 */
export function createChallengePlayer({
  challenge,
  onComplete = null,
  onRun = null,
  compact = false,
  autofocus = false,
} = {}) {
  const alreadyDone = isChallengeDone(challenge.id);
  const done = alreadyDone;

  const root = document.createElement('div');
  root.className = 'challenge-player';

  const topicChips = (challenge.topics || [])
    .map((topic) => `<span class="tag tag--ink">${icon(TOPIC_ICONS[topic] || 'code')}${topic}</span>`)
    .join('');

  root.innerHTML = `
    <div class="challenge-player__head">
      <span class="tag tag--${challenge.kind === 'boss' ? 'coral' : challenge.kind === 'mission' ? 'gold' : 'teal'}">${icon(challenge.kind === 'boss' ? 'sword' : challenge.kind === 'mission' ? 'flag' : 'target')}${KIND_LABEL[challenge.kind] || 'Challenge'}</span>
      <span class="tag diff--${challenge.difficulty || 'beginner'}"><i class="diff-dot"></i>${DIFFICULTY_LABELS[challenge.difficulty] || 'Beginner'}</span>
      <span class="xp-reward">${icon('zap')} +${challenge.xp ?? 20} XP</span>
      ${done ? `<span class="tag tag--green">${icon('check')} Completed</span>` : ''}
      <span style="margin-left:auto;display:flex;gap:.3rem;flex-wrap:wrap">${topicChips}</span>
    </div>
    <div class="challenge-copy">
      <p class="challenge-brief">${challenge.brief || ''}</p>
      ${challenge.story ? `<p class="challenge-story">“${challenge.story}”</p>` : ''}
      ${challenge.instructions?.length
        ? `<ol class="challenge-instructions">${challenge.instructions.map((step) => `<li>${step}</li>`).join('')}</ol>`
        : ''}
      ${challenge.expected ? `<div class="challenge-expected"><strong>Success looks like</strong>${challenge.expected}</div>` : ''}
    </div>
    <div class="challenge-workbench">
      <div class="challenge-workbench__code">
        <div data-editor></div>
        <div class="challenge-actions">
          <button type="button" class="btn btn--gold btn--sm" data-hint-btn>${icon('lightbulb')} Need a hint?</button>
          <span class="muted" style="font-size:.76rem">${icon('key')} <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Enter</kbd> to run</span>
        </div>
        <div data-hints></div>
      </div>
      <div class="challenge-workbench__side">
        <div data-console></div>
        <div class="validation validation--neutral" data-results>
          <div class="validation__title">${icon('circle-dashed')} Checks</div>
          <p style="font-size:.82rem;margin:0">Run your code to check ${challenge.tests?.length || 0} thing${challenge.tests?.length === 1 ? '' : 's'}.</p>
        </div>
        <div data-banner></div>
      </div>
    </div>
  `;

  const editor = createEditor({
    value: challenge.starter || '// Your code here\n',
    filename: 'challenge.js',
    minHeight: compact ? 150 : 190,
    runLabel: 'Check my code',
    onRun: () => run(),
    onReset: () => {
      editor.value = challenge.starter || '// Your code here\n';
      resultsPanel.className = 'validation validation--neutral';
      resultsPanel.innerHTML = `
        <div class="validation__title">${icon('circle-dashed')} Checks</div>
        <p style="font-size:.82rem;margin:0">Run your code to check ${challenge.tests?.length || 0} thing${challenge.tests?.length === 1 ? '' : 's'}.</p>
      `;
      consoleView.clear();
      playSound('click');
    },
  });
  root.querySelector('[data-editor]').append(editor.element);

  const consoleView = createConsole({ title: 'Output', empty: 'Your console and alerts will appear here.' });
  root.querySelector('[data-console]').append(consoleView.element);

  const resultsPanel = root.querySelector('[data-results]');
  const banner = root.querySelector('[data-banner]');
  const hintsMount = root.querySelector('[data-hints]');
  const hintBtn = root.querySelector('[data-hint-btn]');

  const sandbox = new Sandbox({
    container: root.querySelector('.challenge-workbench__code'),
    onLog: (level, text) => consoleView.append(level, text),
    frameClass: 'fixture-frame fixture-frame--hidden',
    title: 'Challenge output preview',
  });

  let running = false;
  let hintsShown = 0;
  let completedNow = false;

  function showBanner() {
    banner.innerHTML = `
      <div class="challenge-result-banner">
        ${icon('circle-check')}
        <div>
          <strong style="font-family:var(--font-display);font-size:1.05rem">Challenge complete!</strong>
          <div style="font-size:.82rem">+${challenge.xp ?? 20} XP and +${challenge.coins ?? 8} coins added to your journey.</div>
        </div>
      </div>
    `;
  }

  function renderResults(payload) {
    const { results = [], error, timedOut } = payload;
    const summary = validateResults(results);
    const logsHelp = payload.logs?.length ? `Console recorded ${payload.logs.length} line${payload.logs.length === 1 ? '' : 's'}.` : '';

    let tone = 'validation--neutral';
    let title = 'Checks';
    if (error) {
      tone = 'validation--error';
      title = timedOut ? 'The code ran too long' : 'The code hit an error';
    } else if (summary.all) {
      tone = 'validation--success';
      title = 'All checks passed';
    } else if (summary.any) {
      tone = 'validation--partial';
      title = 'Nearly there';
    } else {
      tone = 'validation--error';
      title = 'Not passing yet';
    }

    resultsPanel.className = `validation ${tone}`;
    resultsPanel.innerHTML = `
      <div class="validation__title">${icon(summary.all ? 'circle-check' : error ? 'alert' : 'circle-dashed')} ${title}</div>
      ${error ? `<p style="font-size:.84rem;margin:0 0 .35rem">${error.message}</p>` : ''}
      ${summary.all ? `<p style="font-size:.84rem;margin:0 0 .35rem">Every requirement is met. Well done, adventurer.</p>` : ''}
      ${results.length ? `<ul class="validation__list">
        ${results.map((result) => `
          <li class="${result.pass ? 'ok' : 'bad'}">
            ${testIcon(result.pass)}
            <span>
              <strong>${result.label}</strong>
              ${!result.pass && result.actual ? `<span style="display:block;font-size:.78rem;opacity:.85">Got: ${result.actual}</span>` : ''}
              ${!result.pass && result.expected ? `<span style="display:block;font-size:.78rem;opacity:.85">Expected: ${result.expected}</span>` : ''}
            </span>
          </li>
        `).join('')}
      </ul>` : ''}
      ${!results.length && !error ? `<p style="font-size:.82rem;margin:0">${logsHelp}</p>` : ''}
    `;

    editor.setStatus(summary.all ? 'is-ok' : 'is-bad', summary.all ? 'All checks passed' : `${summary.passed}/${summary.total} checks passed`);

    if (summary.all && !completedNow) {
      completedNow = true;
      const wasDone = done;
      completeChallenge(challenge);
      showBanner();
      if (!wasDone) {
        confetti({ count: 56 });
        playSound('success');
        toast({
          type: 'reward',
          title: 'Challenge complete!',
          text: `${challenge.title} · +${challenge.xp ?? 20} XP, +${challenge.coins ?? 8} coins`,
          iconName: challenge.kind === 'boss' ? 'sword' : challenge.kind === 'mission' ? 'flag' : 'target',
          duration: 4800,
        });
      }
      onComplete?.(payload);
    }
  }

  async function run() {
    if (running) return;
    running = true;
    editor.setBusy(true);
    consoleView.clear();
    consoleView.append('system', 'Running your code…');
    editor.setStatus('is-running', 'Checking…');
    try {
      const payload = await sandbox.run({
        code: editor.getValue(),
        tests: challenge.tests || [],
        fixture: challenge.fixture || '',
        setup: challenge.setup || '',
        clicks: challenge.clicks || [],
        inputs: challenge.inputs || [],
        timeout: 4000,
      });
      for (const alert of payload.alerts || []) consoleView.append('alert', `alert: ${alert}`);
      if (payload.error && !payload.timedOut) consoleView.append('error', payload.error.message);
      if (payload.timedOut) consoleView.append('error', 'Stopped the runaway code. Check for a loop that never ends.');
      if (!payload.error) consoleView.append('result', 'Code finished.');
      consoleView.summary(payload);
      renderResults(payload);
      const summary = validateResults(payload.results || []);
      recordRun({ code: editor.getValue(), success: summary.all, challengeId: challenge.id });
      onRun?.(payload);
    } catch (error) {
      consoleView.append('error', error.message || String(error));
      resultsPanel.className = 'validation validation--error';
      resultsPanel.innerHTML = `<div class="validation__title">${icon('alert')} The preview failed to start</div><p style="font-size:.84rem;margin:0">${error.message || 'Try reloading the page.'}</p>`;
      editor.setStatus('is-bad', 'Error');
    } finally {
      running = false;
      editor.setBusy(false);
    }
  }

  hintBtn.addEventListener('click', () => {
    const hints = challenge.hints || [];
    if (!hints.length) {
      hintBtn.disabled = true;
      return;
    }
    if (hintsShown >= hints.length) {
      hintBtn.innerHTML = `${icon('lightbulb')} All hints shown`;
      hintBtn.disabled = true;
      return;
    }
    hintsShown += 1;
    useHint(challenge.id);
    hintsMount.innerHTML = `
      <div class="hint-box">
        <div class="hint-levels">${hints.map((_, i) => `<span class="hint-level" style="${i < hintsShown ? '' : 'opacity:.4'}">Hint ${i + 1}</span>`).join('')}</div>
        <ol style="margin:0;padding-left:1.1rem;display:grid;gap:.3rem">
          ${hints.slice(0, hintsShown).map((hint) => `<li>${hint}</li>`).join('')}
        </ol>
      </div>
    `;
    if (hintsShown >= hints.length) {
      hintBtn.innerHTML = `${icon('check')} All hints shown`;
      hintBtn.disabled = true;
    }
    playSound('open');
  });

  if (done) showBanner();

  // Expose just the useful bits to page code.
  root._player = { run, editor, sandbox };
  if (autofocus) setTimeout(() => editor.focus(), 80);
  return root;
}

/** Opens a challenge in a wide modal, wiring mission/boss completion. */
export function openChallengeModal({ challenge, onComplete = null, onClose = null } = {}) {
  return import('../core/ui.js').then(({ openModal }) => {
    const modal = openModal({
      title: challenge.title,
      subtitle: challenge.brief ? 'Read the brief, write the code, then check your work.' : '',
      size: 'full',
      className: 'challenge-modal',
      content: '',
      onClose,
      onOpen: (panel) => {
        const player = createChallengePlayer({
          challenge,
          onComplete: (payload) => {
            onComplete?.(payload, challenge);
          },
        });
        panel.querySelector('.modal-body').append(player);
      },
      actions: [],
    });
    return modal;
  });
}
