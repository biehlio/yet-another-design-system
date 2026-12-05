import assert from 'node:assert/strict';

export async function verifyBreadcrumb(nav, { links = ['Home', 'Components'], current = 'Breadcrumb', ellipsis = false } = {}) {
  assert.equal(await nav.evaluate(el => el.tagName), 'NAV');
  assert.ok((await nav.getAttribute('aria-label')) || (await nav.getAttribute('aria-labelledby')), 'Navigation has an authored name');
  const list = nav.getByRole('list');
  assert.equal(await list.evaluate(el => el.tagName), 'OL');
  assert.equal(await list.getAttribute('role'), 'list');
  assert.deepEqual(await nav.getByRole('link').allTextContents(), links);
  assert.equal(await nav.getByRole('listitem').count(), links.length + 1, 'Only authored ancestors and current page are accessible steps');
  for (const link of await nav.getByRole('link').all()) {
    assert.equal(await link.evaluate(el => el.tagName), 'A');
    assert.ok(await link.getAttribute('href'));
    assert.equal(await link.evaluate(el => getComputedStyle(el).textDecorationLine), 'underline');
  }
  const page = nav.locator('[aria-current="page"]');
  assert.equal(await page.count(), 1);
  assert.equal(await page.innerText(), current);
  assert.equal(await page.evaluate(el => el.tagName), 'SPAN');
  assert.equal(await page.getAttribute('role'), null);
  assert.equal(await page.getAttribute('tabindex'), null);
  assert.equal(await nav.getByRole('button').count(), 0);
  for (const separator of await list.locator(':scope > li[role=presentation]').all()) {
    assert.equal(await separator.getAttribute('aria-hidden'), 'true');
    assert.equal(await separator.getAttribute('tabindex'), null);
  }
  if (ellipsis) {
    const marker = nav.getByText('…', { exact: true });
    assert.equal(await marker.getAttribute('aria-hidden'), 'true');
    assert.equal(await marker.getAttribute('tabindex'), null);
    assert.equal(await marker.getAttribute('role'), null);
  }
  assert.ok(await nav.evaluate(el => el.scrollWidth <= el.clientWidth), 'Path wraps without horizontal scrolling');
}

export async function verifyBreadcrumbTheme(nav, theme) {
  const styles = await nav.evaluate(el => {
    const css = getComputedStyle(el);
    return { color: css.color, background: css.backgroundColor, scheme: css.colorScheme, font: css.fontFamily };
  });
  assert.equal(styles.color, theme === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
  assert.equal(styles.background, theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
  assert.equal(styles.scheme, theme);
  assert.match(styles.font, /JetBrains Mono Variable/);
}

export async function verifyBreadcrumbKeyboard(page, nav, destination) {
  const links = nav.getByRole('link');
  await links.first().focus();
  if (await links.count() > 1) {
    await page.keyboard.press('Tab');
    assert.ok(await links.nth(1).evaluate(el => el === document.activeElement));
    await page.keyboard.press('Shift+Tab');
  }
  assert.ok(await links.first().evaluate(el => el === document.activeElement));
  assert.equal(await links.first().evaluate(el => getComputedStyle(el).outlineWidth), '2px');
  await page.keyboard.press('Enter');
  assert.ok(await destination.evaluate(el => el === document.activeElement), 'Native fragment link follows its actual destination');
}
