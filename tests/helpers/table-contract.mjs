import assert from 'node:assert/strict';

export async function verifyInvoiceTable(region, { dataset = 'invoices', footer = true } = {}) {
  const table = region.getByRole('table');
  assert.equal(await table.evaluate(el => el.tagName), 'TABLE');
  assert.equal(await table.getAttribute('role'), null);
  assert.equal(await table.getAttribute('tabindex'), null);
  assert.equal(await table.locator('caption').count(), 1);
  assert.equal(await table.locator('thead th[scope="col"]').count(), 4);
  assert.equal(await table.locator('tfoot').count(), footer ? 1 : 0);
  assert.equal(await table.locator('tbody tr').count(), dataset === 'invoices' ? 3 : 1);
  if (dataset === 'empty') assert.equal(await table.getByRole('cell', { name: 'No invoices found.' }).getAttribute('colspan'), '4');
  else assert.equal(await table.locator('tbody th[scope="row"]').count(), dataset === 'invoices' ? 3 : 1);
  if (footer) assert.equal(await table.locator('tfoot th').getAttribute('colspan'), '3');
  assert.equal(await table.locator('[role="grid"], [aria-selected], [aria-sort]').count(), 0);
}
export async function verifyTableTheme(table, theme) {
  assert.equal(await table.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
  assert.equal(await table.evaluate(el => getComputedStyle(el).color), theme === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
  assert.match(await table.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono Variable/);
  const caption = table.locator('caption');
  assert.equal(await caption.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)', 'Caption has its own contrasting surface on an unstyled host');
}
export async function verifyTableScroll(page, region, width) {
  assert.equal(await region.getAttribute('tabindex'), '0');
  await region.scrollIntoViewIfNeeded();
  await region.evaluate(el => el.scrollLeft = 0);
  await region.focus();
  assert.ok(await region.evaluate(el => el === document.activeElement));
  await page.keyboard.press('ArrowRight');
  assert.equal(await region.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
  assert.equal(await region.evaluate(el => getComputedStyle(el).outlineOffset), '-2px', 'Region focus ring stays on its own contrasting themed background');
  assert.equal(await region.evaluate(el => getComputedStyle(el).overflowX), 'auto');
  if (width <= 390) {
    assert.ok(await region.evaluate(el => el.scrollWidth > el.clientWidth), 'Wide data overflows the contained region');
    await page.waitForFunction(el => el.scrollLeft > 0, await region.elementHandle());
    const box = await region.boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= width, 'Scroll region stays inside the viewport');
  }
}
export async function verifyTableSpans(region) {
  assert.equal(await region.getByRole('columnheader', { name: 'Region' }).getAttribute('rowspan'), '2');
  assert.equal(await region.getByRole('columnheader', { name: 'Revenue' }).getAttribute('colspan'), '2');
  assert.equal(await region.getByRole('columnheader', { name: 'Revenue' }).getAttribute('scope'), 'colgroup');
  assert.equal(await region.getByRole('rowheader', { name: 'North' }).getAttribute('rowspan'), '2');
  assert.equal(await region.getByRole('rowheader', { name: 'North' }).getAttribute('scope'), 'rowgroup');
  assert.equal(await region.locator('colgroup').count(), 2);
}
export async function verifyTableNative(page, region) {
  await region.getByRole('button', { name: 'Focus table ref' }).click();
  const table = region.getByRole('table');
  assert.ok(await table.evaluate(el => el === document.activeElement));
  assert.equal(await region.getByRole('status').innerText(), 'TABLE');
  assert.equal(await table.getAttribute('title'), 'Native project table');
  assert.equal(await table.getAttribute('data-project'), 'atlas');
  await page.keyboard.press('ArrowRight');
  assert.equal(await region.getByRole('status').innerText(), 'TABLE:ArrowRight');
  await page.keyboard.press('Tab');
  const link = region.getByRole('link', { name: 'Review Atlas' });
  assert.ok(await link.evaluate(el => el === document.activeElement));
  assert.equal(await link.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
  // Cell padding leaves space for the offset outline on every side.
  assert.ok(await link.evaluate(el => {
    const link = el.getBoundingClientRect(), cell = el.parentElement.getBoundingClientRect();
    return link.left - cell.left >= 4 && cell.right - link.right >= 4 && link.top - cell.top >= 4 && cell.bottom - link.bottom >= 4;
  }));
  await page.keyboard.press('Enter');
  assert.ok(await region.locator('#table-review').evaluate(el => el === document.activeElement));
  assert.equal(await region.getByRole('status').innerText(), 'Review link activated.');
}
