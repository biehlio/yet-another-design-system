import assert from 'node:assert/strict';

export const gallerySections = [
  ['button-variants', 'Variants'],
  ['button-sizes', 'Sizes'],
  ['button-icons', 'Leading and trailing icons'],
  ['button-icon-only', 'Icon only'],
  ['button-full-width', 'Full width'],
  ['button-disabled', 'Disabled'],
  ['button-customization', 'className customization'],
  ['button-composition', 'buttonVariants composition'],
];

// Shared visible-outcome contract for the documentation and the fresh installed consumer.
export async function assertGalleryPreviews(root, theme = 'light') {
  const variants = root.getByRole('region', { name: 'Variants', exact: true });
  const preview = variants.getByRole('region', { name: 'Live preview' });
  for (const name of [
    'Default',
    'Secondary',
    'Outline',
    'Ghost',
    'Link',
    'Destructive',
  ])
    await preview.getByRole('button', { name, exact: true }).waitFor();
  assert.equal(await preview.getByRole('button').count(), 6);
  for (const [name, light, dark] of [
    ['Default', 'rgb(18, 18, 18)', 'rgb(255, 233, 122)'],
    ['Secondary', 'rgb(255, 233, 122)', 'rgb(48, 51, 41)'],
    ['Outline', 'rgb(247, 247, 239)', 'rgb(32, 34, 29)'],
    ['Ghost', 'rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)'],
    ['Link', 'rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)'],
    ['Destructive', 'rgb(185, 54, 50)', 'rgb(168, 50, 50)'],
  ]) {
    const button = preview.getByRole('button', { name, exact: true });
    assert.equal(
      await button.evaluate((el) => getComputedStyle(el).backgroundColor),
      theme === 'dark' ? dark : light,
      `${name} keeps its ${theme} appearance`,
    );
    assert.match(
      await button.evaluate((el) => getComputedStyle(el).fontFamily),
      /JetBrains Mono/,
    );
    assert.equal(
      await button.evaluate((el) => getComputedStyle(el).borderRadius),
      '0px',
    );
  }
  const sizes = root.getByRole('region', { name: 'Sizes', exact: true });
  const sizePreview = sizes.getByRole('region', { name: 'Live preview' });
  for (const [name, height] of [
    ['Small', 36],
    ['Default', 40],
    ['Large', 44],
    ['Add item', 40],
  ]) {
    const button = sizePreview.getByRole('button', { name, exact: true });
    assert.equal(
      await button.evaluate((el) => el.getBoundingClientRect().height),
      height,
    );
  }
  assert.equal(
    await sizePreview.getByRole('button', { name: 'Add item' }).innerText(),
    '',
  );
  const icons = root
    .getByRole('region', { name: 'Leading and trailing icons', exact: true })
    .getByRole('region', { name: 'Live preview' });
  for (const [name, leading] of [
    ['Add item', true],
    ['Continue', false],
  ]) {
    const button = icons.getByRole('button', { name, exact: true });
    assert.equal(await button.locator('svg[aria-hidden="true"]').count(), 1);
    assert.equal(
      await button.evaluate((el) => el.firstChild.nodeName === 'svg'),
      leading,
    );
  }
  const iconOnly = root
    .getByRole('region', { name: 'Icon only', exact: true })
    .getByRole('region', { name: 'Live preview' })
    .getByRole('button', { name: 'Add item', exact: true });
  assert.equal(await iconOnly.innerText(), '');
  assert.equal(await iconOnly.locator('svg[aria-hidden="true"]').count(), 1);
  const fullWidth = root
    .getByRole('region', { name: 'Full width', exact: true })
    .getByRole('region', { name: 'Live preview' });
  const fullButton = fullWidth.getByRole('button', { name: 'Create account' });
  const available = await fullWidth.evaluate(
    (el) =>
      el.clientWidth -
      parseFloat(getComputedStyle(el).paddingLeft) -
      parseFloat(getComputedStyle(el).paddingRight),
  );
  assert.ok(
    Math.abs((await fullButton.boundingBox()).width - available) < 1,
    'Button fills its available container',
  );
  const disabled = root
    .getByRole('region', { name: 'Disabled', exact: true })
    .getByRole('region', { name: 'Live preview' });
  assert.equal(await disabled.getByRole('button').count(), 2);
  for (const button of await disabled.getByRole('button').all())
    assert.ok(await button.isDisabled());
  for (const [region, name] of [
    ['className customization', 'Custom action'],
    ['buttonVariants composition', 'Compose styles'],
  ]) {
    const button = root
      .getByRole('region', { name: region, exact: true })
      .getByRole('region', { name: 'Live preview' })
      .getByRole('button', { name, exact: true });
    assert.equal(
      await button.evaluate((el) => getComputedStyle(el).borderTopStyle),
      'dashed',
    );
    assert.equal(
      await button.evaluate((el) => getComputedStyle(el).borderTopWidth),
      '2px',
    );
    assert.equal(
      await button.evaluate((el) => el.getBoundingClientRect().height),
      48,
    );
    assert.equal(await button.getAttribute('type'), 'button');
    assert.equal(
      await button.evaluate((el) => getComputedStyle(el).paddingInlineStart),
      '24px',
    );
  }
  assert.equal(
    await root
      .getByRole('button', { name: 'Custom action', exact: true })
      .evaluate((el) => getComputedStyle(el).letterSpacing),
    '1.12px',
  );
  assert.equal(
    await root
      .getByRole('button', { name: 'Compose styles', exact: true })
      .evaluate((el) => getComputedStyle(el).fontWeight),
    '700',
  );
}
