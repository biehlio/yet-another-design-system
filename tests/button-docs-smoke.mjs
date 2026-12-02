import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.argv[2];
if (!base) throw new Error('Pass the static demo base URL');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({
    permissions: ['clipboard-read', 'clipboard-write'],
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(new URL('/button/', base).href);
  const playground = page.getByRole('region', { name: 'Usage playground' });
  const preview = playground.getByRole('region', { name: 'Live preview' });
  await playground.getByLabel('Label', { exact: true }).fill('Ship it');
  await playground
    .getByRole('combobox', { name: 'Variant', exact: true })
    .selectOption('outline');
  await playground
    .getByRole('combobox', { name: 'Size', exact: true })
    .selectOption('lg');
  await preview.getByRole('button', { name: 'Ship it', exact: true }).waitFor();
  await playground.getByRole('button', { name: 'Expand source' }).click();
  const source = playground.getByRole('region', { name: 'React source' });
  assert.match(await source.innerText(), /variant="outline"/);
  assert.match(await source.innerText(), /size="lg"/);
  assert.match(await source.innerText(), /\{"Ship it"\}/);
  await playground.getByRole('button', { name: 'Reset playground' }).click();
  assert.equal(
    await playground.getByLabel('Label', { exact: true }).inputValue(),
    'Add item',
  );
  assert.equal(
    await playground
      .getByRole('combobox', { name: 'Variant', exact: true })
      .inputValue(),
    'secondary',
  );
  assert.equal(
    await playground
      .getByRole('combobox', { name: 'Size', exact: true })
      .inputValue(),
    'default',
  );
  await preview
    .getByRole('button', { name: 'Add item', exact: true })
    .waitFor();
  // Collapsed display still copies a complete module through the real clipboard.
  await playground.getByRole('button', { name: 'Collapse source' }).click();
  assert.equal(
    await playground
      .getByRole('button', { name: 'Expand source' })
      .getAttribute('aria-expanded'),
    'false',
  );
  assert.doesNotMatch(await source.innerText(), /<\/Button>/);
  await playground.getByRole('button', { name: 'Copy source' }).focus();
  await page.keyboard.press('Enter');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  assert.equal(
    copied,
    'import { Button } from "@/components/ui/yads-button";\n\nexport default function Example() {\n  return (\n    <Button\n      variant="secondary"\n      size="default"\n    >\n      {"Add item"}\n    </Button>\n  );\n}\n',
  );
  await playground
    .getByRole('status')
    .filter({ hasText: 'Source copied.' })
    .waitFor();
  await playground.getByRole('button', { name: 'Expand source' }).focus();
  await page.keyboard.press('Space');
  assert.equal((await source.innerText()).trim(), copied.trim());
  const label = 'Ship "quoted" <tag> {value} & \\ path';
  await playground.getByLabel('Label', { exact: true }).fill(label);
  await playground
    .getByRole('combobox', { name: 'Icon placement', exact: true })
    .selectOption('only');
  const action = preview.getByRole('button', { name: label, exact: true });
  await action.waitFor();
  assert.equal(await action.innerText(), '');
  await playground
    .getByRole('checkbox', { name: 'Disabled', exact: true })
    .check();
  await playground
    .getByRole('checkbox', { name: 'Full width', exact: true })
    .check();
  assert.ok(await action.isDisabled());
  assert.equal(await action.evaluate((el) => el.style.width), '100%');
  const availableWidth = await preview.evaluate(
    (el) =>
      el.clientWidth -
      parseFloat(getComputedStyle(el).paddingLeft) -
      parseFloat(getComputedStyle(el).paddingRight),
  );
  assert.ok(
    Math.abs((await action.boundingBox()).width - availableWidth) < 1,
    'Full width fills the preview content area',
  );
  await playground.getByRole('button', { name: 'Copy source' }).click();
  const iconSource = await page.evaluate(() => navigator.clipboard.readText());
  assert.ok(
    iconSource.includes(
      'aria-label={"Ship \\"quoted\\" \\u003ctag\\u003e {value} & \\\\ path"}',
    ),
  );
  assert.ok(iconSource.includes('style={{ width: "100%" }}'));
  assert.ok(iconSource.includes('\n      disabled\n'));
  assert.ok(iconSource.includes('<svg aria-hidden="true"'));
  await playground.getByLabel('Label', { exact: true }).fill('   ');
  await preview
    .getByRole('button', { name: 'Add item', exact: true })
    .waitFor();
  assert.match(await source.innerText(), /aria-label=\{"Add item"\}/);
  await playground.getByRole('button', { name: 'Reset playground' }).click();
  assert.equal(
    await playground
      .getByRole('checkbox', { name: 'Disabled', exact: true })
      .isChecked(),
    false,
  );
  assert.equal(
    await playground
      .getByRole('checkbox', { name: 'Full width', exact: true })
      .isChecked(),
    false,
  );
  assert.equal(
    await playground
      .getByRole('combobox', { name: 'Icon placement', exact: true })
      .inputValue(),
    'none',
  );
  for (const [variant, background] of [
    ['default', 'rgb(18, 18, 18)'],
    ['secondary', 'rgb(255, 233, 122)'],
    ['outline', 'rgb(238, 238, 222)'],
    ['ghost', 'rgba(0, 0, 0, 0)'],
    ['link', 'rgba(0, 0, 0, 0)'],
    ['destructive', 'rgb(252, 70, 66)'],
  ]) {
    await playground
      .getByRole('combobox', { name: 'Variant', exact: true })
      .selectOption(variant);
    assert.ok((await source.innerText()).includes(`variant="${variant}"`));
    assert.equal(
      await preview
        .getByRole('button')
        .evaluate((el) => getComputedStyle(el).backgroundColor),
      background,
      `${variant} preview matches its source`,
    );
  }
  for (const size of ['sm', 'lg', 'icon', 'default']) {
    await playground
      .getByRole('combobox', { name: 'Size', exact: true })
      .selectOption(size);
    assert.ok((await source.innerText()).includes(`size="${size}"`));
    assert.equal(
      await preview
        .getByRole('button')
        .evaluate((el) => el.getBoundingClientRect().height),
      size === 'sm' ? 36 : size === 'lg' ? 44 : 40,
    );
    assert.equal(
      await playground
        .getByRole('combobox', { name: 'Icon placement', exact: true })
        .isDisabled(),
      size === 'icon',
    );
  }
  for (const placement of ['start', 'end', 'none']) {
    await playground
      .getByRole('combobox', { name: 'Icon placement', exact: true })
      .selectOption(placement);
    const markup = await preview.getByRole('button').innerHTML();
    assert.equal(markup.includes('<svg'), placement !== 'none');
    const text = await source.innerText();
    if (placement === 'start')
      assert.ok(text.indexOf('<svg') < text.indexOf('{"Add item"}'));
    if (placement === 'end')
      assert.ok(text.indexOf('<svg') > text.indexOf('{"Add item"}'));
  }
  const installation = page.getByRole('region', {
    name: 'Installation',
    exact: true,
  });
  const command = await installation
    .locator('[data-install-command]')
    .innerText();
  assert.match(
    command,
    /add biehlio\/yet-another-design-system\/button#[a-f0-9]{40}$/,
  );
  await installation.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    command,
  );
  // A browser rejecting clipboard access must not report a successful copy.
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => {
      throw new DOMException('Denied', 'NotAllowedError');
    };
  });
  await playground.getByRole('button', { name: 'Copy source' }).click();
  await playground
    .getByRole('status')
    .filter({
      hasText:
        'Could not copy. Expand the source, then select and copy it manually.',
    })
    .waitFor();
  await installation.getByRole('button', { name: 'Copy command' }).click();
  await installation
    .getByRole('status')
    .filter({ hasText: 'Select and copy the command above.' })
    .waitFor();
  for (const theme of ['Light', 'Dark']) {
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    await page.getByRole('menu').waitFor({ state: 'hidden' });
    await source.locator('span').first().waitFor();
    const colors = await source
      .locator('span')
      .evaluateAll((nodes) => [
        ...new Set(nodes.map((node) => getComputedStyle(node).color)),
      ]);
    assert.ok(
      colors.length >= 3,
      `Source has syntax highlighting (${theme}): ${colors}`,
    );
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await playground
        .getByLabel('Label', { exact: true })
        .fill('A very long arbitrary label '.repeat(20));
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${theme} document overflow at ${width}`,
      );
      assert.ok(
        await source.evaluate((el) => el.scrollWidth > el.clientWidth),
        'Long code scrolls within its region',
      );
      await source.focus();
      assert.ok(await source.evaluate((el) => el === document.activeElement));
      await page.screenshot({
        path: `/tmp/yads-button-docs-${theme}-${width}.png`,
        fullPage: true,
      });
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await playground.getByRole('button', { name: 'Reset playground' }).click();
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: Button controls/source/reset, full clipboard copy, expand/collapse keyboard, escaping, icons, failure feedback, installation, light/dark and narrow layouts',
  );
} finally {
  await browser.close();
}
