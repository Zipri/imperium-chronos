import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('imperium-chronos.analytics-consent.v1', 'declined'));
});

test('event illustration reserves space, retries in place and follows the selected event', async ({ page, isMobile }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  let attempts = 0;
  await page.route('**/art/events/**', async route => {
    attempts++;
    if (attempts === 1) {
      await gate;
      await route.abort();
    } else {
      await route.fulfill({ path: 'public/art/ancient-cover.webp', contentType: 'image/webp' });
    }
  });
  await page.goto('./');
  await page.getByTestId('timeline').getByRole('button', { name: /^Древняя галактическая история/ }).click();
  await page.getByTestId('timeline').getByRole('button', { name: /^Война в Небесах/ }).click();
  const panel = page.locator(isMobile ? '#event-dialog' : '#event-panel');
  const figure = panel.locator('.event-art-frame');
  const description = panel.locator('.event-description');
  await expect(figure).toBeVisible();
  await expect(page.locator('.event-art img')).toHaveCount(1);
  const textPosition = () => description.evaluate(el => {
    const scroll = el.closest('.panel-scroll')!;
    return el.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop;
  });
  const initialOffset = await textPosition();
  release();
  await panel.getByRole('button', { name: 'Повторить' }).click();
  await expect(figure).toHaveAttribute('data-ready', 'true');
  expect(attempts).toBe(2);
  expect(await textPosition()).toBeCloseTo(initialOffset, 0);
  await expect(panel.locator('.event-art a')).toHaveAttribute('href', /^https:/);
  if (!isMobile) {
    const width = await figure.evaluate(el => el.clientWidth);
    await panel.getByRole('button', { name: 'Изменить ширину карточки события' }).press('ArrowLeft');
    expect(await figure.evaluate(el => el.clientWidth)).toBeGreaterThan(width);
    expect(attempts).toBe(2);
  }
  await panel.getByRole('button', { name: 'Следующее в карточке' }).click();
  await expect(panel.locator('.event-art figcaption')).toContainText('механические тела');
  await page.keyboard.press('Escape');
  await expect(page.locator('.event-art')).toHaveCount(0);
});
