import { initApp } from '../core/app.js';
import { createEditor } from '../core/editor.js';
import { Sandbox } from '../core/sandbox.js';
import { recordRun } from '../core/state.js';
import { createConsole } from '../components/console-view.js';
import { icon } from '../core/utils.js';
import { playSound } from '../core/audio.js';
import { toast } from '../core/ui.js';
import { debounce } from '../core/utils.js';

initApp({ page: 'playground' });

const STORE_KEY = 'js-adventure.playground.v1';

const EXAMPLES = [
  {
    id: 'hello',
    title: 'Say hello',
    desc: 'console.log and alert',
    icon: 'terminal',
    code: `// The classic first spell.
console.log("Hello, village!");
alert("A new hero has arrived.");`,
  },
  {
    id: 'potion',
    title: 'Potion maths',
    desc: 'Variables and arithmetic',
    icon: 'flask',
    code: `// Each potion costs 7 coins. We have 30.
const price = 7;
let coins = 30;
const bought = Math.floor(coins / price);
const change = coins - bought * price;

console.log("Potions bought:", bought);
console.log("Coins left:", change);`,
  },
  {
    id: 'lanterns',
    title: 'Light the lanterns',
    desc: 'A for loop',
    icon: 'flame',
    code: `// Repeat without repeating yourself.
for (let i = 1; i <= 5; i++) {
  console.log("Lantern " + i + " is lit");
}`,
  },
  {
    id: 'fork',
    title: 'A fork in the path',
    desc: 'if / else conditions',
    icon: 'compass',
    code: `const lanternsLit = 3;
const needed = 4;

if (lanternsLit >= needed) {
  console.log("The bridge appears!");
} else {
  console.log("Light " + (needed - lanternsLit) + " more lanterns.");
}`,
  },
  {
    id: 'inventory',
    title: 'Cargo hold',
    desc: 'Arrays and loops',
    icon: 'crate',
    code: `const cargo = ["rope", "map", "tea"];
cargo.push("lantern");

console.log("Items:", cargo.length);
for (const item of cargo) {
  console.log("· " + item);
}`,
  },
  {
    id: 'hero',
    title: 'A hero object',
    desc: 'Objects and properties',
    icon: 'user',
    code: `const hero = {
  name: "Nova",
  level: 3,
  potions: 2
};

console.log(hero.name + " is level " + hero.level);
hero.potions = hero.potions - 1;
console.log("Potions left:", hero.potions);`,
  },
  {
    id: 'spell',
    title: 'Bottle a spell',
    desc: 'Functions and return',
    icon: 'sparkles',
    code: `function greet(name) {
  return "Welcome, " + name + "!";
}

console.log(greet("Nova"));
console.log(greet("Professor Byte"));`,
  },
  {
    id: 'dom',
    title: 'A page that reacts',
    desc: 'DOM and events',
    icon: 'monitor-play',
    fixture: `<h2 id="greeting">The hall is quiet.</h2>
<button id="greet">Ring the bell</button>`,
    code: `const title = document.getElementById("greeting");
const button = document.getElementById("greet");

button.addEventListener("click", () => {
  title.textContent = "Welcome, traveller!";
  title.style.color = "#2f6f45";
});`,
  },
];

const saved = (() => {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
})();

let activeExample = saved?.example || 'hello';
const initial = saved?.code || EXAMPLES[0].code;

/* ---------------------------------------------------------------- icons */
document.querySelectorAll('[data-icon-slot]').forEach((node) => {
  node.innerHTML = icon(node.dataset.iconSlot);
  node.classList.add('icon');
});
document.querySelectorAll('[data-btn-icon]').forEach((node) => {
  node.insertAdjacentHTML('afterbegin', icon(node.dataset.btnIcon));
});
document.querySelectorAll('[data-icon-tag]').forEach((node) => {
  node.insertAdjacentHTML('afterbegin', icon(node.dataset.iconTag));
});

/* ---------------------------------------------------------------- console + preview */
const consoleMount = document.querySelector('[data-console]');
const consoleView = createConsole({ title: 'Console', empty: 'Press Run code to see output.' });
consoleMount.append(consoleView.element);

const previewMount = document.querySelector('[data-preview]');
previewMount.innerHTML = `
  <div class="preview-placeholder">
    ${icon('monitor-play')}
    <span>Your page will appear here. Press <strong>Run code</strong> to begin.</span>
  </div>
`;

