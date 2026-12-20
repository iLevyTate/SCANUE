import assert from 'node:assert/strict';
import { once } from 'node:events';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

async function serve(t, createAssistants) {
  const project = mkdtempSync(join(root, 'dashboard fixture '));
  t.after(() => rmSync(project, { recursive: true, force: true }));
  mkdirSync(join(project, 'public'));
  for (const name of ['app.js', 'package.json', 'public/index.html']) {
    copyFileSync(join(root, name), join(project, name));
  }
  const { createApp } = await import(pathToFileURL(join(project, 'app.js')).href);
  const server = createApp(createAssistants).listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  return {
    dashboard: () => fetch(origin + '/'),
    analyze: (body) => fetch(origin + '/api/analyze', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
    }),
  };
}

test('dashboard works under a path with spaces while assistants initialize', async t => {
  const logs = [];
  for (const method of ['log', 'error']) {
    t.mock.method(console, method, (...args) => logs.push(args.join(' ')));
  }
  const ready = Promise.withResolvers();
  const { dashboard, analyze } = await serve(t, () => ready.promise);
  const page = await dashboard();
  assert.equal(page.status, 200);
  assert.match(await page.text(), /<title>SCANUE Dashboard<\/title>/);

  const payload = JSON.stringify({ inputText: 'private-input', context: ['private-context'] });
  assert.equal((await analyze(payload)).status, 503);
  ready.resolve({
    async QLearning(input, context) {
      if (input === 'trigger-error') throw new Error('private-error');
      assert.equal(input, 'private-input');
      assert.deepEqual(context, ['private-context']);
      return 'private-result';
    },
  });
  const response = await analyze(payload);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { response: 'private-result' });
  for (const body of ['{}', '{"inputText":"  "}', '{"inputText":{}}']) {
    assert.equal((await analyze(body)).status, 400);
  }
  const malformed = await analyze('{"private-bad-json":');
  assert.equal(malformed.status, 400);
  assert.doesNotMatch(await malformed.text(), /private-/);
  const failed = await analyze('{"inputText":"trigger-error"}');
  assert.equal(failed.status, 500);
  assert.doesNotMatch(await failed.text(), /private-/);
  assert.doesNotMatch(logs.join('\n'), /private-/);
});

test('failed initialization keeps the API unavailable without exposing errors', async t => {
  const errors = [];
  t.mock.method(console, 'error', (...args) => errors.push(args.join(' ')));
  const { analyze } = await serve(t, async () => { throw new Error('private-init-failure'); });
  const response = await analyze('{"inputText":"hello"}');
  assert.equal(response.status, 503);
  assert.doesNotMatch(await response.text(), /private-/);
  assert.doesNotMatch(errors.join('\n'), /private-/);
});
