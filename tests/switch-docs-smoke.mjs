import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.argv[2];
if (!base) throw new Error('Pass the built documentation URL');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({
    permissions: ['clipboard-read', 'clipboard-write'],
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(new URL('/switch/', base).href);
  const playground = page.getByRole('region', {
    name: 'Usage playground',
    exact: true,
  });
  const preview = playground.getByRole('region', {
    name: 'Live preview',
    exact: true,
  });
  const toggle = preview.getByRole('switch');
  const checked = playground.getByRole('checkbox', {
    name: 'Checked',
    exact: true,
  });
  const disabled = playground.getByRole('checkbox', {
    name: 'Disabled',
    exact: true,
  });
  await checked.waitFor();
  assert.equal(await toggle.getAttribute('aria-checked'), 'false');
  await checked.check();
  assert.equal(await toggle.getAttribute('aria-checked'), 'true');
  await preview.getByText('Push notifications', { exact: true }).click();
  assert.equal(await checked.isChecked(), false);
  await toggle.focus();
  await page.keyboard.press('Space');
  assert.equal(await checked.isChecked(), true);
  assert.equal(
    await toggle.evaluate((el) => getComputedStyle(el).outlineWidth),
    '2px',
  );
  await disabled.check();
  await preview
    .getByText('Push notifications', { exact: true })
    .click({ force: true });
  assert.ok(await toggle.isDisabled());
  assert.equal(await toggle.getAttribute('aria-checked'), 'true');
  const label = 'Send "quoted" <tag> {value} & \\ path ` ${safe} \u2028';
  const description =
    'Details\nwith "quotes", <markup>, {braces}, \\ and \u2029';
  await playground.getByLabel('Label', { exact: true }).fill(label);
  assert.equal(await playground.getByLabel('Description', { exact: true }).getAttribute('rows'), '3', 'Description uses the YADS Textarea default');
  await playground.getByLabel('Description', { exact: true }).fill(description);
  await choosePlaygroundOption(playground, 'Label position', 'start');
  assert.equal(
    await toggle.getAttribute('aria-describedby'),
    await preview.locator('p').getAttribute('id'),
  );
  assert.equal(await preview.locator('p').textContent(), description);
  assert.ok(
    (await preview.locator('label').boundingBox()).x <
      (await toggle.boundingBox()).x,
  );
  await playground
    .getByRole('button', { name: 'Copy sample', exact: true })
    .click();
  const source = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(source, /^"use client";/);
  assert.match(source, /useId, useState/);
  assert.match(source, /useState\(true\)/);
  assert.match(source, /checked=\{checked\}/);
  assert.match(source, /onCheckedChange=\{setChecked\}/);
  assert.match(source, /disabled/);
  assert.match(source, /\\u003ctag\\u003e/);
  assert.ok(!source.includes('defaultChecked'));
  assert.ok(
    (await playground.locator('pre').innerText()).length < source.length,
    'Collapsed display still copies the complete module',
  );
  const expand = playground.getByRole('button', { name: 'Expand sample' });
  await expand.focus();
  await page.keyboard.press('Enter');
  assert.equal(
    (await playground.locator('pre').innerText()).trim(),
    source.trim(),
  );
  await playground.getByRole('button', { name: 'Collapse sample' }).click();
  for (const blank of ['', '   ']) {
    await playground.getByLabel('Label', { exact: true }).fill(blank);
    assert.equal(await toggle.getAttribute('aria-label'), 'Push notifications');
    await playground.getByRole('button', { name: 'Copy sample' }).click();
    assert.match(
      await page.evaluate(() => navigator.clipboard.readText()),
      /aria-label=\{"Push notifications"\}/,
    );
  }
  await playground.getByRole('button', { name: 'Reset playground' }).click();
  assert.equal(await checked.isChecked(), false);
  assert.equal(await disabled.isChecked(), false);
  assert.equal(
    await playground.getByLabel('Label', { exact: true }).inputValue(),
    'Push notifications',
  );
  assert.equal(
    await playground.getByLabel('Description', { exact: true }).inputValue(),
    'Receive updates about your account.',
  );
  assert.equal(
    await playground
      .getByRole('button', { name: 'Label position' }).getAttribute('data-value'),
    'end',
  );
  assert.equal(await toggle.getAttribute('aria-checked'), 'false');
  assert.equal(await toggle.isEnabled(), true);
  await playground.getByRole('button', { name: 'Copy sample' }).click();
  const resetSource = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(resetSource, /useState\(false\)/);
  assert.match(resetSource, /\{"Push notifications"\}/);
  assert.match(resetSource, /\{"Receive updates about your account\."\}/);
  assert.match(resetSource, /className="flex flex-row items-center/);
  assert.doesNotMatch(resetSource, /style=/);
  assert.ok(!resetSource.includes('disabled'));
  for (const blank of ['', '   ']) {
    await playground.getByLabel('Description', { exact: true }).fill(blank);
    assert.equal(await toggle.getAttribute('aria-describedby'), null);
    await playground.getByRole('button', { name: 'Copy sample' }).click();
    assert.ok(
      !(await page.evaluate(() => navigator.clipboard.readText())).includes(
        'aria-describedby',
      ),
    );
  }
  await context.grantPermissions([]);
  await page.evaluate(() => {
    Object.defineProperty(navigator.clipboard, 'writeText', {
      value: async () => {
        throw new Error('Denied');
      },
    });
  });
  await playground.getByRole('button', { name: 'Copy sample' }).click();
  await playground
    .getByRole('status')
    .filter({
      hasText:
        'Could not copy. Expand the sample, then select and copy it manually.',
    })
    .waitFor();
  assert.deepEqual(errors, []);
  console.log(
    'Passed: controlled Switch playground, direct/checked controls, disabled label, configuration/source, escaping, fallback naming, keyboard expansion/copy failure and reset.',
  );
} finally {
  await browser.close();
}
