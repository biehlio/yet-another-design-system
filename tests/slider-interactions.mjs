import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { checkSliderContract, checkSliderTouch } from './helpers/slider-contract.mjs';

const output = await mkdtemp(join(tmpdir(), 'yads-slider-interactions-'));
let server, browser;
try {
  execFileSync('pnpm', ['exec', 'vite', 'build', '--config', 'tests/fixtures/slider-contract/vite.config.mjs', '--outDir', output], { stdio: 'inherit' });
  server = await serveInputArtifact(output);
  browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  await page.goto(server.url);
  await checkSliderContract(page);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  const touch = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await touch.goto(server.url);
  await checkSliderTouch(touch);
  await touch.close();
  console.log('Passed standalone Slider public interactions without site CSS.');
} finally { await browser?.close(); await server?.close(); await rm(output, { recursive: true, force: true }); }
