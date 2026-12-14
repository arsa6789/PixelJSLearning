import { initApp, icon } from '../core/app.js';
import {
  completeLesson,
  getState,
  isChallengeDone,
  isLessonDone,
  markQuizPassed,
  WORLDS,
} from '../core/state.js';
import { LESSONS, LESSON_MAP, lessonsForWorld, nextLessonId, previousLessonId } from '../../data/lessons.js';
import { codeBlock, lineExplanations } from '../components/code-view.js';
import { renderVisual } from '../components/lesson-visual.js';
import { createDemo } from '../components/demo.js';
import { createChallengePlayer } from '../components/challenge-player.js';
import { confetti, toast } from '../core/ui.js';
import { playSound } from '../core/audio.js';
import { escapeHTML, parseQuery, setQuery } from '../core/utils.js';
import { TOPIC_ICONS } from '../core/config.js';

initApp({ page: 'lesson' });

const state = getState();
const query = parseQuery();

/* ---------------------------------------------------------------- pick lesson */
function pickLesson() {
  if (query.lesson && LESSON_MAP[query.lesson]) return LESSON_MAP[query.lesson];
  if (query.world) {
    const first = lessonsForWorld(query.world)[0];
    if (first) return first;
  }
  const unfinished = LESSONS.find((lesson) => !isLessonDone(lesson.id));
  return unfinished || LESSONS[0];
}

const lesson = pickLesson();
const world = WORLDS.find((w) => w.id === lesson.worldId) || WORLDS[0];
const worldLessons = lessonsForWorld(lesson.worldId);
const lessonIndex = LESSONS.findIndex((l) => l.id === lesson.id);

let practicePassed = isChallengeDone(`practice-${lesson.id}`);
let quizPassed = Boolean(state.lessons[lesson.id]?.quizCorrect);
let demoRan = false;
let finished = false;

/* ---------------------------------------------------------------- heading */
function renderHeading() {
  document.title = `${lesson.title} — JavaScript Adventure`;
  const bg = document.querySelector('[data-lesson-bg]');
  if (bg) bg.innerHTML = `<img src="${world.art}" alt="">`;
  const crumb = document.querySelector('[data-lesson-crumb]');
  if (crumb) crumb.textContent = lesson.title;
  const heading = document.querySelector('[data-lesson-heading]');
  if (!heading) return;
  heading.innerHTML = `
    <span class="eyebrow">World ${world.number} · ${escapeHTML(world.name)}</span>
    <h1 style="margin-top:.6rem">${escapeHTML(lesson.title)}</h1>
    <p class="lede" style="margin-top:.8rem">${escapeHTML(lesson.summary)}</p>
    <div class="challenge-meta" style="margin-top:1.1rem">
      <span class="tag tag--gold">${icon('clock')} ${lesson.minutes} min</span>
      <span class="tag tag--green">${icon('zap')} ${lesson.xp} XP lesson reward</span>
      <span class="tag tag--ink">${icon('book')} Lesson ${lessonIndex + 1} of ${LESSONS.length}</span>
      ${isLessonDone(lesson.id) ? `<span class="tag tag--green">${icon('check')} Completed</span>` : ''}
    </div>
  `;
}

/* ---------------------------------------------------------------- nav */
function renderNav() {
  const mount = document.querySelector('[data-lesson-nav]');
  if (!mount) return;
  mount.innerHTML = `
    <div class="panel__head" style="margin-bottom:.6rem">
      <div>
        <h2 class="panel__title" style="font-size:1.02rem">${icon('map')} ${escapeHTML(world.name)}</h2>
        <p class="panel__hint">${worldLessons.length} lessons</p>
      </div>
    </div>
    <div class="lesson-nav-list">
      ${worldLessons.map((item, i) => `
        <a class="lesson-nav-item ${item.id === lesson.id ? 'is-active' : ''} ${isLessonDone(item.id) ? 'is-done' : ''}" href="/lesson.html?lesson=${item.id}" ${item.id === lesson.id ? 'aria-current="page"' : ''}>
          <span class="lesson-nav-index">${isLessonDone(item.id) ? icon('check') : i + 1}</span>
          <span>${escapeHTML(item.title)}</span>
        </a>
      `).join('')}
    </div>
    <label class="field-label" for="world-select" style="margin-top:.9rem">Jump to a world</label>
    <select class="select" id="world-select" data-world-select>
      ${WORLDS.map((w) => `<option value="${w.id}" ${w.id === world.id ? 'selected' : ''}>World ${w.number} · ${escapeHTML(w.name)}</option>`).join('')}
    </select>
  `;
  mount.querySelector('[data-world-select]')?.addEventListener('change', (event) => {
    window.location.href = `/lesson.html?world=${event.target.value}`;
  });
}

