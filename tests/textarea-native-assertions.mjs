import assert from 'node:assert/strict';

export async function assertTextareaFormsAndThemes(page) {
  const field = page.getByRole('textbox', { name: 'Message', exact: true });
  const short = page.getByRole('textbox', { name: 'Short message', exact: true });
  const controlled = page.getByRole('textbox', { name: 'Controlled message', exact: true });
  const required = page.getByRole('textbox', { name: 'Required message', exact: true });
  const readonly = page.getByRole('textbox', { name: 'Read only message', exact: true });
  const disabled = page.getByRole('textbox', { name: 'Disabled message', exact: true });
  const invalid = page.getByRole('textbox', { name: 'Invalid message', exact: true });
  const external = page.getByRole('textbox', { name: 'External message', exact: true });
  await page.getByRole('button', { name: 'Reset messages' }).click();
  assert.equal(await field.inputValue(), 'Original\nmessage');
  assert.equal(await controlled.inputValue(), 'Controlled\nmessage');
  assert.equal(await short.getAttribute('title'), 'Forwarded title');
  assert.equal(await short.getAttribute('data-contract'), 'forwarded');
  assert.ok((await short.getAttribute('class')).includes('short-field'));
  assert.equal(await short.evaluate(el => getComputedStyle(el).resize), 'none');
  assert.equal(await required.getAttribute('maxlength'), '120');
  await page.getByText('Message', { exact: true }).click();
  assert.ok(await field.evaluate(el => el === document.activeElement));
  assert.equal(await page.getByRole('status', { name: 'Field event' }).innerText(), 'focused');
  const text = 'First line\n"Quotes" <tag> {braces} & \\ slash\n  indented';
  await field.fill(text);
  assert.equal(await field.inputValue(), text, 'Typing preserves multiline text and indentation');
  assert.equal(await page.getByRole('status', { name: 'Field event' }).innerText(), 'changed');
  await controlled.fill('Edited\ncontrolled');
  assert.equal(await page.getByRole('status', { name: 'Field event' }).innerText(), 'blurred');
  assert.equal(await controlled.inputValue(), 'Edited\ncontrolled');
  await readonly.focus();
  await page.keyboard.type('ignored');
  assert.equal(await readonly.inputValue(), 'Retained');
  await readonly.press('Tab');
  assert.ok(await invalid.evaluate(el => el === document.activeElement), 'Tab skips disabled');
  assert.ok(await disabled.isDisabled());
  await page.getByRole('button', { name: 'Submit messages' }).click();
  assert.equal(await page.getByRole('status', { name: 'Form result' }).innerText(), '');
  assert.equal(await required.evaluate(el => el.validity.valueMissing), true);
  assert.equal(await required.getAttribute('aria-invalid'), null, 'Native validity does not invent aria-invalid');
  await required.fill('Valid message');
  await external.fill('External\nedit');
  assert.equal(await field.inputValue(), text, 'Field remains unchanged before submission');
  await page.getByRole('button', { name: 'Submit messages' }).click();
  assert.deepEqual(JSON.parse(await page.getByRole('status', { name: 'Form result' }).textContent()), {
    message: text, controlled: 'Edited\ncontrolled', required: 'Valid message', readonly: 'Retained', external: 'External\nedit',
  });
  await page.getByRole('button', { name: 'Reset messages' }).click();
  assert.equal(await field.inputValue(), 'Original\nmessage');
  assert.equal(await controlled.inputValue(), 'Controlled\nmessage');
  assert.equal(await external.inputValue(), 'Outside\nform');
  for (const theme of ['light', 'dark']) {
    await page.evaluate(value => document.documentElement.className = value, theme);
    await field.focus();
    await field.press('Tab');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await field.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    assert.equal(await field.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    assert.equal(await field.evaluate(el => getComputedStyle(el, '::placeholder').color), theme === 'dark' ? 'rgb(178, 181, 164)' : 'rgb(86, 92, 75)');
    assert.equal(await readonly.evaluate(el => getComputedStyle(el).borderTopStyle), 'dashed');
    assert.equal(await disabled.evaluate(el => getComputedStyle(el).opacity), '0.5');
    assert.equal(await invalid.evaluate(el => getComputedStyle(el).borderTopColor), theme === 'dark' ? 'rgb(255, 170, 163)' : 'rgb(170, 34, 34)');
    await invalid.focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await invalid.evaluate(el => getComputedStyle(el).outlineColor), theme === 'dark' ? 'rgb(255, 170, 163)' : 'rgb(170, 34, 34)');
    assert.equal(await invalid.getAttribute('aria-describedby'), 'message-error');
    for (const width of [1440, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} has no overflow`);
    }
  }
}
