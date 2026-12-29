import { expect, test, type Page } from '@playwright/test';

declare const W: number, H: number, titles: string[];

// Sample the actual canvas in page coordinates. The green board should show
// through at both outer corners, and below any exposed cream paper edges.
async function paper(page: Page, side: number) {
  return page.evaluate((side) => {
    const ctx = document.querySelector('canvas')!.getContext('2d')!;
    const matrix = ctx.getTransform();
    const board = (x: number, y: number) => {
      const p = matrix.transformPoint({ x: side * x, y });
      const [r, g] = ctx.getImageData(Math.floor(p.x), Math.floor(p.y), 1, 1).data;
      return g > r;
    };
    let depth = 0;
    while (depth < 30 && !board(W / 2, H + depth)) depth++;
    // The outermost bottom corner belongs to the lowest visible sheet,
    // not the top illustration. Measure its actual side overhang too.
    let overhang = 0;
    while (overhang < 26 && !board(W + overhang, H / 2)) overhang++;
    return {
      depth,
      top: board(W - 3, 3),
      bottom: board(W + overhang - 3, H + depth - 3),
    };
  }, side);
}

test('paper moves across the spine between the two inside covers', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/camp.html');
  await page.getByRole('button', { name: 'Open field book' }).click();
  const total = await page.evaluate(() => titles.length);
  const progress = page.locator('#count span');
  const next = page.locator('#act');
  const depths: number[][] = [];
  for (let i = 1; i <= total; i++) {
    await expect(progress).toHaveText(`Story ${i} of ${total}`);
    const left = await paper(page, -1);
    if (isMobile) {
      await next.click();
      await expect(page.locator('.corner[aria-label="Turn forward"]')).toBeVisible();
    }
    const right = await paper(page, 1);
    for (const face of [left, right]) {
      expect(face.top).toBe(true);
      expect(face.bottom).toBe(true);
    }
    depths.push([left.depth, right.depth]);
    if (i < total) await next.click();
  }
  expect(depths[0][0]).toBeLessThanOrEqual(1);
  expect(depths.at(-1)![1]).toBeLessThanOrEqual(1);
  for (let i = 1; i < total; i++) {
    expect(depths[i][0]).toBeGreaterThanOrEqual(depths[i - 1][0]);
    expect(depths[i][1]).toBeLessThanOrEqual(depths[i - 1][1]);
    expect(Math.abs(depths[i][0] + depths[i][1] - depths[0][1])).toBeLessThanOrEqual(3);
  }
  expect(depths[1][0]).toBeGreaterThan(depths[0][0]);
  expect(depths.at(-2)![1]).toBeGreaterThan(depths.at(-1)![1]);
});