/* ---------------------------------------------------------------- checklist */
function checklistData() {
  return [
    { label: 'Meet the idea', done: true, iconName: 'book' },
    { label: 'Run the example', done: demoRan, iconName: 'terminal' },
    { label: 'Finish the practice', done: practicePassed, iconName: 'target' },
    { label: 'Pass the knowledge check', done: quizPassed, iconName: 'circle-check' },
  ];
}

function renderChecklist() {
  const mount = document.querySelector('[data-lesson-checklist]');
  if (!mount) return;
  const items = checklistData();
  const done = items.filter((i) => i.done).length;
  mount.innerHTML = `
    <h2 class="panel__title" style="font-size:1rem">${icon('circle-check')} Lesson steps</h2>
    <div class="progress" style="margin:.6rem 0 .7rem"><i class="progress__fill" style="width:${(done / items.length) * 100}%;--bar:#5fae5a"></i></div>
    <div class="lesson-nav-list">
      ${items.map((item) => `
        <span class="lesson-nav-item ${item.done ? 'is-done' : ''}" style="cursor:default">
          <span class="lesson-nav-index">${item.done ? icon('check') : icon(item.iconName)}</span>
          <span>${item.label}</span>
        </span>
      `).join('')}
    </div>
  `;
}

/* ---------------------------------------------------------------- aside */
function renderAside() {
  const mount = document.querySelector('[data-lesson-aside]');
  if (!mount) return;
  const prev = previousLessonId(lesson.id);
  const next = nextLessonId(lesson.id);
  mount.innerHTML = `
    <h2 class="panel__title" style="font-size:1rem">${icon('compass')} Lesson details</h2>
    <div class="data-stat" style="margin-top:.5rem"><span>World</span><strong>${world.number}</strong></div>
    <div class="data-stat"><span>Reading time</span><strong>${lesson.minutes} min</strong></div>
    <div class="data-stat"><span>Lesson XP</span><strong>+${lesson.xp}</strong></div>
    <div class="data-stat"><span>Quiz XP</span><strong>+5</strong></div>
    <div class="data-stat"><span>Practice XP</span><strong>+10</strong></div>
    <div class="divider"></div>
    <p class="muted" style="font-size:.8rem">${escapeHTML(lesson.goal)}</p>
    <div class="divider"></div>
    <div style="display:grid;gap:.4rem">
      ${prev ? `<a class="btn btn--ghost btn--sm" href="/lesson.html?lesson=${prev}">${icon('arrow-left')} Previous</a>` : ''}
      ${next ? `<a class="btn btn--ghost btn--sm" href="/lesson.html?lesson=${next}">Next lesson ${icon('arrow-right')}</a>` : `<a class="btn btn--ghost btn--sm" href="/challenges.html">Boss challenges ${icon('arrow-right')}</a>`}
    </div>
    <div class="divider"></div>
    <p class="muted" style="font-size:.76rem">${icon('key')} Use <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Enter</kbd> to run code in the editor.</p>
  `;
}

/* ---------------------------------------------------------------- completion */
function completionCard() {
  if (!isLessonDone(lesson.id)) return '';
  const next = nextLessonId(lesson.id);
  return `
    <section class="lesson-step panel" data-completion style="border-color:#6aa871">
      <div class="lesson-complete-card" style="border:0;background:transparent;padding:0">
        <span class="icon-tile icon-tile--green">${icon('circle-check')}</span>
        <div>
          <strong style="font-family:var(--font-display);font-size:1.2rem">Lesson complete!</strong>
          <div style="font-size:.88rem">You earned ${lesson.xp} XP and 10 coins. ${next ? 'The next lesson is ready when you are.' : 'The next world is waiting on the map.'}</div>
        </div>
      </div>
      <div class="lesson-actions">
        <a class="btn btn--outline" href="/worlds.html">World map</a>
        <div style="display:flex;gap:.5rem;flex-wrap:wrap">
          <a class="btn btn--gold" href="/adventure.html?world=${world.id}">${icon('gamepad')} Try adventure mode</a>
          ${next ? `<a class="btn btn--primary" href="/lesson.html?lesson=${next}">Next lesson ${icon('arrow-right')}</a>` : `<a class="btn btn--primary" href="/challenges.html">Challenges ${icon('arrow-right')}</a>`}
        </div>
      </div>
    </section>
  `;
}