const sandbox = new Sandbox({
  container: previewMount,
  onLog: (level, text) => consoleView.append(level, text),
  frameClass: 'fixture-frame',
  title: 'Playground page preview',
});

let running = false;
let placeholderRemoved = false;

function removePlaceholder() {
  if (placeholderRemoved) return;
  placeholderRemoved = true;
  previewMount.querySelector('.preview-placeholder')?.remove();
}

/* ---------------------------------------------------------------- editor */
const saveState = document.querySelector('[data-save-state]');

const persist = debounce(() => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ code: editor.getValue(), example: activeExample, savedAt: Date.now() }));
    if (saveState) saveState.textContent = `Saved at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  } catch (error) {
    if (saveState) saveState.textContent = 'Could not save — storage may be full.';
  }
}, 500);

const editor = createEditor({
  value: initial,
  filename: 'playground.js',
  minHeight: 352,
  runLabel: 'Run code',
  onRun: () => run(),
  onChange: () => persist(),
  onReset: () => {
    editor.setValue(EXAMPLES.find((example) => example.id === activeExample)?.code || EXAMPLES[0].code);
    persist();
  },
});
document.querySelector('[data-editor]').append(editor.element);
editor.setStatus('', 'Ready when you are');

/* ---------------------------------------------------------------- examples */
function renderExamples() {
  const mount = document.querySelector('[data-example-list]');
  mount.innerHTML = EXAMPLES.map((example) => `
    <button type="button" class="example-btn ${example.id === activeExample ? 'is-active' : ''}" data-example="${example.id}">
      ${icon(example.icon)}
      <span>
        <span style="display:block">${example.title}</span>
        <span class="muted" style="font-size:.7rem;font-weight:700">${example.desc}</span>
      </span>
    </button>
  `).join('');
}

renderExamples();

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-example]');
  if (!button) return;
  const example = EXAMPLES.find((item) => item.id === button.dataset.example);
  if (!example) return;
  activeExample = example.id;
  editor.setValue(example.code);
  renderExamples();
  persist();
  playSound('open');
  run();
});

/* ---------------------------------------------------------------- ideas */
document.addEventListener('click', (event) => {
  const chip = event.target.closest('[data-idea]');
  if (!chip) return;
  const snippet = chip.dataset.idea;
  editor.setValue(snippet);
  activeExample = '';
  renderExamples();
  persist();
  run();
});

/* ---------------------------------------------------------------- save buttons */
document.querySelector('[data-save-now]')?.addEventListener('click', () => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ code: editor.getValue(), example: activeExample, savedAt: Date.now() }));
    if (saveState) saveState.textContent = 'Saved just now';
    toast({ type: 'success', title: 'Scratchpad saved', text: 'Your code will be here when you come back.', iconName: 'save' });
    playSound('success');
  } catch (error) {
    toast({ type: 'error', title: 'Could not save', text: 'Browser storage is unavailable.', iconName: 'alert' });
  }
});

document.querySelector('[data-clear]')?.addEventListener('click', () => {
  activeExample = 'hello';
  editor.setValue('');
  renderExamples();
  persist();
  editor.focus();
  playSound('click');
});

/* ---------------------------------------------------------------- run */
async function run() {
  if (running) return;
  running = true;
  editor.setBusy(true);
  removePlaceholder();
  consoleView.clear();
  consoleView.append('system', 'Running your code…');
  editor.setStatus('is-running', 'Running…');
  try {
    const payload = await sandbox.run({ code: editor.getValue(), timeout: 4000 });
    for (const alert of payload.alerts || []) consoleView.append('alert', `alert: ${alert}`);
    if (payload.error) {
      consoleView.append('error', payload.error.message);
      editor.setStatus('is-bad', payload.timedOut ? 'Stopped: took too long' : 'Error');
    } else {
      consoleView.append('result', 'Code finished.');
      consoleView.summary(payload);
      editor.setStatus('is-ok', 'Ran successfully');
    }
    recordRun({ code: editor.getValue(), success: !payload.error });
    playSound(payload.error ? 'error' : 'success');
  } catch (error) {
    consoleView.append('error', error.message || String(error));
    editor.setStatus('is-bad', 'Preview failed');
  } finally {
    running = false;
    editor.setBusy(false);
  }
}

/* ---------------------------------------------------------------- boot */
setTimeout(() => run(), 350);
