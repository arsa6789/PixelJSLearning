import { createEditor } from '../core/editor.js';
import { Sandbox } from '../core/sandbox.js';
import { recordRun } from '../core/state.js';
import { icon } from '../core/utils/icons.js';
import { createConsole } from './console-view.js';

/**
 * A live code demo: editor + preview + console.
 * Runs in the sandboxed iframe, so page code is never affected.
 */
export function createDemo({
  source = '',
  fixture = '',
  setup = '',
  clicks = [],
  inputs = [],
  title = 'Live demo',
  instructions = '',
  filename = 'demo.js',
  preview = true,
  minHeight = 140,
  onRun = null,
} = {}) {
  const shell = document.createElement('div');
  shell.className = 'demo-panel';
  shell.innerHTML = `
    ${title ? `<div class="panel__head" style="margin-bottom:.2rem"><div><div class="panel__title" style="font-size:1.05rem">${title}</div>${instructions ? `<p class="panel__hint">${instructions}</p>` : ''}</div></div>` : ''}
    <div data-editor></div>
    <div class="demo-output" data-output>
      ${preview ? `<div class="demo-preview" data-preview></div>` : ''}
      <div data-console></div>
    </div>
  `;

  const editor = createEditor({
    value: source,
    filename,
    minHeight,
    runLabel: 'Run code',
    onRun: () => run(),
    onReset: () => run(),
  });
  shell.querySelector('[data-editor]').append(editor.element);

  const consoleView = createConsole({ title: 'Console', empty: 'Run the code to see the output.' });
  shell.querySelector('[data-console]').append(consoleView.element);

  const previewMount = shell.querySelector('[data-preview]');
  if (previewMount) {    previewMount.innerHTML = `<div class="preview-head">${icon('monitor-play')}<span>Page preview</span><span class="preview-note" style="margin-left:auto">Press Run code to start</span></div>`;
    const frameHolder = document.createElement('div');
    frameHolder.className = 'preview-holder';
    frameHolder.innerHTML = `<div class="preview-placeholder">${icon('monitor-play')}<span>Your page will appear here when you run the code.</span></div>`;
    previewMount.append(frameHolder);
    previewMount._holder = frameHolder;
  }

  const sandbox = new Sandbox({
    container: previewMount ? previewMount._holder : shell,
    onLog: (level, text) => {
      if (level !== 'system') consoleView.append(level, text);
    },
    frameClass: 'fixture-frame',
    title: 'Live code preview',
  });

  let running = false;
  async function run() {
    if (running) return;
    running = true;
    editor.setBusy(true);
    previewMount?._holder?.querySelector('.preview-placeholder')?.remove();
    previewMount?.querySelector('.preview-note')?.remove();
    consoleView.clear();
    consoleView.append('system', 'Running your code…');
    editor.setStatus('is-running', 'Running…');
    try {
      const result = await sandbox.run({
        code: editor.getValue(),
        fixture,
        setup,
        clicks,
        inputs,
        timeout: 4000,
      });
      for (const alert of result.alerts || []) consoleView.append('alert', `alert: ${alert}`);
      if (result.error) {
        consoleView.append('error', result.error.message);
        editor.setStatus('is-bad', result.timedOut ? 'Stopped' : 'Error');
      } else {
        consoleView.append('result', 'Finished successfully.');
        editor.setStatus('is-ok', 'Finished');
      }
      consoleView.summary(result);
      const success = !result.error;
      recordRun({ code: editor.getValue(), success });
      onRun?.(result);
    } catch (error) {
      consoleView.append('error', error.message || String(error));
      editor.setStatus('is-bad', 'Error');
    } finally {
      running = false;
      editor.setBusy(false);
    }
  }

  return { element: shell, run, editor, sandbox, console: consoleView };
}
