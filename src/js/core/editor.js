import { icon } from './utils.js';

/**
 * A lightweight code editor: a real textarea with a synced gutter, tab handling,
 * auto-indent, keyboard shortcuts and a run button. Keeps the native editing
 * experience (undo, selection, mobile keyboards) while feeling like an IDE.
 */
export function createEditor({
  value = '',
  filename = 'script.js',
  minHeight = null,
  onChange = null,
  onRun = null,
  onReset = null,
  runLabel = 'Run code',
  ariaLabel = 'JavaScript code editor',
  footer = true,
  readOnly = false,
  actions = [],
} = {}) {
  const shell = document.createElement('div');
  shell.className = 'code-shell';
  shell.innerHTML = `
    <div class="code-shell__head">
      <div class="code-tabs">
        <span class="code-tab is-active"><span class="dot"></span>${filename}</span>
      </div>
      <div class="code-shell__actions">
        ${actions.map((a) => `<button type="button" class="code-action" data-extra="${a.id}">${a.icon ? icon(a.icon) : ''}${a.label}</button>`).join('')}
        ${onReset ? `<button type="button" class="code-action" data-reset aria-label="Reset code">${icon('reset')}<span>Reset</span></button>` : ''}
        ${onRun ? `<button type="button" class="code-action code-action--run" data-run>${icon('play')}<span>${runLabel}</span></button>` : ''}
      </div>
    </div>
    <div class="editor-wrap">
      <div class="editor-gutter" aria-hidden="true">1</div>
      <textarea class="editor-textarea" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="${ariaLabel}" ${readOnly ? 'readonly' : ''}>${escapeText(value)}</textarea>
    </div>
    ${footer ? `<div class="editor-footer">
      <span class="editor-status" data-status><span class="dot"></span><span data-status-text>Ready</span></span>
      <span data-position>Ln 1, Col 1</span>
    </div>` : ''}
  `;

  const textarea = shell.querySelector('.editor-textarea');
  const gutter = shell.querySelector('.editor-gutter');
  const status = shell.querySelector('[data-status]');
  const statusText = shell.querySelector('[data-status-text]');
  const position = shell.querySelector('[data-position]');
  const runBtn = shell.querySelector('[data-run]');
  const resetBtn = shell.querySelector('[data-reset]');

  if (minHeight) {
    textarea.style.minHeight = typeof minHeight === 'number' ? `${minHeight}px` : minHeight;
    const wrap = shell.querySelector('.editor-wrap');
    if (wrap) wrap.style.height = typeof minHeight === 'number' ? `${Math.max(minHeight, 150)}px` : minHeight;
  }

  function escapeText(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function syncGutter() {
    const lines = textarea.value.split('\n').length;
    const current = gutter.childElementCount;
    if (lines !== current) {
      let html = '';
      for (let i = 1; i <= lines; i++) html += `<div>${i}</div>`;
      gutter.innerHTML = html;
    }
    gutter.scrollTop = textarea.scrollTop;
    updatePosition();
  }

  function updatePosition() {
    if (!position) return;
    const upto = textarea.value.slice(0, textarea.selectionStart).split('\n');
    position.textContent = `Ln ${upto.length}, Col ${upto[upto.length - 1].length + 1}`;
  }

  function setStatus(kind, text) {
    if (!status) return;
    status.classList.remove('is-ok', 'is-bad', 'is-running');
    if (kind) status.classList.add(kind);
    if (statusText) statusText.textContent = text;
  }

  function insertText(text) {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    textarea.setRangeText(text, start, end, 'end');
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }

  textarea.addEventListener('input', () => {
    syncGutter();
    setStatus('', `${textarea.value.split('\n').length} line${textarea.value.split('\n').length === 1 ? '' : 's'}`);
    onChange?.(textarea.value);
  });

  textarea.addEventListener('scroll', () => {
    gutter.scrollTop = textarea.scrollTop;
  });

  textarea.addEventListener('click', updatePosition);
  textarea.addEventListener('keyup', updatePosition);

  textarea.addEventListener('keydown', (event) => {
    const isMac = navigator.platform.toLowerCase().includes('mac');
    if ((isMac ? event.metaKey : event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      onRun?.();
      return;
    }
    if (readOnly) return;
    if (event.key === 'Tab') {
      event.preventDefault();
      if (event.shiftKey) {
        const start = textarea.selectionStart;
        const lineStart = textarea.value.lastIndexOf('\n', start - 1) + 1;
        if (textarea.value.slice(lineStart, lineStart + 2) === '  ') {
          textarea.setRangeText('', lineStart, lineStart + 2, 'preserve');
          textarea.dispatchEvent(new Event('input', { bubbles: true }));
        }
      } else {
        insertText('  ');
      }
      return;
    }
    if (event.key === 'Enter') {
      const start = textarea.selectionStart;
      const before = textarea.value.slice(0, start);
      const line = before.slice(before.lastIndexOf('\n') + 1);
      const indent = line.match(/^\s*/)[0];
      const extra = /[{([]\s*$/.test(line) ? '  ' : '';
      if (indent || extra) {
        event.preventDefault();
        insertText('\n' + indent + extra);
      }
    }
  });

  runBtn?.addEventListener('click', () => onRun?.());
  resetBtn?.addEventListener('click', () => {
    if (onReset) onReset();
    else textarea.value = value;
    syncGutter();
    onChange?.(textarea.value);
    onReset?.();
  });

  shell.querySelectorAll('[data-extra]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = actions.find((a) => a.id === btn.dataset.extra);
      action?.onClick?.();
    });
  });

  syncGutter();

  return {
    element: shell,
    textarea,
    get value() { return textarea.value; },
    set value(next) {
      textarea.value = next;
      syncGutter();
      onChange?.(textarea.value);
    },
    getValue() { return textarea.value; },
    setValue(next) { textarea.value = next; syncGutter(); },
    setStatus,
    focus() { textarea.focus(); },
    setBusy(busy) {
      if (runBtn) {
        runBtn.disabled = busy;
        runBtn.classList.toggle('is-loading', busy);
        const label = runBtn.querySelector('span');
        if (label) label.textContent = busy ? 'Running…' : runLabel;
      }
    },
    destroy() { shell.remove(); },
  };
}
