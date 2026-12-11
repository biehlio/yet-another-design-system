import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { setChromeTextSettings } from './helpers/button-layout.mjs';
import { buttonFocusCases, recordButtonFocusEnvironment, traverseButtonFocus } from './helpers/button-focus.mjs';

const output = process.argv[2];
assert.ok(output, 'Pass an evidence output directory');
const profile = await mkdtemp(join(tmpdir(), 'yads-button-focus-'));
const site = await serveInputArtifact('out');
let context;
try {
  context = await chromium.launchPersistentContext(profile, {
    channel: 'chrome', viewport: null, reducedMotion: 'reduce', args: ['--window-size=1280,1000'],
  });
  const settings = context.pages()[0];
  await settings.goto('chrome://settings/appearance');
  const cases = process.argv.includes('--first-slice') ? buttonFocusCases.slice(0, 1) : buttonFocusCases;
  for (const testCase of cases) {
    const preferences = await setChromeTextSettings(settings, testCase);
    for (const theme of ['Light', 'Dark']) {
      const directory = join(output, `${theme}-${testCase.name}`);
      await mkdir(directory, { recursive: true });
      const page = await context.newPage();
      try {
        if (testCase.width) await page.setViewportSize({ width: testCase.width, height: 900 });
        await page.goto(`${site.url}/button/`);
        await page.getByRole('button', { name: 'Toggle theme', exact: true }).click();
        await page.getByRole('menuitem', { name: theme, exact: true }).click();
        await page.locator(`html.${theme.toLowerCase()}`).waitFor();
        await page.reload();
        await page.evaluate(() => document.fonts.ready);
        await recordButtonFocusEnvironment(page, settings, testCase, directory, theme, preferences);
        await traverseButtonFocus(page, directory, { showcase: true });
      } finally { await page.close(); }
    }
  }
} finally {
  await context?.close();
  await site.close();
  await rm(profile, { recursive: true, force: true });
}