function maybeFinish({ announce = true } = {}) {
  if (finished) return;
  if (!practicePassed || !quizPassed) return;
  finished = true;
  const wasDone = isLessonDone(lesson.id);
  completeLesson(lesson, { quizCorrect: true, xp: lesson.xp });
  renderChecklist();
  renderAside();
  const mount = document.querySelector('[data-completion-mount]');
  if (mount) mount.innerHTML = completionCard();
  if (!wasDone && announce) {
    confetti({ count: 70 });
    playSound('success');
    toast({
      type: 'reward',
      title: 'Lesson complete!',
      text: `${lesson.title} · +${lesson.xp} XP, +10 coins`,
      iconName: 'book',
      duration: 5000,
    });
  }
}

/* ---------------------------------------------------------------- main */
function renderMain() {
  const mount = document.querySelector('[data-lesson-main]');
  if (!mount) return;

  const practiceChallenge = {
    id: `practice-${lesson.id}`,
    kind: 'practice',
    worldId: lesson.worldId,
    title: lesson.practice.title,
    brief: lesson.practice.brief,
    instructions: lesson.practice.instructions,
    starter: lesson.practice.starter,
    tests: lesson.practice.tests,
    hints: lesson.practice.hints,
    fixture: lesson.practice.fixture || '',
    clicks: lesson.practice.clicks || [],
    setup: lesson.practice.setup || '',
    xp: 10,
    coins: 5,
    topics: [world.topicIds?.[0] || 'syntax'],
    difficulty: 'beginner',
  };

  mount.innerHTML = `
    <section class="lesson-step panel" aria-labelledby="step-goal">
      <div class="lesson-step__head">
        <span class="lesson-step__num">1</span>
        <div>
          <div class="lesson-step__kicker">Your goal</div>
          <h2 class="lesson-step__title" id="step-goal">${escapeHTML(lesson.goal)}</h2>
        </div>
      </div>
      <div class="challenge-expected"><strong>The story so far</strong>${escapeHTML(lesson.analogy.text)}</div>
    </section>

    <section class="lesson-step panel" aria-labelledby="step-idea">
      <div class="lesson-step__head">
        <span class="lesson-step__num">2</span>
        <div>
          <div class="lesson-step__kicker">The idea · ${escapeHTML(lesson.analogy.title)}</div>
          <h2 class="lesson-step__title" id="step-idea">${escapeHTML(lesson.concept.title)}</h2>
        </div>
      </div>
      ${lesson.concept.paragraphs.map((p) => `<p>${p}</p>`).join('')}
      <div class="visual-stage-wrap">${renderVisual(lesson.visual)}</div>
      <ul class="check-list" style="display:grid;gap:.4rem;margin:0;padding:0;list-style:none">
        ${lesson.concept.keyPoints.map((point) => `<li style="display:flex;gap:.5rem;align-items:flex-start;font-size:.9rem"><span style="color:var(--accent);flex:none">${icon('check')}</span><span>${point}</span></li>`).join('')}
      </ul>
    </section>

    <section class="lesson-step panel" aria-labelledby="step-code">
      <div class="lesson-step__head">
        <span class="lesson-step__num">3</span>
        <div>
          <div class="lesson-step__kicker">The example</div>
          <h2 class="lesson-step__title" id="step-code">${escapeHTML(lesson.code.title)}</h2>
        </div>
      </div>
      ${codeBlock(lesson.code.source, { filename: 'example.js', label: 'Read-only' })}
      <h3 style="font-size:1.05rem;margin-top:.3rem">Line by line</h3>
      ${lineExplanations(lesson.lines)}
    </section>

    <section class="lesson-step panel" aria-labelledby="step-demo">
      <div class="lesson-step__head">
        <span class="lesson-step__num">4</span>
        <div>
          <div class="lesson-step__kicker">Try it yourself</div>
          <h2 class="lesson-step__title" id="step-demo">${escapeHTML(lesson.demo.title)}</h2>
        </div>
      </div>
      <p>${escapeHTML(lesson.demo.instructions)}</p>
      <div data-demo></div>
    </section>

    <section class="lesson-step panel" aria-labelledby="step-practice">
      <div class="lesson-step__head">
        <span class="lesson-step__num">5</span>
        <div>
          <div class="lesson-step__kicker">Practice · +10 XP</div>
          <h2 class="lesson-step__title" id="step-practice">${escapeHTML(lesson.practice.title)}</h2>
        </div>
      </div>
      <div data-practice></div>
    </section>

    <section class="lesson-step panel" aria-labelledby="step-quiz">
      <div class="lesson-step__head">
        <span class="lesson-step__num">6</span>
        <div>
          <div class="lesson-step__kicker">Knowledge check · +5 XP</div>
          <h2 class="lesson-step__title" id="step-quiz">${escapeHTML(lesson.quiz.question)}</h2>
        </div>
      </div>
      <div class="quiz-options" data-quiz role="group" aria-labelledby="step-quiz">
        ${lesson.quiz.options.map((option, i) => `
          <button type="button" class="quiz-option ${quizPassed && i === lesson.quiz.correct ? 'is-correct' : ''}" data-quiz-index="${i}" ${quizPassed ? 'disabled' : ''}>
            <span class="quiz-option__mark">${String.fromCharCode(65 + i)}</span>
            <span>${escapeHTML(option)}</span>
          </button>
        `).join('')}
      </div>
      <div class="validation validation--success" data-quiz-result ${quizPassed ? '' : 'hidden'}>
        <div class="validation__title">${icon('circle-check')} Correct!</div>
        <p style="margin:0;font-size:.88rem">${escapeHTML(lesson.quiz.explanation)}</p>
      </div>
      <div class="validation validation--error" data-quiz-retry hidden>
        <div class="validation__title">${icon('circle-x')} Not quite</div>
        <p style="margin:0;font-size:.88rem">Read the idea once more and try another answer. You can retry as many times as you like.</p>
      </div>
    </section>

    <div data-completion-mount>${completionCard()}</div>
  `;

  /* demo */
  const demo = createDemo({
    source: lesson.demo.source,
    fixture: lesson.demo.fixture || '',
    title: lesson.demo.title,
    instructions: '',
    filename: 'demo.js',
    minHeight: 160,
    onRun: () => {
      demoRan = true;
      renderChecklist();
    },
  });
  mount.querySelector('[data-demo]').append(demo.element);

  /* practice */
  const player = createChallengePlayer({
    challenge: practiceChallenge,
    compact: true,
    onComplete: () => {
      practicePassed = true;
      renderChecklist();
      maybeFinish();
    },
  });
  mount.querySelector('[data-practice]').append(player);

  /* quiz */
  const quizMount = mount.querySelector('[data-quiz]');
  const result = mount.querySelector('[data-quiz-result]');
  const retry = mount.querySelector('[data-quiz-retry]');
  quizMount.addEventListener('click', (event) => {
    const button = event.target.closest('[data-quiz-index]');
    if (!button || button.disabled) return;
    const index = Number(button.dataset.quizIndex);
    if (index === lesson.quiz.correct) {
      button.classList.add('is-correct');
      button.querySelector('.quiz-option__mark').innerHTML = icon('check');
      [...quizMount.querySelectorAll('.quiz-option')].forEach((node) => { node.disabled = true; });
      result.hidden = false;
      retry.hidden = true;
      quizPassed = true;
      markQuizPassed(lesson.id);
      renderChecklist();
      playSound('success');
      maybeFinish();
    } else {
      button.classList.add('is-wrong');
      button.disabled = true;
      retry.hidden = false;
      playSound('error');
    }
  });

  if (quizPassed) {
    [...quizMount.querySelectorAll('.quiz-option')].forEach((node) => { node.disabled = true; });
    result.hidden = false;
  }
}

/* ---------------------------------------------------------------- footer */
function renderFooter() {
  const next = nextLessonId(lesson.id);
  const link = document.querySelector('[data-next-lesson]');
  if (link) {
    if (next) {
      link.href = `/lesson.html?lesson=${next}`;
      link.innerHTML = `Next lesson ${icon('arrow-right')}`;
    } else {
      link.href = '/challenges.html';
      link.innerHTML = `Final challenges ${icon('arrow-right')}`;
    }
  }
}

renderHeading();
renderNav();
renderChecklist();
renderAside();
renderMain();
renderFooter();
begin();

function begin() {
  finished = isLessonDone(lesson.id);
  if (isLessonDone(lesson.id)) renderChecklist();
  else if (practicePassed && quizPassed) maybeFinish({ announce: false });
  // Keep the URL canonical and shareable.
  if (!query.lesson) setQuery({ lesson: lesson.id, world: null });
  // If every step was already complete, celebrate softly on arrival.
  if (isLessonDone(lesson.id)) playSound('open');
}
