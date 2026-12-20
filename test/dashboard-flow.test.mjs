import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const script = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'));

function dashboard(hostname, respond) {
  const fields = new Map();
  const field = id => {
    if (!fields.has(id)) fields.set(id, {
      value: '', children: [], hidden: true, disabled: false,
      addEventListener(name, handler) { this[name] = handler; },
      appendChild(child) { this.children.push(child); },
      querySelector: field,
      classList: { add() {}, remove() {} },
    });
    return fields.get(id);
  };
  const document = {
    getElementById: field,
    createElement: () => field(Symbol()),
    querySelectorAll: () => [],
    addEventListener(name, handler) {
      if (name === 'DOMContentLoaded') handler();
    },
  };
  const calls = [];
  vm.runInNewContext(script, {
    document, location: { hostname, protocol: 'https:' }, navigator: {}, window: {},
    IntersectionObserver: class {},
    fetch: async (url, init) => {
      calls.push({ url, body: JSON.parse(init.body) });
      return respond();
    },
  });
  return { field, calls };
}

test('a completed request renders plain text in the conversation and history', async () => {
  const input = 'Plan <b>anything</b>';
  const response = '<em>Draft</em>';
  const { field, calls } = dashboard('localhost', () => Response.json({ response }));
  field('inputText').value = input;
  await field('analyzeBtn').click();
  assert.equal(field('error').textContent, undefined);
  assert.equal(field('inputText').value, '');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, '/api/analyze');
  for (const view of ['history', 'conversation']) {
    assert.equal(field('[data-' + view + '-input]').textContent, input);
    assert.equal(field('[data-' + view + '-output]').textContent, response);
  }
  assert.doesNotMatch(field('historyLog').children[0].innerHTML, /<b>|<em>/);
});

test('on a temporary failure the user can retry the original message', async () => {
  const { field } = dashboard('localhost', () => Response.json({ error: 'Try later' }, { status: 503 }));
  field('inputText').value = 'Keep this';
  await field('analyzeBtn').click();
  assert.equal(field('error').textContent, 'Try later');
  assert.equal(field('inputText').value, 'Keep this');
  assert.equal(field('analyzeBtn').disabled, false);
});

test('the static Pages preview only offers local setup', () => {
  const { field, calls } = dashboard('ilevytate.github.io');
  assert.equal(field('previewNotice').hidden, false);
  for (const id of ['inputText', 'analyzeBtn', 'voiceInputBtn', 'followUpBtn']) {
    assert.equal(field(id).disabled, true);
  }
  assert.equal(calls.length, 0);
});
