import assert from 'node:assert/strict';

export async function verifyStaticBadge(badge) {
  assert.equal(await badge.evaluate(el => el.tagName), 'SPAN');
  for (const attribute of ['role', 'tabindex', 'aria-live']) assert.equal(await badge.getAttribute(attribute), null);
  assert.equal(await badge.evaluate(el => getComputedStyle(el).borderRadius), '0px');
  assert.match(await badge.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono Variable/);
  assert.equal(await badge.evaluate(el => getComputedStyle(el).whiteSpace), 'normal');
}

export async function verifyBadgeTheme(badge, theme, variant = 'default') {
  const colors = await badge.evaluate(el => {
    const css = getComputedStyle(el);
    return [css.backgroundColor, css.color, css.colorScheme];
  });
  const dark = theme === 'dark';
  const ink = dark ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)';
  const paper = dark ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)';
  const expected = {
    default: [ink, paper],
    secondary: [dark ? 'rgb(65, 70, 56)' : 'rgb(216, 220, 205)', ink],
    destructive: [dark ? 'rgb(255, 170, 163)' : 'rgb(170, 34, 34)', dark ? 'rgb(18, 18, 18)' : 'rgb(255, 255, 255)'],
    outline: [paper, ink],
  };
  assert.deepEqual(colors, [...expected[variant], theme]);
  const luminance = color => {
    const [r, g, b] = color.match(/[\d.]+/g).slice(0, 3).map(Number).map(value => {
      const channel = value / 255;
      return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
    });
    return r * .2126 + g * .7152 + b * .0722;
  };
  const background = luminance(colors[0]);
  const foreground = luminance(colors[1]);
  assert.ok((Math.max(background, foreground) + .05) / (Math.min(background, foreground) + .05) >= 4.5, `${theme}/${variant} text contrast`);
}

export async function verifyBadgeContent(scope) {
  const verified = scope.getByText('Verified', { exact: true });
  await verifyStaticBadge(verified);
  const svg = verified.locator('svg');
  assert.equal(await svg.getAttribute('aria-hidden'), 'true');
  assert.equal(await svg.getAttribute('focusable'), 'false');
  assert.equal(await svg.evaluate(el => getComputedStyle(el).width), '14px');
  for (const text of ['Unread messages: 8', 'Open issues: 99', 'Results: 20+']) await scope.getByText(text, { exact: true }).waitFor();
  const long = scope.getByText('Awaiting security review from the platform team', { exact: true });
  const box = await long.boundingBox();
  assert.ok(box.height > 24, 'Long label wraps');
  assert.ok(await long.evaluate(el => el.scrollWidth <= el.clientWidth), 'No hidden long label text');
}

export async function verifyBadgeLink(page, scope) {
  const link = scope.getByRole('link', { name: 'Release notes', exact: true });
  assert.equal(await link.evaluate(el => el.tagName), 'A');
  assert.equal(await link.getAttribute('href'), '#badge-category');
  await scope.getByText('Release notes category destination in this example.', { exact: true }).focus();
  await page.keyboard.press('Shift+Tab');
  assert.ok(await link.evaluate(el => el === document.activeElement));
  assert.equal(await link.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
  assert.equal(await link.evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
  assert.notEqual(await link.evaluate(el => getComputedStyle(el).boxShadow), 'none');
  assert.match(await link.evaluate(el => getComputedStyle(el).textDecorationLine), /underline/);
  await page.keyboard.press('Enter');
  assert.ok(await scope.getByText('Release notes category destination in this example.', { exact: true }).evaluate(el => el === document.activeElement));
}
