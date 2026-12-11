import assert from 'node:assert/strict';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { auditButtonPage, auditButtonLighthouse } from './helpers/button-audit.mjs';

const output = process.argv[2];
assert.ok(output, 'Pass an evidence output directory');
const site = await serveInputArtifact('out');
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] });
  await auditButtonPage(page, `${site.url}/button/`, join(output, 'axe'), { showcase: true });
  await browser.close();
  await auditButtonLighthouse(`${site.url}/button/`, join(output, 'lighthouse'), { showcase: true });
} finally { await browser?.close(); await site.close(); }
