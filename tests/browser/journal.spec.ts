import { test, expect } from '@playwright/test';

test('Home stays in the notebook and retains the comparison across sections', async ({ page }) => {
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
  await header.getByRole('link', { name: 'Notes' }).click();
  await expect(page).toHaveURL(/\?theme=dark$/);
  await expect(header).toHaveAttribute('data-test-persistent', 'yes');
  await expect(cue).toContainText('top fin');
  await page.goBack();
  await expect(page).toHaveURL(/topics\?theme=dark$/);
  await page.goForward();
  await expect(cue).toContainText('top fin');
});

test('One notebook opens with the latest entry and keeps older stories in order', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#cue')).toBeVisible();
  await expect(page.locator('nav').getByText('Journal', { exact: true })).toHaveCount(0);
  const dates = await page.locator('.journalEntries time').evaluateAll(nodes => nodes.map(n => n.getAttribute('datetime')));
  expect(dates).toEqual([...dates].sort().reverse());
  await expect(page.locator('.structuredNotes a').first()).toBeVisible();
});

test('Scrapbook can revisit the October form, original note and fish', async ({ page }) => {
  await page.goto('/?scrapbook=october');
  const form = page.locator('.scrapSlip');
  await expect(form).toContainText('reader_takeaway');
  await form.getByRole('button').click();
  await expect(form).toContainText('Who observed it?');
  await page.getByText('Read the October note', { exact: false }).click();
  await expect(page).toHaveURL(/noticing-is-not-qualification/);
  await page.goBack();
  await expect(form).toContainText('Who observed it?');
  await page.locator('[data-month=december]').click();
  await page.locator('#cue').click();
  await expect(page.locator('#cue')).toContainText('top fin');
});
