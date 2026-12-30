import { expect, test } from '@playwright/test';

test('each camp landmark opens its own illustrated story', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/camp.html#contents');
  const book = page.locator('#stage canvas').first();
  const rows = page.locator('.story-link');
  await expect(rows.first()).toBeVisible();
  const order = await rows.evaluateAll(els => els.map(el => el.getAttribute('aria-label')));
  const map = page.getByRole('button', { name: 'Show camp map' });
  if (isMobile) {
    await map.click();
    await page.getByRole('button', { name: 'Show story list' }).click();
    await expect(rows.first()).toBeVisible();
  }
  for (const title of [
    'I put Back under your thumb', 'I counted the stories', 'Four frames made it through',
    'One dollar, plus a little', 'Before the streets', 'The shortest celebration',
  ]) {
    if (isMobile) await map.click();
    const stop = page.getByRole('button', { name: 'Map: ' + title, exact: true });
    if (isMobile) await stop.tap();
    else await stop.click();
    await expect(page.locator('#count span')).toHaveText(`Story ${order.indexOf(title) + 1} of ${order.length}`);
    expect(await book.getAttribute('aria-label')).toContain(title);
    await page.locator('#count').click();
    await expect(page.locator('.story-link[aria-current=page]')).toHaveAttribute('aria-label', title);
  }
});
