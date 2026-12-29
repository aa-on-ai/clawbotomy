import { expect, test } from '@playwright/test';

// The book appends new titles in publication order to keep old story IDs stable.
declare const titles: string[];

test('the cover, forward turns and Contents start with the newest story', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/camp.html');
  await page.getByRole('button', { name: 'Open field book' }).click();
  const published = await page.evaluate(() => titles.slice());
  const [newest, previous] = published.reverse();
  const book = page.locator('#stage canvas').first();
  const progress = page.locator('#count span');
  await expect(book).toHaveAttribute('data-state', /^(?!closed$).+/);
  expect(await book.getAttribute('aria-label')).toContain(newest);
  await expect(progress).toHaveText(`Story 1 of ${published.length}`);

  // A phone shows one face at a time, so cross the spine first.
  if (isMobile) {
    await page.locator('#act').click();
    await expect(page.locator('#targets .corner[aria-label="Turn forward"]')).toBeVisible();
  }
  await page.locator('#act').click();
  await expect(progress).toHaveText(`Story 2 of ${published.length}`);
  expect(await book.getAttribute('aria-label')).toContain(previous);

  await page.locator('#count').click();
  const rows = page.locator('.story-link');
  await expect(rows.first()).toHaveAttribute('aria-label', newest);
  await expect(rows.nth(1)).toHaveAttribute('aria-label', previous);
  await expect(rows.nth(1)).toHaveAttribute('aria-current', 'page');
  await rows.first().click();
  await expect(progress).toHaveText(`Story 1 of ${published.length}`);
  expect(await book.getAttribute('aria-label')).toContain(newest);
});
