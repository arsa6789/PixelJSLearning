import { icon } from '../core/utils/icons.js';

const LEVEL_LABEL = {
  log: '›',
  info: 'ℹ',
  warn: '!',
  error: '×',
  system: '»',
  result: '✓',
  alert: '!',
};

/** A small console panel that streams output from the sandbox. */
export function createConsole({ title = 'Console', empty = 'Run the code to see what happens.', compact = false } = {}) {
  const shell = document.createElement('div');
  shell.className = 'console';
  shell.innerHTML = `
    <div class="console__head">${icon('terminal')}<span>${title}</span><span class="output-badge" data-badge>idle</span></div>
    <div class="console__body" data-body ${compact ? 'style="min-height:5.5rem"' : ''}>
      <div class="console-empty" data-empty>${empty}</div>
    </div>
  `;
  const body = shell.querySelector('[data-body]');
  const badge = shell.querySelector('[data-badge]');
  let lines = 0;

  function clear() {
    body.innerHTML = `<div class="console-empty" data-empty>${empty}</div>`;
    lines = 0;
    setBadge('idle', '');
  }

  function setBadge(text, tone = '') {
    if (!badge) return;
    badge.textContent = text;
    badge.className = `output-badge${tone ? ` output-badge--${tone}` : ''}`;
  }

  function append(level = 'log', text = '') {
    const emptyNode = body.querySelector('[data-empty]');
    if (emptyNode) emptyNode.remove();
    const row = document.createElement('div');
    row.className = `console-line console-line--${level}`;
    const gutter = document.createElement('span');
    gutter.className = 'console-line__gutter';
    gutter.textContent = level === 'alert' ? 'alert' : LEVEL_LABEL[level] || '›';
    const content = document.createElement('span');
    content.textContent = String(text);
    row.append(gutter, content);
    body.append(row);
    lines += 1;
    body.scrollTop = body.scrollHeight;
  }

  function summary({ error, timedOut, logs = [] } = {}) {
    if (timedOut) {
      setBadge('timed out', 'bad');
      append('error', error?.message || 'The code ran too long and was stopped.');
      return;
    }
    if (error) {
      setBadge('error', 'bad');
      append('error', error.message || 'Something went wrong.');
      return;
    }
    setBadge(`${logs.length} line${logs.length === 1 ? '' : 's'}`, 'ok');
  }

  return { element: shell, clear, append, setBadge, summary, get lineCount() { return lines; } };
}
