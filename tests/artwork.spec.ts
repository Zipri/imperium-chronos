import { expect, test } from '@playwright/test';

test('artwork follows the timeline view and labels only loaded images', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('imperium-chronos.analytics-consent.v1', 'declined'));
  let release!: () => void;
  const delayed = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/art/overview-*.webp', async route => {
    await delayed;
    await route.continue();
  });
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  const banner = page.locator('.banner-art');
  const heading = page.locator('.section-heading');
  await expect(page.getByRole('heading', { name: 'История далёкого будущего' })).toBeVisible();
  await expect(banner.getByText('ИИ-арт')).toHaveCount(0);
  const initialHeight = await heading.evaluate(el => el.clientHeight);
  release();
  await expect(banner.getByText('ИИ-арт')).toBeVisible();
  expect(await heading.evaluate(el => el.clientHeight)).toBe(initialHeight);
  const firstEra = page.getByTestId('timeline').getByRole('button', { name: /^Древняя галактическая история/ });
  await expect(firstEra.getByText('ИИ-арт')).toBeVisible();
  await page.route('**/art/ancient-*.webp', route => route.abort());
  await firstEra.click();
  await expect(banner.locator('img')).toHaveAttribute('src', /ancient-720.webp$/);
  await expect(banner.getByText('ИИ-арт')).toHaveCount(0);
  await expect(page.locator('.cover-art')).toHaveCount(0);
  await page.getByRole('button', { name: 'Все события', exact: true }).click();
  await expect(banner.locator('img')).toHaveAttribute('src', /all-events-720.webp$/);
  await expect(banner.getByText('ИИ-арт')).toBeVisible();
});
