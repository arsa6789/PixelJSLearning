import { highlightCode } from '../core/utils.js';
import { icon } from '../core/utils/icons.js';

/** A read-only, syntax-highlighted code block. */
export function codeBlock(source, { filename = 'script.js', label = 'Example' } = {}) {
  return `
    <div class="code-block">
      <div class="code-block__head">${icon('code')}<span>${filename}</span><span style="margin-left:auto;font-weight:700">${label}</span></div>
      <pre><code>${highlightCode(source)}</code></pre>
    </div>
  `;
}

/** The numbered, line-by-line explanation used in every lesson. */
export function lineExplanations(lines = []) {
  if (!lines.length) return '';
  return `
    <ol class="code-lines">
      ${lines.map((line) => `<li><code>${highlightCode(line.code)}</code><span>${line.explain}</span></li>`).join('')}
    </ol>
  `;
}

/** A compact inline code snippet with correct escaping. */
export function inlineCode(text) {
  return `<code>${highlightCode(String(text))}</code>`;
}
