import assert from 'node:assert/strict';
import test from 'node:test';
import dotenv from 'dotenv';

test('dashboard and SCAN run five specialists once and integrate their replies offline', async t => {
  const originalEnv = process.env;
  process.env = { OPENAI_API_KEY: 'offline-routing' };
  t.after(() => { process.env = originalEnv; });
  t.mock.method(dotenv, 'config', () => ({ parsed: {} }));

  const regions = ['DLPFC', 'VMPFC', 'OFC', 'MPFC', 'ACC'];
  const replies = Object.fromEntries(regions.map(id => [id, `${id} observation. More from ${id}.`]));
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(new URL(url).pathname, '/v1/chat/completions');
    const { messages } = JSON.parse(init.body);
    assert.equal(messages[1].content, 'Synthetic request');
    const id = regions.find(region => messages[0].content.includes(`(${region})`));
    assert.ok(id);
    calls.push(id);
    return Response.json({ choices: [{ message: { content: replies[id] } }] });
  });

  const { Assistant } = await import('experts');
  t.mock.method(Assistant, 'create', () => assert.fail('Unexpected hosted assistant creation'));
  const tf = await import('@tensorflow/tfjs');
  const { MultiAgentQLearning } = await import('../qlearning.js');
  t.mock.method(MultiAgentQLearning.prototype, 'learn', () => assert.fail('Unexpected training'));
  const { QLearningAssistant, createAssistants } = await import('../pfc.js');
  const { default: SCAN } = await import('../main.js');
  t.mock.method(QLearningAssistant.prototype, 'learn', () => assert.fail('Unexpected training'));
  const features = t.mock.method(QLearningAssistant.prototype, 'preprocessInput');
  const assistants = await createAssistants();
  const direct = await QLearningAssistant.createInstance();
  assert.ok(direct instanceof QLearningAssistant);
  const scan = new SCAN();
  await scan.initialize();
  assert.equal(calls.length, 0);
  const initialTensors = tf.memory().numTensors;

  for (const run of [
    () => assistants.QLearning('Synthetic request', ['prior context']),
    () => scan.processInput('Synthetic request'),
    () => direct.analyze('Synthetic request'),
  ]) {
    const output = await run();
    assert.deepEqual(calls.splice(0), regions);
    assert.deepEqual(features.mock.calls.at(-1).arguments[1], replies);
    const state = features.mock.calls.at(-1).result;
    assert.equal(state.length, 30);
    assert.ok(state.every(Number.isFinite));
    for (const id of regions) assert.ok(output.includes(`${id}:\n${replies[id]}`));
    const overview = output.split('QLearning:\n')[1];
    assert.ok(overview);
    const excerpts = overview.split(/(?<=\.) /);
    assert.equal(new Set(excerpts).size, 3);
    assert.ok(excerpts.every(line => regions.some(id => line === `${id} observation.`)));
    assert.doesNotMatch(output, /expect improved|anticipate improved|expect smoother/);
    assert.equal(tf.memory().numTensors, initialTensors);
  }
  assert.equal(features.mock.callCount(), 3);
});
