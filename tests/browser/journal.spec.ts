import { test, expect } from '@playwright/test';

test('Journal stays in the notebook and retains the comparison across sections', async ({ page }) => {
  await page.goto('/journal.html');
  const cue = page.locator('#cue');
  await expect(cue).toBeVisible();
  const header = page.locator('.fieldNotesHeader');
  await header.evaluate(el => el.setAttribute('data-test-persistent', 'yes'));
  await cue.click();
  await expect(cue).toContainText('top fin');
  await header.getByRole('link', { name: 'Ideas' }).click();
  await expect(page).toHaveURL(/topics\?theme=light$/);
  await header.getByRole('button', { name: 'Switch to dark mode' }).click();
  await header.getByRole('link', { name: 'Journal' }).click();
  await expect(page).toHaveURL(/journal\.html\?theme=dark$/);
  await expect(header).toHaveAttribute('data-test-persistent', 'yes');
  await expect(cue).toContainText('top fin');
  await page.goBack();
  await expect(page).toHaveURL(/topics\?theme=dark$/);
  await page.goForward();
  await expect(cue).toContainText('top fin');
});

test('Keyhole switches viewpoints without losing the fish', async ({ page }) => {
  await page.goto('/journal.html');
  const door = page.getByRole('button', { name: 'View the link as a visitor' });
  await expect(door).toContainText('Deployment successful.');
  await door.click();
  await expect(door).toContainText('Sign in to continue.');
  await expect(door).toHaveAttribute('aria-pressed', 'true');
  await door.press('Enter');
  await expect(door).toContainText('Deployment successful.');
  await expect(page.locator('#cue')).toBeVisible();
});
