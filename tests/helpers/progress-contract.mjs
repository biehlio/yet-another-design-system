import assert from 'node:assert/strict';

export async function verifyProgress(bar, value, max = 100, text) {
  assert.equal(await bar.getAttribute('role'), 'progressbar');
  assert.equal(await bar.getAttribute('aria-valuemin'), '0');
  assert.equal(await bar.getAttribute('aria-valuemax'), String(max));
  assert.equal(await bar.getAttribute('aria-valuenow'), value === null ? null : String(value));
  assert.equal(await bar.getAttribute('aria-valuetext'), value === null ? null : text ?? `${Math.round(value / max * 100)}%`);
  const state = value === null ? 'indeterminate' : value === max ? 'complete' : 'loading';
  assert.equal(await bar.getAttribute('data-state'), state);
  assert.equal(await bar.getAttribute('data-value'), value === null ? null : String(value));
  assert.equal(await bar.getAttribute('data-max'), String(max));
  const fill = bar.locator(':scope > div');
  assert.equal(await fill.getAttribute('data-state'), state);
  assert.equal(await fill.getAttribute('data-value'), value === null ? null : String(value));
  assert.equal(await fill.getAttribute('data-max'), String(max));
  assert.equal(await bar.getAttribute('tabindex'), null);
  assert.equal(await bar.getAttribute('aria-live'), null);
  const ratio = await bar.evaluate(el => el.firstElementChild.getBoundingClientRect().width / el.getBoundingClientRect().width);
  assert.ok(Math.abs(ratio - (value === null ? .35 : value === max ? 1 : value / max)) < .01, `fill ${ratio} agrees with ${value}/${max}`);
}

export async function verifyProgressTheme(bar, theme) {
  assert.equal(await bar.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(86, 92, 75)' : 'rgb(216, 220, 205)');
  assert.equal(await bar.locator(':scope > div').evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
  assert.match(await bar.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono Variable/);
  assert.equal(await bar.evaluate(el => getComputedStyle(el).borderRadius), '0px');
}
