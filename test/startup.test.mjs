import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

test('startup loads project files before SDK initialization and respects exported values', (t) => {
  // Resolve the installed SDKs through the parent project. Never use real .env files or credentials.
  const project = mkdtempSync(join(root, 'startup fixture '));
  t.after(() => rmSync(project, { recursive: true, force: true }));
  for (const name of ['package.json', 'main.js', 'pfc.js', 'environment.js', 'qlearning.js', 'refinedWordLists.js']) {
    copyFileSync(join(root, name), join(project, name));
  }
  const cwd = join(project, 'elsewhere');
  mkdirSync(cwd);
  writeFileSync(join(cwd, '.env'), 'OPENAI_API_KEY=wrong-directory\n');
  const check = (expected, env = {}) => {
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', `
      import assert from 'node:assert/strict';
      await import(process.argv[1]); // Construct the clients without calling the API.
      assert.equal(process.env.OPENAI_API_KEY, process.argv[2]);
      assert.equal(process.env.PORT, '4201');
    `, pathToFileURL(join(project, 'main.js')).href, expected], {
      cwd, env, encoding: 'utf8', timeout: 20000,
    });
    assert.equal(result.status, 0, result.error?.message || result.stderr);
  };

  check('offline-shell', { OPENAI_API_KEY: 'offline-shell', PORT: '4201' });
  writeFileSync(join(project, '.env'), 'OPENAI_API_KEY=offline-default\nPORT=4201\n');
  check('offline-default');
  writeFileSync(join(project, '.env.local'), 'OPENAI_API_KEY="offline-local"\n');
  check('offline-local');
  check('offline-exported', { OPENAI_API_KEY: 'offline-exported' });
  unlinkSync(join(project, '.env'));
  check('offline-local', { PORT: '4201' });
});
