/* ============================================================ sandbox harness */
/* Runs entirely inside a throwaway, opaque-origin iframe. It receives code and
   declarative tests over postMessage, then returns structured results. */

const HARNESS = String.raw`
(function () {
  'use strict';
  const FIXTURE = document.getElementById('fixture');
  let logs = [];
  let alerts = [];
  let error = null;
  let promptInputs = [];
  let currentCode = '';

  const post = (type, data) => {
    try { parent.postMessage(Object.assign({ channel: 'ja-sandbox', type }, data || {}), '*'); } catch (e) {}
  };

  function fmt(v) {
    if (typeof v === 'string') return v;
    if (v === undefined) return 'undefined';
    if (v === null) return 'null';
    if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'bigint') return String(v);
    if (typeof v === 'function') return 'ƒ ' + (v.name || 'anonymous') + '()';
    if (v instanceof Error) return v.name + ': ' + v.message;
    try {
      const seen = new WeakSet();
      return JSON.stringify(v, function (key, value) {
        if (typeof value === 'object' && value !== null) {
          if (seen.has(value)) return '[Circular]';
          seen.add(value);
        }
        if (typeof value === 'function') return '[Function ' + (value.name || '') + ']';
        if (typeof value === 'bigint') return String(value) + 'n';
        return value;
      });
    } catch (e) {
      try { return String(v); } catch (e2) { return '[object]'; }
    }
  }

  function pushLog(level, args) {
    const text = args.map(fmt).join(' ');
    if (logs.length < 300) logs.push({ level, text });
    post('log', { level, text });
  }

  ['log', 'info', 'warn', 'error', 'debug'].forEach(function (level) {
    const original = console[level] ? console[level].bind(console) : function () {};
    console[level] = function () {
      const args = Array.prototype.slice.call(arguments);
      pushLog(level, args);
      try { original.apply(null, args); } catch (e) {}
    };
  });

  window.alert = function (message) {
    const text = fmt(message);
    alerts.push(text);
    post('alert', { text });
  };

  window.prompt = function (message, fallback) {
    post('prompt', { message: fmt(message) });
    if (promptInputs.length) return promptInputs.shift();
    return fallback === undefined ? '' : fallback;
  };

  window.confirm = function () { return true; };

  window.onerror = function (message, source, line) {
    error = { message: String(message), line: line || 0 };
    post('error', error);
    return true;
  };

  const geval = eval;

  function same(a, b) {
    if (typeof a === 'number' && typeof b === 'number' && Number.isNaN(a) && Number.isNaN(b)) return true;
    try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return a === b; }
  }

  function evalExpr(expr) {
    try {
      return { ok: true, value: geval('(' + String(expr) + ')') };
    } catch (e) {
      return { ok: false, error: (e && e.name ? e.name + ': ' : '') + (e && e.message ? e.message : String(e)) };
    }
  }

  function runTest(t) {
    const out = { label: t.label || t.type, pass: false, actual: '', expected: '' };
    const fail = (actual, expected) => { out.actual = actual; out.expected = expected; return out; };
    const pass = (actual) => { out.pass = true; out.actual = actual == null ? 'ok' : actual; return out; };

    try {
      switch (t.type) {
        case 'log': {
          if (t.count != null) {
            const matches = logs.filter(function (l) { return !t.contains || l.text.indexOf(t.contains) !== -1; });
            const ok = matches.length === t.count;
            out.expected = t.count + ' matching console line(s)';
            return ok ? pass(matches.length + ' line(s)') : fail(matches.length + ' line(s)', out.expected);
          }
          if (t.equals != null) {
            const ok = logs.some(function (l) { return l.text === String(t.equals); });
            out.expected = 'console shows: ' + t.equals;
            return ok ? pass() : fail(logs.map(function (l) { return l.text; }).join(' | ') || '(nothing logged)', out.expected);
          }
          const needle = String(t.contains != null ? t.contains : '');
          const ok = logs.some(function (l) { return l.text.indexOf(needle) !== -1; });
          out.expected = 'console contains: ' + needle;
          return ok ? pass() : fail(logs.map(function (l) { return l.text; }).join(' | ') || '(nothing logged)', out.expected);
        }
        case 'alert': {
          if (t.count != null) {
            const ok = alerts.length === t.count;
            out.expected = t.count + ' alert(s)';
            return ok ? pass(alerts.length + ' alert(s)') : fail(alerts.length + ' alert(s)', out.expected);
          }
          const needle = t.equals != null ? String(t.equals) : String(t.contains != null ? t.contains : '');
          const ok = alerts.some(function (a) { return t.equals != null ? a === needle : a.indexOf(needle) !== -1; });
          out.expected = (t.equals != null ? 'alert says: ' : 'alert contains: ') + needle;
          return ok ? pass() : fail(alerts.join(' | ') || '(no alert)', out.expected);
        }
        case 'expr': {
          const r = evalExpr(t.expr);
          out.expected = t.throws ? 'throws an error' : (t.typeof ? 'typeof === ' + t.typeof : t.truthy ? 'a truthy value' : t.matches ? 'matches ' + t.matches : 'equals ' + fmt(t.equals));
          if (t.throws) return r.ok ? fail('returned ' + fmt(r.value), out.expected) : pass('threw an error');
          if (!r.ok) return fail(r.error, out.expected);
          if (t.typeof) return typeof r.value === t.typeof ? pass(typeof r.value) : fail(typeof r.value, out.expected);
          if (t.truthy) return r.value ? pass(fmt(r.value)) : fail(fmt(r.value), out.expected);
          if (t.matches) { const re = new RegExp(t.matches, t.flags || ''); return re.test(String(r.value)) ? pass(String(r.value)) : fail(String(r.value), out.expected); }
          return same(r.value, t.equals) ? pass(fmt(r.value)) : fail(fmt(r.value), out.expected);
        }
        case 'dom': {
          const root = document.querySelector(t.selector);
          if (t.exists === false) return root ? fail('element still exists', 'element removed') : pass('removed');
          if (!root) return fail('element not found', t.selector + (t.text != null ? ' with text "' + t.text + '"' : ''));
          if (t.count != null) {
            const n = document.querySelectorAll(t.selector).length;
            out.expected = t.count + ' element(s)';
            return n === t.count ? pass(n + ' element(s)') : fail(n + ' element(s)', out.expected);
          }
          if (t.text != null) {
            const actual = (root.textContent || '').trim();
            out.expected = 'text: "' + t.text + '"';
            return (t.textIncludes ? actual.indexOf(t.text) !== -1 : actual === String(t.text)) ? pass(actual) : fail(actual || '(empty)', out.expected);
          }
          if (t.htmlIncludes != null) {
            out.expected = 'HTML contains: ' + t.htmlIncludes;
            return root.innerHTML.indexOf(t.htmlIncludes) !== -1 ? pass() : fail(root.innerHTML, out.expected);
          }
          if (t.attr != null) {
            const actual = root.getAttribute(t.attr);
            out.expected = t.attr + '="' + t.attrValue + '"';
            return actual === t.attrValue ? pass(actual) : fail(actual == null ? '(missing)' : actual, out.expected);
          }
          if (t.hasClass != null) {
            out.expected = 'class includes ' + t.hasClass;
            return root.classList.contains(t.hasClass) ? pass() : fail(root.className || '(no classes)', out.expected);
          }
          if (t.style != null) {
            const actual = getComputedStyle(root)[t.style];
            out.expected = t.style + ': ' + t.styleValue;
            return actual === t.styleValue ? pass(actual) : fail(actual, out.expected);
          }
          return pass();
        }
        case 'source': {
          let re;
          try { re = new RegExp(t.pattern, t.flags || 'i'); } catch (e) { return fail('bad pattern', t.pattern); }
          out.expected = 'code matches ' + t.pattern;
          return re.test(currentCode) ? pass() : fail('pattern not found', out.expected);
        }
        case 'sourceIncludes': {
          const list = [].concat(t.includes || []);
          const missing = list.filter(function (s) { return currentCode.indexOf(s) === -1; });
          out.expected = 'code includes ' + list.join(', ');
          return missing.length ? fail('missing: ' + missing.join(', '), out.expected) : pass();
        }
        case 'noError': {
          out.expected = 'no errors';
          return error ? fail(error.message, out.expected) : pass();
        }
        default:
          return fail('unknown test type', t.type);
      }
    } catch (e) {
      out.pass = false;
      out.actual = 'Test crashed: ' + (e && e.message ? e.message : e);
      return out;
    }
  }

  window.addEventListener('message', function (event) {
    const data = event.data;
    if (!data || data.channel !== 'ja-sandbox' || data.type !== 'run') return;

    logs = [];
    alerts = [];
    error = null;
    promptInputs = Array.isArray(data.inputs) ? data.inputs.slice() : [];
    currentCode = String(data.code || '');
    FIXTURE.innerHTML = data.fixture ? String(data.fixture) : '';

    // Surface syntax errors before injecting anything.
    try {
      new Function(currentCode);
    } catch (e) {
      error = { message: (e && e.name ? e.name + ': ' : '') + (e && e.message ? e.message : String(e)), line: 0, syntax: true };
      post('error', error);
      setTimeout(function () {
        post('result', {
          runId: data.runId,
          results: (data.tests || []).map(function (t) {
            return { label: t.label || t.type, pass: t.type === 'noError' ? false : false, actual: 'code did not run', expected: '' };
          }),
          logs: logs,
          alerts: alerts,
          error: error,
          timedOut: false
        });
      }, 30);
      return;
    }

    const script = document.createElement('script');
    script.textContent = (data.setup ? data.setup + '\n;\n' : '') + currentCode + '\n;window.__JA_CODE_DONE__ = true;';
    document.body.appendChild(script);

    setTimeout(function () {
      try {
        (data.clicks || []).forEach(function (selector) {
          const target = document.querySelector(selector);
          if (target) target.click();
          else post('log', { level: 'system', text: 'Could not find ' + selector + ' to click.' });
        });
      } catch (e) {
        pushLog('error', ['Could not run the button click test: ' + e.message]);
      }

      setTimeout(function () {
        const results = (data.tests || []).map(runTest);
        post('result', {
          runId: data.runId,
          results: results,
          logs: logs,
          alerts: alerts,
          error: error,
          timedOut: false
        });
      }, 150);
    }, 60);
  });

  post('ready');
})();
`;

