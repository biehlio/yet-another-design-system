import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import { assertTextareaFormsAndThemes } from './textarea-native-assertions.mjs';

const scratch = await mkdtemp(join(tmpdir(), 'yads-textarea-native-'));
let server, browser;
try {
  await writeFile(join(scratch, 'native-contract.tsx'), await readFile('tests/fixtures/textarea/native-contract.tsx.template', 'utf8'));
  await writeFile(join(scratch, 'main.tsx'), `import { createRoot } from 'react-dom/client';
import NativeContract from './native-contract';
createRoot(document.getElementById('root')!).render(<NativeContract />);`);
  await writeFile(join(scratch, 'index.html'), '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="root"></div><script type="module" src="/main.tsx"></script></body></html>');
  server = await createServer({
    configFile: false, root: scratch,
    esbuild: { jsx: 'automatic' },
    resolve: { alias: {
      '@/components/ui/yads-textarea': resolve('src/components/ui/textarea.tsx'),
      'react-dom/client': resolve('node_modules/react-dom/client.js'),
      'react/jsx-runtime': resolve('node_modules/react/jsx-runtime.js'),
      'react': resolve('node_modules/react'),
    } },
    server: { host: '127.0.0.1', port: 0, fs: { allow: [scratch, process.cwd()] } },
  });
  await server.listen();
  browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(5000);
  await page.goto(server.resolvedUrls.local[0]);
  const field = page.getByRole('textbox', { name: 'Message', exact: true });
  await field.waitFor();
  assert.equal(await field.getAttribute('rows'), '3');
  assert.equal(await page.getByRole('textbox', { name: 'Short message' }).getAttribute('rows'), '1');
  assert.equal(await field.evaluate(el => getComputedStyle(el).resize), 'vertical');
  await page.getByRole('button', { name: 'Focus message' }).click();
  assert.ok(await field.evaluate(el => el === document.activeElement));
  const height = (await field.boundingBox()).height;
  await field.fill('A long message\n'.repeat(50));
  assert.equal((await field.boundingBox()).height, height, 'Content must not auto-grow the field');
  assert.ok(await field.evaluate(el => el.scrollHeight > el.clientHeight), 'Long content scrolls');
  await assertTextareaFormsAndThemes(page);
  console.log('Passed: native Textarea rows/ref/scrolling, controlled/uncontrolled forms, validation, reset, props/events and isolated light/dark states.');
} finally {
  await browser?.close();
  await server?.close();
  await rm(scratch, { recursive: true, force: true });
}
