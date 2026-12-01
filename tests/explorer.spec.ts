import { expect, test } from '@playwright/test';

test('overview, event details and precise official source links', async ({ page, isMobile }, testInfo) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('История далёкого будущего');
  await page.getByRole('navigation', { name: 'Эпохи истории' }).getByRole('button', { name: /Ересь Хоруса и Очищение/ }).click();
  await page.getByTestId('timeline').getByRole('button', { name: /^Сожжение Просперо|^Разорение Просперо/ }).click();
  const panel = isMobile ? page.getByRole('dialog') : page.getByRole('complementary');
  await expect(panel.getByText('004.M31', { exact: true })).toBeVisible();
  await expect(panel.getByRole('link').first()).toHaveAttribute('href', /#page=7$/);
  await page.screenshot({ path: testInfo.outputPath('event-card.png') });
  if (isMobile) {
    await expect(panel).toBeInViewport();
    await expect(panel.locator('.ai-badge')).toBeInViewport();
    await expect(panel.getByRole('heading', { name: 'Сожжение Просперо' })).toBeInViewport();
    await page.getByRole('button', { name: 'Закрыть событие' }).click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
  }
});

test('orientation persists after reload; keyboard settings work', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await page.getByRole('radio', { name: 'Вертикальная', exact: true }).check();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Настройки', exact: true })).toBeFocused();
  await expect(page.getByTestId('timeline')).toHaveAttribute('data-orientation', 'vertical');
  await page.reload();
  await expect(page.getByTestId('timeline')).toHaveAttribute('data-orientation', 'vertical');
});

test('zoom groups events without making up unknown dates', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Эпохи истории' }).getByRole('button', { name: /Ересь Хоруса и Очищение/ }).click();
  await page.getByRole('button', { name: 'Увеличить масштаб' }).click();
  await expect(page.getByText('Календарная шкала', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Увеличить масштаб' }).click();
  const timeline = page.getByTestId('timeline');
  await timeline.focus(); await page.keyboard.press('End');
  await expect(timeline.getByRole('button', { name: /Без точного года/ })).toBeFocused();
  await page.getByRole('navigation', { name: 'Эпохи истории' }).getByRole('button', { name: /Древняя галактическая история/ }).click();
  await expect(page.getByRole('button', { name: 'Увеличить масштаб' })).toBeDisabled();
});

test('no page overflow; badge remains visible; reduced motion is respected', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByTestId('timeline')).toBeVisible();
  expect(await page.evaluate(() => window.innerWidth)).toBe(page.viewportSize()!.width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  await expect(page.locator('.app-footer .ai-badge')).toBeVisible();
  const badge = await page.locator('.app-footer .ai-badge').boundingBox();
  expect(badge!.y + badge!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  expect(await page.locator('.explorer').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
});

test('a failed data request has a working reload action', async ({ page }) => {
  const dataRequest = /(?:\/src\/lib\/data\/dataset\.ts|\/assets\/dataset-[^/]+\.js)(?:\?.*)?$/;
  await page.route(dataRequest, route => route.abort());
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Не удалось открыть хронологию' })).toBeVisible();
  await page.unroute(dataRequest);
  await page.getByRole('button', { name: 'Повторить загрузку' }).click();
  await expect(page.getByTestId('timeline')).toBeVisible();
});

test('blocked storage does not prevent reading the timeline', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get: () => { throw new Error('Storage unavailable'); } }); });
  await page.goto('/');
  await expect(page.getByTestId('timeline')).toBeVisible();
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await page.getByRole('radio', { name: 'Вертикальная', exact: true }).check();
  await expect(page.getByTestId('timeline')).toHaveAttribute('data-orientation', 'vertical');
});

test('horizontal cards fit their scroll area on narrow and desktop screens', async ({ page }, testInfo) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await page.getByRole('radio', { name: 'Горизонтальная', exact: true }).check();
  await page.keyboard.press('Escape');
  const timeline = page.getByTestId('timeline');
  const viewport = await timeline.boundingBox();
  for (const card of await timeline.locator('.event-tile').all()) {
    const box = await card.boundingBox();
    expect(box!.y).toBeGreaterThanOrEqual(viewport!.y);
    expect(box!.y + box!.height).toBeLessThanOrEqual(viewport!.y + viewport!.height);
  }
  await page.screenshot({ path: testInfo.outputPath('horizontal-overview.png'), fullPage: true });
});

test('footer reserves its own space on short screens', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/');
  await expect(page.getByTestId('timeline')).toBeVisible();
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await page.getByRole('radio', { name: 'Горизонтальная', exact: true }).check();
  await page.keyboard.press('Escape');
  const footer = await page.locator('.app-footer').boundingBox();
  const content = await page.locator('.explorer').boundingBox();
  expect(content!.y + content!.height).toBeLessThanOrEqual(footer!.y);
  await page.getByRole('button', { name: /Война в Небесах.*Читать/ }).scrollIntoViewIfNeeded();
  const action = await page.locator('.mobile-current-event').boundingBox();
  expect(action!.y + action!.height).toBeLessThanOrEqual(footer!.y);
  expect(await page.evaluate(() => innerWidth)).toBe(360);
});