const BASE_CSS = `
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; }
  body {
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    background: #fffaf0;
    color: #241b2f;
    padding: 16px;
    line-height: 1.55;
    min-height: 100%;
    font-size: 16px;
  }
  #fixture > *:first-child { margin-top: 0; }
  h1, h2, h3 { line-height: 1.15; margin: 0.6em 0 0.3em; }
  p { margin: 0.5em 0; }
  button {
    font: inherit; font-weight: 700; cursor: pointer;
    background: #3f7d4a; color: #fff; border: 2px solid #241b2f;
    border-radius: 8px; padding: 7px 14px; box-shadow: 0 3px 0 #245331;
  }
  button:active { transform: translateY(2px); box-shadow: 0 1px 0 #245331; }
  input, select, textarea {
    font: inherit; padding: 7px 9px; border: 2px solid #9c7f55; border-radius: 7px;
    background: #fffdf7; color: inherit; max-width: 100%;
  }
  input:focus, select:focus, textarea:focus { outline: 3px solid #7fc7ff; outline-offset: 1px; }
  output, .output { font-weight: 700; color: #1f5c34; }
  .error { color: #a83224; font-weight: 700; }
  a { color: #1e6a8a; }
  ul, ol { padding-left: 1.4em; }
  .box { border: 2px solid #9c7f55; border-radius: 10px; padding: 12px; background: #fffdf7; }
`;

