import { escapeHTML } from '../core/utils.js';
import { icon } from '../core/utils/icons.js';

const e = (value) => escapeHTML(String(value));

function chip(text, tone = '') {
  return `<span class="visual-chip ${tone}">${e(text)}</span>`;
}

function caption(text) {
  return text ? `<div class="visual-caption">${e(text)}</div>` : '';
}

function arrow(label = '') {
  return `<span class="visual-arrow-inline" aria-hidden="true">${label || '→'}</span>`;
}

const RENDERERS = {
  alert(v) {
    return `
      <div class="visual-browser">
        <div class="visual-browser__bar"><i></i><i></i><i></i><span>index.html</span></div>
        <div class="visual-browser__page">
          <div class="mock-alert">
            <div class="mock-alert__bar">This page says</div>
            <div class="mock-alert__body">${e(v.bubble)}</div>
            <div class="mock-alert__foot"><span class="mock-btn">OK</span></div>
          </div>
        </div>
      </div>
      ${v.code ? `<div class="visual-code">${e(v.code)}</div>` : ''}
      ${caption(v.caption)}
    `;
  },

  string(v) {
    return `
      <div class="visual-row visual-row--center">
        ${chip(v.a, 'visual-chip--gold')}
        <span class="visual-plus">+</span>
        ${chip(v.b, 'visual-chip--teal')}
        ${arrow('=')}
        ${chip(v.result, 'visual-chip--green')}
      </div>
      ${caption(v.caption)}
    `;
  },

  number(v) {
    return `
      <div class="visual-row visual-row--center">
        <div class="var-box">
          <span class="var-box__name">${e(v.name)}</span>
          <span class="var-box__box"><span class="var-box__value">${e(v.value)}</span></span>
        </div>
        <span class="visual-plus">${e(v.change)}</span>
        ${arrow()}
        <div class="var-box">
          <span class="var-box__name">${e(v.name)}</span>
          <span class="var-box__box"><span class="var-box__value">${e(v.result)}</span></span>
        </div>
      </div>
      ${caption(v.caption)}
    `;
  },

  naming(v) {
    return `
      <div class="naming-grid">
        ${(v.options || []).map((opt) => `
          <div class="naming-card ${opt.ok ? 'is-ok' : 'is-bad'}">
            <span class="naming-card__mark">${icon(opt.ok ? 'check' : 'x')}</span>
            <code>${e(opt.name)}</code>
            <small>${e(opt.note)}</small>
          </div>
        `).join('')}
      </div>
      ${caption(v.caption)}
    `;
  },

  syntax(v) {
    return `
      <div class="syntax-compare">
        <div class="syntax-pane syntax-pane--bad">
          <div class="syntax-pane__head">${icon('x')} Broken</div>
          <pre>${e(v.broken)}</pre>
        </div>
        ${arrow('⇢')}
        <div class="syntax-pane syntax-pane--ok">
          <div class="syntax-pane__head">${icon('check')} Fixed</div>
          <pre>${e(v.fixed)}</pre>
        </div>
      </div>
      ${(v.notes || []).length ? `<ul class="visual-notes">${v.notes.map((n) => `<li>${e(n)}</li>`).join('')}</ul>` : ''}
      ${caption(v.caption)}
    `;
  },

  math(v) {
    return `
      <div class="math-visual">
        <div class="math-expression">${e(v.expression)}</div>
        <div class="math-steps">
          ${(v.steps || []).map((step, i) => `<div class="math-step"><span>${i + 1}</span>${e(step)}</div>`).join('')}
        </div>
        ${arrow('=')}
        <div class="math-result">${e(v.result)}</div>
      </div>
      ${caption(v.caption)}
    `;
  },

  prompt(v) {
    return `
      <div class="prompt-visual">
        <div class="mock-alert" style="max-width:18rem">
          <div class="mock-alert__bar">${e(v.question)}</div>
          <div class="mock-alert__body"><span class="mock-input">${e(v.typed)}</span></div>
          <div class="mock-alert__foot"><span class="mock-btn">OK</span><span class="mock-btn mock-btn--ghost">Cancel</span></div>
        </div>
        <div class="prompt-flow">
          <div><span class="prompt-label">typed text</span><code>${e(v.typed)}</code></div>
          ${arrow()}
          <div><span class="prompt-label">number</span><code>${e(v.converted)}</code></div>
          ${arrow()}
          <div><span class="prompt-label">rounded</span><code>${e(v.rounded)}</code></div>
        </div>
      </div>
      ${caption(v.caption)}
    `;
  },

  condition(v) {
    return `
      <div class="condition-visual">
        <div class="condition-question"><span class="prompt-label">condition</span><code>${e(v.condition)}</code></div>
        <div class="condition-branches">
          <div class="condition-branch condition-branch--yes">
            <span class="condition-branch__label">true</span>
            <strong>${e(v.yes)}</strong>
          </div>
          <div class="condition-branch condition-branch--no">
            <span class="condition-branch__label">false</span>
            <strong>${e(v.no)}</strong>
          </div>
        </div>
      </div>
      ${caption(v.caption)}
    `;
  },

  logic(v) {
    const rows = [
      [true, true],
      [true, false],
      [false, true],
      [false, false],
    ];
    const calc = (a, b) => (v.op === '&&' ? a && b : a || b);
    return `
      <div class="logic-visual">
        <div class="logic-title"><code>${e(v.a)} ${e(v.op)} ${e(v.b)}</code><span>${e(v.result)}</span></div>
        <table class="truth-table">
          <thead><tr><th>${e(v.a)}</th><th>${e(v.b)}</th><th>${e(v.op)}</th></tr></thead>
          <tbody>
            ${rows.map(([a, b]) => `
              <tr class="${calc(a, b) ? 'is-true' : 'is-false'}">
                <td>${a}</td><td>${b}</td><td>${calc(a, b)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      ${caption(v.caption)}
    `;
  },

  array(v) {
    return `
      <div class="array-visual">
        <div class="array-name">${e(v.name)}</div>
        <div class="array-shelf">
          ${(v.items || []).map((item, i) => `
            <div class="array-slot ${i === v.highlight ? 'is-hot' : ''}">
              <span class="array-slot__index">${i}</span>
              <span class="array-slot__value">${e(item)}</span>
            </div>
          `).join('')}
        </div>
        <div class="array-length">${e(v.name)}.length = ${(v.items || []).length}</div>
      </div>
      ${caption(v.caption)}
    `;
  },

  arrayMoves(v) {
    return `
      <div class="array-moves">
        ${(v.steps || []).map((step) => `
          <div class="array-move">
            <code>${e(step.code)}</code>
            <div class="array-move__result">${Array.isArray(step.list)
              ? step.list.map((item) => `<span>${e(item)}</span>`).join('')
              : `<em>${e(step.list)}</em>`}</div>
          </div>
        `).join('')}
      </div>
      ${caption(v.caption)}
    `;
  },

  loop(v) {
    const tokens = [];
    for (let i = v.start; i <= v.end; i++) {
      tokens.push(`<div class="loop-token ${i === v.start ? 'is-active' : ''}">${i}</div>`);
      if (i < v.end) tokens.push(arrow());
    }
    return `
      <div class="loop-visual">
        <div class="loop-track">${tokens.join('')}</div>
        <div class="loop-body"><span class="prompt-label">loop body</span><code>${e(v.body)}</code></div>
      </div>
      ${caption(v.caption)}
    `;
  },

  while(v) {
    return `
      <div class="while-visual">
        <div class="while-clock">
          <div class="while-clock__face"><span>${e(v.start)}</span></div>
          <div class="while-clock__cond"><span class="prompt-label">while</span><code>${e(v.condition)}</code></div>
        </div>
        ${arrow()}
        <div class="while-body"><span class="prompt-label">each pass</span><pre>${e(v.body)}</pre></div>
      </div>
      ${caption(v.caption)}
    `;
  },

  function(v) {
    return `
      <div class="function-machine">
        <div class="fn-block fn-block--in">${e(v.input)}<br><small>argument</small></div>
        <span class="fn-arrow">→</span>
        <div class="fn-block">${e(v.name)}<br><small>function</small></div>
        <span class="fn-arrow">→</span>
        <div class="fn-block fn-block--out">${e(v.output)}<br><small>return value</small></div>
      </div>
      ${caption(v.caption)}
    `;
  },

  scope(v) {
    return `
      <div class="scope-visual">
        <div class="scope-room scope-room--outer">
          <div class="scope-room__label">outer scope</div>
          ${(v.outer || []).map((item) => `<code>${e(item)}</code>`).join('')}
        </div>
        <div class="scope-room scope-room--inner">
          <div class="scope-room__label">inside the function</div>
          ${(v.inner || []).map((item) => `<code>${e(item)}</code>`).join('')}
        </div>
      </div>
      ${caption(v.caption)}
    `;
  },

  event(v) {
    return `
      <div class="event-visual">
        <div class="event-node event-node--target"><code>${e(v.target)}</code><small>element</small></div>
        ${arrow()}
        <div class="event-node event-node--event">${e(v.event)}<small>event</small></div>
        ${arrow()}
        <div class="event-node event-node--reaction"><code>${e(v.reaction)}</code><small>handler</small></div>
      </div>
      ${caption(v.caption)}
    `;
  },

  form(v) {
    return `
      <div class="form-visual">
        <div class="mock-form">
          <label>${e(v.label)}</label>
          <div class="mock-field">${e(v.value)}</div>
          <span class="mock-btn">${e(v.click)}</span>
        </div>
        ${arrow()}
        <div class="mock-result">${e(v.result)}</div>
      </div>
      ${caption(v.caption)}
    `;
  },

  dom(v) {
    return `
      <div class="dom-tree">
        ${(v.tree || []).map((node) => `
          <div class="dom-node ${node.highlight ? 'is-highlight' : ''}" style="margin-left:${node.depth * 1.3}rem">
            <span class="dom-node__tag">&lt;${e(node.tag)}&gt;</span>
          </div>
        `).join('')}
      </div>
      ${caption(v.caption)}
    `;
  },

  create(v) {
    return `
      <div class="create-visual">
        <div class="create-parent"><code>${e(v.parent)}</code>
          <div class="create-children">
            ${(v.children || []).map((child, i) => `<div class="create-child" style="animation-delay:${i * 0.12}s">${e(child)}</div>`).join('')}
          </div>
        </div>
      </div>
      ${caption(v.caption)}
    `;
  },

  object(v) {
    return `
      <div class="object-cards">
        <div class="object-card">
          <div class="object-card__head">${e(v.name)}</div>
          ${(v.fields || []).map((field) => `
            <div class="object-card__row"><span>${e(field.key)}</span><em>${e(field.value)}</em></div>
          `).join('')}
        </div>
      </div>
      ${caption(v.caption)}
    `;
  },

  json(v) {
    return `
      <div class="json-visual">
        <div class="object-card">
          <div class="object-card__head">object</div>
          ${(v.object || []).map((line) => `<div class="object-card__row"><span>${e(line)}</span></div>`).join('')}
        </div>
        ${arrow('⇄')}
        <pre class="json-string">${e(v.json)}</pre>
      </div>
      ${caption(v.caption)}
    `;
  },

  validation(v) {
    return `
      <div class="validation-visual">
        <div class="validation-field"><span class="prompt-label">field</span><code>${e(v.field)}</code></div>
        <ul class="validation__list" style="min-width:13rem">
          ${(v.rules || []).map((rule) => `<li class="${rule.ok ? 'ok' : 'bad'}">${icon(rule.ok ? 'circle-check' : 'circle-x')}<span>${e(rule.label)}</span></li>`).join('')}
        </ul>
        <div class="validation-stamp ${(v.result || '').includes('valid') && !(v.result || '').includes('in') ? 'is-ok' : 'is-bad'}">${e(v.result)}</div>
      </div>
      ${caption(v.caption)}
    `;
  },

  error(v) {
    return `
      <div class="error-visual">
        <div class="error-block error-block--risky"><span class="prompt-label">try</span><code>${e(v.risky)}</code></div>
        ${arrow()}
        <div class="error-block error-block--caught"><span class="prompt-label">catch</span><code>${e(v.caught)}</code></div>
        <div class="error-block error-block--finally"><span class="prompt-label">finally</span><code>${e(v.finally)}</code></div>
      </div>
      ${caption(v.caption)}
    `;
  },
};

export function renderVisual(visual) {
  if (!visual) return '';
  const render = RENDERERS[visual.type];
  if (!render) return `<div class="visual-stage">${caption(visual.caption)}</div>`;
  return `<div class="visual-stage">${render(visual)}</div>`;
}
