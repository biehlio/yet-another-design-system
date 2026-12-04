import assert from 'node:assert/strict';

export async function verifyAlertTheme(notice, theme, destructive = false) {
  const style = await notice.evaluate(el => {
    const css = getComputedStyle(el);
    return { background: css.backgroundColor, color: css.color, border: css.borderTopColor, radius: css.borderRadius, font: css.fontFamily, scheme: css.colorScheme };
  });
  assert.equal(style.background, theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
  assert.equal(style.color, destructive ? theme === 'dark' ? 'rgb(255, 170, 163)' : 'rgb(170, 34, 34)' : theme === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
  assert.equal(style.border, destructive ? style.color : theme === 'dark' ? 'rgb(150, 156, 135)' : 'rgb(114, 122, 96)');
  assert.equal(style.radius, '0px');
  assert.match(style.font, /JetBrains Mono Variable/);
  assert.equal(style.scheme, theme);
}

export async function verifyAlertLayout(notice, icon = true) {
  assert.ok(await notice.evaluate(el => el.scrollWidth <= el.clientWidth + 1), 'Notice content fits');
  const svg = notice.locator(':scope > svg');
  assert.equal(await svg.count(), icon ? 1 : 0);
  if (icon) {
    assert.equal(await svg.getAttribute('aria-hidden'), 'true');
    assert.equal(await svg.getAttribute('focusable'), 'false');
    const iconBox = await svg.boundingBox();
    assert.equal(iconBox.width, 16);
    for (const text of await notice.locator(':scope > div').all()) {
      const box = await text.boundingBox();
      assert.ok(box.x >= iconBox.x + iconBox.width, 'Icon never overlaps text');
    }
  }
}

export async function verifyAlertForm(section) {
  const input = section.getByRole('textbox', { name: 'Project name' });
  const result = section.getByRole('status', { name: 'Form result' });
  await input.fill('');
  await section.getByRole('button', { name: 'Save locally' }).click();
  assert.equal(await input.evaluate(el => el.validity.valid), false);
  assert.ok((await result.innerText()).includes('No local result yet.'));
  await input.fill('Voyager');
  await input.press('Enter');
  await result.getByText('Saved locally: Voyager', { exact: true }).waitFor();
  assert.equal(await input.evaluate(el => document.activeElement === el), true, 'Submission does not move focus');
  await section.getByRole('button', { name: 'Reset form' }).click();
  assert.equal(await input.inputValue(), 'Atlas');
  await result.getByText('No local result yet.', { exact: true }).waitFor();
}