const DOC = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline' 'unsafe-eval'; img-src data: blob:; font-src data:; media-src data:;">
<style>${BASE_CSS}</style>
</head>
<body>
<div id="fixture"></div>
<script>${HARNESS}</script>
</body>
</html>`;

let idCounter = 0;

export class Sandbox {
  constructor({ container, onLog = null, frameClass = 'fixture-frame', title = 'Code output preview' }) {
    this.container = container;
    this.onLog = onLog;
    this.frameClass = frameClass;
    this.title = title;
    this.frame = null;
    this.runId = null;
    this.resolver = null;
    this.timeout = null;
    this.logs = [];
    this.messageHandler = (event) => this.receive(event);
    window.addEventListener('message', this.messageHandler);
  }

  mount() {
    this.destroyFrame();
    const frame = document.createElement('iframe');
    frame.className = this.frameClass;
    frame.title = this.title;
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('referrerpolicy', 'no-referrer');
    frame.srcdoc = DOC;
    this.container.append(frame);
    this.frame = frame;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('The preview took too long to start.')), 5000);
      frame.addEventListener('load', () => {
        clearTimeout(timer);
        resolve(frame);
      }, { once: true });
    });
  }

  receive(event) {
    if (!this.frame || event.source !== this.frame.contentWindow) return;
    const data = event.data;
    if (!data || data.channel !== 'ja-sandbox') return;
    if (data.type === 'log') {
      this.logs.push({ level: data.level || 'log', text: data.text ?? '' });
      if (this.logs.length > 300) this.logs.shift();
      this.onLog?.(data.level || 'log', data.text ?? '');
      return;
    }
    if (data.type === 'result' && data.runId === this.runId) {
      clearTimeout(this.timeout);
      const payload = {
        results: data.results || [],
        logs: data.logs || this.logs,
        alerts: data.alerts || [],
        error: data.error || null,
        timedOut: Boolean(data.timedOut),
      };
      this.logs = payload.logs;
      const resolve = this.resolver;
      this.resolver = null;
      this.runId = null;
      resolve?.(payload);
    }
  }

  async run({ code = '', tests = [], fixture = '', setup = '', clicks = [], inputs = [], timeout = 4000 } = {}) {
    if (!this.frame) await this.mount();
    this.logs = [];
    const runId = `run-${Date.now()}-${++idCounter}`;
    this.runId = runId;

    return new Promise((resolve) => {
      this.resolver = resolve;
      this.timeout = setTimeout(() => {
        const logs = this.logs.slice();
        this.resolver = null;
        this.runId = null;
        this.destroyFrame();
        resolve({
          results: [],
          logs,
          alerts: [],
          error: { message: 'Stopped after ' + (timeout / 1000) + ' seconds. Is there an endless loop?', timedOut: true },
          timedOut: true,
        });
      }, timeout);

      this.frame?.contentWindow?.postMessage({
        channel: 'ja-sandbox',
        type: 'run',
        runId,
        code,
        tests,
        fixture,
        setup,
        clicks,
        inputs,
      }, '*');
    });
  }

  destroyFrame() {
    clearTimeout(this.timeout);
    if (this.frame) {
      this.frame.remove();
      this.frame = null;
    }
    if (this.resolver) {
      const resolve = this.resolver;
      this.resolver = null;
      resolve({ results: [], logs: this.logs, alerts: [], error: { message: 'Execution cancelled.' }, timedOut: true });
    }
  }

  destroy() {
    this.destroyFrame();
    window.removeEventListener('message', this.messageHandler);
  }
}

export function validateResults(results = []) {
  const passed = results.filter((r) => r.pass).length;
  return {
    passed,
    total: results.length,
    all: results.length > 0 && passed === results.length,
    any: passed > 0,
  };
}
