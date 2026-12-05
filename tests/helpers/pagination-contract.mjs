import assert from 'node:assert/strict';

export async function verifyPaginationTheme(nav, theme) {
  assert.equal(await nav.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
  assert.equal(await nav.evaluate(el => getComputedStyle(el).color), theme === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
  assert.match(await nav.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono Variable/);
}

export async function verifyLocalPagination(page, region) {
  const nav = region.getByRole('navigation');
  assert.equal(await nav.evaluate(el => el.tagName), 'NAV');
  assert.equal(await nav.getByRole('list').count(), 1);
  assert.equal(await nav.getByRole('listitem').count(), 5);
  async function current(number) {
    await region.getByRole('heading', { name: `Review notes — page ${number} of 3` }).waitFor();
    assert.equal(await nav.locator('[aria-current="page"]').count(), 1);
    assert.equal(await nav.locator('[aria-current="page"]').innerText(), String(number));
    assert.equal(await nav.getByRole('link', { name: `Page ${number}`, exact: true }).getAttribute('aria-current'), 'page');
  }
  await nav.getByRole('link', { name: 'Page 1', exact: true }).click();
  await current(1);
  await region.getByText('Warm paper palette', { exact: true }).waitFor();
  const previous = nav.locator('a[aria-label="Go to previous page"]');
  assert.equal(await previous.getAttribute('href'), null);
  assert.equal(await previous.getAttribute('aria-disabled'), 'true');
  assert.equal(await previous.getAttribute('tabindex'), '-1');
  assert.equal(await previous.getAttribute('role'), null);
  const url = page.url();
  await previous.evaluate(el => el.click());
  assert.equal(page.url(), url);
  await previous.focus();
  await page.keyboard.press('Enter');
  assert.equal(page.url(), url);
  await current(1);
  await nav.getByRole('link', { name: 'Page 1', exact: true }).focus();
  await page.keyboard.press('Shift+Tab');
  assert.ok(!await previous.evaluate(el => el === document.activeElement), 'Unavailable previous skipped by Tab');
  const second = nav.getByRole('link', { name: 'Page 2', exact: true });
  await second.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  assert.ok(await second.evaluate(el => el === document.activeElement));
  assert.equal(await second.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
  await page.keyboard.press('Enter');
  await current(2);
  await region.getByText('Keyboard focus audit', { exact: true }).waitFor();
  const destination = await second.getAttribute('href');
  assert.ok(destination.startsWith('#') && destination !== '#');
  assert.equal(decodeURIComponent(new URL(page.url()).hash), destination);
  await nav.getByRole('link', { name: 'Go to next page' }).click();
  await current(3);
  await region.getByText('Release checklist', { exact: true }).waitFor();
  const next = nav.locator('a[aria-label="Go to next page"]');
  assert.equal(await next.getAttribute('href'), null);
  assert.equal(await next.getAttribute('tabindex'), '-1');
  assert.equal(await next.getAttribute('aria-disabled'), 'true');
  const lastUrl = page.url();
  await next.evaluate(el => el.click());
  await next.focus();
  await page.keyboard.press('Enter');
  assert.equal(page.url(), lastUrl);
  await current(3);
  await nav.getByRole('link', { name: 'Go to previous page' }).click();
  await current(2);
}

export async function verifyPaginationAnchors(page, region) {
  const nav = region.getByRole('navigation', { name: 'Archive pages' });
  assert.equal(await nav.locator('li').count(), 4);
  const ellipsis = nav.locator('li > span');
  assert.equal(await ellipsis.innerText(), '…');
  assert.equal(await ellipsis.getAttribute('aria-hidden'), 'true');
  assert.equal(await ellipsis.getAttribute('tabindex'), null);
  assert.equal(await ellipsis.getAttribute('role'), null);
  await region.getByRole('button', { name: 'Focus link ref' }).click();
  const first = nav.getByRole('link', { name: '1', exact: true });
  assert.ok(await first.evaluate(el => el === document.activeElement));
  assert.equal(await region.getByRole('status').innerText(), 'A');
  assert.equal(await first.getAttribute('title'), 'Native archive link');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  assert.ok(await nav.getByRole('link', { name: '5', exact: true }).evaluate(el => el === document.activeElement), 'Ellipsis skipped in link Tab order');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await first.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
  await page.keyboard.press('Enter');
  const target = region.getByRole('heading', { name: 'Archive 1: Foundations', exact: true });
  assert.ok(await target.evaluate(el => el === document.activeElement));
  assert.equal(await region.getByRole('status').innerText(), 'Opened archive 1');
  assert.equal(decodeURIComponent(new URL(page.url()).hash), await first.getAttribute('href'));
}
