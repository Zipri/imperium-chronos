import { expect, test } from '@playwright/test';

test('production assets load correctly under the configured base path', async ({ page }) => {
  const failures: string[] = [];
  page.on('response', response => { if (response.status() >= 400) failures.push(response.url()); });
  await page.addInitScript(() => localStorage.setItem('imperium-chronos.analytics-consent.v1', 'declined'));
  await page.goto('./');
  await expect(page.getByTestId('timeline')).toBeVisible();
  const basePath = new URL(page.url()).pathname;
  await expect(page.locator('.brand img')).toHaveAttribute('src', `${basePath}favicon.svg`);
  expect(await page.locator('.brand img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', `${basePath}favicon.svg`);
  expect(failures).toEqual([]);
});
