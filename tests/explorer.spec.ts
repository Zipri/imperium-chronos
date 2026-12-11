import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('imperium-chronos.analytics-consent.v1', 'declined'));
});

test('overview, event details and precise official source links', async ({ page, isMobile }, testInfo) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('История далёкого будущего');
  await page.getByRole('button', { name: 'Показать эпохи', exact: true }).click();
  await page.getByRole('navigation', { name: 'Эпохи истории' }).getByRole('button', { name: /Ересь Хоруса и Очищение/ }).click();
  await page.getByTestId('timeline').getByRole('button', { name: /^Сожжение Просперо|^Разорение Просперо/ }).click();
  const panel = isMobile ? page.getByRole('dialog') : page.getByRole('complementary');
  await expect(panel.getByRole('heading', { name: 'Сожжение Просперо' })).toBeInViewport();
  await expect(panel.getByText('004.M31', { exact: true })).toBeVisible();
  await panel.locator('.sources summary').click();
  await expect(panel.locator('.sources').getByRole('link').first()).toHaveAttribute('href', /#page=7$/);
  await page.screenshot({ path: testInfo.outputPath('event-card.png') });
  if (isMobile) {
    await expect(panel).toBeInViewport();
    await page.getByRole('button', { name: 'Скрыть карточку события' }).click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
  }
});

test('orientation rows are clickable and the selection persists', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await page.locator('.settings-panel label').filter({ hasText: 'Вертикальная' }).click({ position: { x: 45, y: 18 } });
  await expect(page.getByTestId('timeline')).toHaveAttribute('data-orientation', 'vertical');
  await page.locator('.settings-panel label').filter({ hasText: 'Горизонтальная' }).click({ position: { x: 45, y: 18 } });
  await expect(page.getByTestId('timeline')).toHaveAttribute('data-orientation', 'horizontal');
  await page.locator('.settings-panel label').filter({ hasText: 'Вертикальная' }).click({ position: { x: 45, y: 18 } });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Настройки', exact: true })).toBeFocused();
  await expect(page.getByTestId('timeline')).toHaveAttribute('data-orientation', 'vertical');
  await page.reload();
  await expect(page.getByTestId('timeline')).toHaveAttribute('data-orientation', 'vertical');
});

test('breadcrumbs reflect the current timeline level and return to eras', async ({ page }) => {
  await page.goto('./');
  const crumbs = page.getByRole('navigation', { name: 'Уровни хронологии' });
  await expect(crumbs).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'По эпохам', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const timeline = page.getByTestId('timeline');
  await timeline.getByRole('button', { name: /^Древняя галактическая история/ }).click();
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText('Древняя галактическая история');
  await expect(timeline.getByRole('button', { name: /^Война в Небесах/ })).toBeVisible();
  await crumbs.getByRole('button', { name: 'Все эпохи', exact: true }).click();
  await expect(crumbs).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'По эпохам', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(timeline.getByRole('button', { name: /^Древняя галактическая история/ })).toBeVisible();
});

test('no page overflow; help stays visible; reduced motion is respected', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await expect(page.getByTestId('timeline')).toBeVisible();
  expect(await page.evaluate(() => window.innerWidth)).toBe(page.viewportSize()!.width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  await expect(page.getByRole('button', { name: 'О проекте', exact: true })).toBeVisible();
  const badge = await page.getByRole('button', { name: 'О проекте', exact: true }).boundingBox();
  expect(badge!.y + badge!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  expect(await page.locator('.explorer').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
});

test('a failed data request has a working reload action', async ({ page }) => {
  const dataRequest = /(?:\/src\/lib\/data\/dataset\.ts|\/assets\/dataset-[^/]+\.js)(?:\?.*)?$/;
  await page.route(dataRequest, route => route.abort());
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Не удалось открыть хронологию' })).toBeVisible();
  await page.unroute(dataRequest);
  await page.getByRole('button', { name: 'Повторить загрузку' }).click();
  await expect(page.getByTestId('timeline')).toBeVisible();
});

test('blocked storage does not prevent reading the timeline', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get: () => { throw new Error('Storage unavailable'); } }); });
  await page.goto('./');
  await expect(page.getByTestId('timeline')).toBeVisible();
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await page.getByRole('radio', { name: 'Вертикальная', exact: true }).check();
  await expect(page.getByTestId('timeline')).toHaveAttribute('data-orientation', 'vertical');
});

test('horizontal cards fit their scroll area on narrow and desktop screens', async ({ page }, testInfo) => {
  await page.goto('./');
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

test('project information opens as an overlay without a footer', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('./');
  await expect(page.getByTestId('timeline')).toBeVisible();
  await expect(page.locator('footer')).toHaveCount(0);
  await expect(page.getByText(/Перемещайтесь прокруткой/)).toHaveCount(0);
  const help = page.getByRole('button', { name: 'О проекте', exact: true });
  await expect(help).toBeInViewport();
  await help.click();
  const info = page.getByRole('dialog', { name: 'О проекте', exact: true });
  await expect(info).toBeVisible();
  await expect(info.locator('.ai-badge')).toBeInViewport();
  await expect(info.getByRole('link', { name: 'Репозиторий на GitHub' })).toHaveAttribute('href', 'https://github.com/Zipri/imperium-chronos');
  await expect(info.getByText('Неофициальный фанатский проект по вселенной Warhammer 40,000', { exact: true })).toBeVisible();
  await expect(info).not.toContainText('Games Workshop');
  await page.keyboard.press('Escape');
  await expect(info).not.toBeVisible();
  await expect(help).toBeFocused();
  await help.click();
  await page.getByRole('button', { name: 'Закрыть информацию' }).click();
  await expect(info).not.toBeVisible();
  const settings = page.getByRole('button', { name: 'Настройки', exact: true });
  await settings.click();
  await page.locator('#settings-panel').getByRole('button', { name: 'О проекте', exact: true }).click();
  await expect(info).toBeVisible();
  await expect(page.locator('#settings-panel')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(settings).toBeFocused();
  expect(await page.evaluate(() => innerWidth)).toBe(360);
});

test('panels start closed and are restored from their own side', async ({ page, isMobile }) => {
  await page.goto('./');
  const nav = page.getByRole('navigation', { name: 'Эпохи истории' });
  const panel = isMobile ? page.getByRole('dialog', { name: 'Карточка события' }) : page.getByRole('complementary');
  const timeline = page.getByTestId('timeline');
  const openNav = page.getByRole('button', { name: 'Показать эпохи', exact: true });
  const openEvent = page.getByRole('button', { name: 'Показать карточку события', exact: true });
  const closeNav = nav.getByRole('button', { name: /Навигация по эпохам/ });
  const closeEvent = panel.getByRole('button', { name: 'Скрыть карточку события', exact: true });

  await expect(nav).not.toBeVisible();
  await expect(panel).not.toBeVisible();
  await expect(timeline.getByRole('button', { pressed: true })).toHaveCount(0);
  await expect(openNav).toBeVisible();
  await expect(openEvent).toBeVisible();
  expect((await openNav.boundingBox())!.x).toBeLessThan((await openEvent.boundingBox())!.x);

  await openEvent.click();
  await expect(openEvent).toHaveCount(0);
  await expect(panel.getByText('Выберите событие на хронологии.')).toBeVisible();
  await closeEvent.click();
  await expect(openEvent).toBeFocused();
  await expect(panel).not.toBeVisible();

  await openNav.click();
  await expect(openNav).toHaveCount(0);
  await expect(closeNav).toBeFocused();
  await closeNav.click();
  await expect(nav).not.toBeVisible();
  await expect(openNav).toBeFocused();

  await openNav.click();
  await nav.getByRole('button', { name: /Ересь Хоруса и Очищение/ }).click();
  await timeline.getByRole('button', { name: /^Сожжение Просперо/ }).click();
  await expect(closeEvent.locator('.panel-counter')).toHaveText(/\d+ \/ \d+/);
  const before = await timeline.boundingBox();
  await closeEvent.click();
  await expect(panel).not.toBeVisible();
  if (!isMobile) expect((await timeline.boundingBox())!.width).toBeGreaterThan(before!.width);
  await closeNav.click();
  await openEvent.click();
  await expect(panel.getByRole('heading', { name: 'Сожжение Просперо' })).toBeVisible();
  if (isMobile) await page.keyboard.press('Escape');
  else await closeEvent.click();
  await expect(openEvent).toBeFocused();
  await expect(panel).not.toBeVisible();
  expect(await page.evaluate(() => innerWidth)).toBe(page.viewportSize()!.width);
});

test('overview navigation counts eras and event navigation stays inside an era', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByLabel('Эпоха 1 из 7', { exact: true })).toHaveText('01 / 7');
  await expect(page.getByRole('button', { name: 'Предыдущая эпоха' })).toBeDisabled();
  await page.getByRole('button', { name: 'Следующая эпоха' }).click();
  await expect(page.getByLabel('Эпоха 2 из 7', { exact: true })).toHaveText('02 / 7');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('История далёкого будущего');
  await page.getByTestId('timeline').getByRole('button', { name: /^Человечество до Великого крестового похода/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Человечество до Великого крестового похода');
  await expect(page.getByLabel('Событие 1 из 7', { exact: true })).toHaveText('01 / 7');
  await page.getByRole('button', { name: 'Следующее событие' }).click();
  await expect(page.getByLabel('Событие 2 из 7', { exact: true })).toHaveText('02 / 7');
  await page.getByRole('navigation', { name: 'Уровни хронологии' }).getByRole('button', { name: 'Все эпохи', exact: true }).click();
  await expect(page.getByLabel('Эпоха 2 из 7', { exact: true })).toHaveText('02 / 7');
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Следующая эпоха' }).click();
  await expect(page.getByLabel('Эпоха 7 из 7', { exact: true })).toHaveText('07 / 7');
  await expect(page.getByRole('button', { name: 'Следующая эпоха' })).toBeDisabled();
});

test('expanded era reaches its last added event and retains its source and uncertain date', async ({ page, isMobile }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Показать эпохи', exact: true }).click();
  await page.getByRole('navigation', { name: 'Эпохи истории' })
    .getByRole('button', { name: /Ересь Хоруса и Очищение/ }).click();
  await expect(page.getByLabel('Событие 1 из 17', { exact: true })).toBeVisible();
  const timeline = page.getByTestId('timeline');
  await timeline.focus();
  await page.keyboard.press('End');
  const caliban = timeline.getByRole('button', { name: /^Разрушение Калибана/ });
  await expect(caliban).toBeFocused();
  await page.keyboard.press('Enter');
  const panel = isMobile ? page.getByRole('dialog', { name: 'Карточка события' }) : page.getByRole('complementary');
  await expect(panel.getByRole('heading', { name: 'Разрушение Калибана' })).toBeVisible();
  await expect(panel.getByText('После Ереси Хоруса', { exact: true })).toBeVisible();
  await panel.locator('.sources summary').click();
  await expect(panel.getByRole('link').first()).toHaveAttribute('href',
    'https://www.warhammer-community.com/en-gb/articles/MSy9Sbix/how-the-dark-angels-lost-a-homeworld-and-gained-the-rock/');
  if (isMobile) await page.getByRole('button', { name: 'Скрыть карточку события' }).click();
  await expect(page.getByLabel('Событие 17 из 17', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Следующее событие' })).toBeDisabled();
});

test('today belongs to the existing era and date format survives navigation', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 4, 12));
  await page.goto('./');
  const timeline = page.getByTestId('timeline');
  const marked = timeline.locator('.contains-today');
  await expect(marked.locator('.today-mark')).toHaveText('Сегодня на Земле · 026.M3');
  await page.getByRole('button', { name: 'Земная запись' }).click();
  await expect(marked.locator('.today-mark')).toHaveText('Сегодня на Земле · 2026');
  await marked.locator('.today-mark').click();
  await expect(marked.locator('.tile-title')).toHaveText('Эра Терры');
  await expect(marked.locator('.axis-caption')).toContainText(/1–15\s000\*/);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Земная запись' })).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.date-controls .text-hint').click();
  await expect(page.locator('.date-controls [role=tooltip]')).toContainText('3000 = 000.M3');
});

test('continuous timeline crosses era boundaries and returns to the selected event', async ({ page }) => {
  await page.goto('./');
  const all = page.getByRole('button', { name: 'Все события', exact: true });
  const grouped = page.getByRole('button', { name: 'По эпохам', exact: true });
  const timeline = page.getByTestId('timeline');
  await all.click();
  await expect(page.getByLabel('Событие 1 из 93', { exact: true })).toBeVisible();
  await expect(timeline.locator('[data-node-id="war-in-heaven"] .era-boundary')).toHaveText('Древняя галактическая история');
  await grouped.click();
  await expect(page.getByLabel('Эпоха 1 из 7', { exact: true })).toBeVisible();
  await all.click();
  const next = page.getByRole('button', { name: 'Следующее событие', exact: true });
  for (let i = 0; i < 6; i++) await next.click();
  const terra = timeline.locator('[data-node-id="age-of-terra"]');
  await expect(terra).toHaveAttribute('aria-pressed', 'true');
  await expect(terra.locator('.era-boundary')).toHaveCount(0);
  await expect(page.getByLabel('Событие 7 из 93', { exact: true })).toBeVisible();
  await grouped.click();
  await expect(page.getByLabel('Событие 2 из 7', { exact: true })).toBeVisible();
  await expect(terra).toHaveAttribute('aria-pressed', 'true');
  await expect(timeline.locator('.era-boundary')).toHaveCount(0);
  await all.click();
  await expect(terra).toBeInViewport();
  await expect(page.getByLabel('Событие 7 из 93', { exact: true })).toBeVisible();
});

test('boundary controls follow the current scope and keep details closed', async ({ page }) => {
  await page.goto('./');
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await button('К последней эпохе').click();
  await expect(page.getByLabel('Эпоха 7 из 7', { exact: true })).toBeVisible();
  await expect(button('К последней эпохе')).toBeDisabled();
  await button('К первой эпохе').click();
  await page.getByTestId('timeline').getByRole('button', { name: /^Древняя галактическая история/ }).click();
  await button('К последнему событию эпохи').click();
  await expect(page.getByLabel('Событие 5 из 5', { exact: true })).toBeVisible();
  await button('К первому событию эпохи').click();
  await expect(page.getByLabel('Событие 1 из 5', { exact: true })).toBeVisible();
  await button('Все события').click();
  await button('К последнему событию истории').click();
  await expect(page.getByLabel('Событие 93 из 93', { exact: true })).toBeVisible();
  await button('К первому событию истории').click();
  await expect(page.getByLabel('Событие 1 из 93', { exact: true })).toBeVisible();
  await expect(button('Показать карточку события')).toBeVisible();
});

test('global live search supports both languages and opens results in the current mode', async ({ page, isMobile }) => {
  await page.goto('./');
  const input = page.getByRole('combobox', { name: 'Поиск событий' });
  const startSearch = async () => {
    await expect(page.locator('.timeline-search')).toBeVisible();
    if (!await input.isVisible()) await page.getByRole('button', { name: 'Найти событие', exact: true }).click();
  };
  await startSearch();
  await input.fill('zzz');
  await expect(page.getByText('Событий по этому запросу не найдено')).toBeVisible();
  await page.getByRole('button', { name: 'Очистить поиск' }).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('');
  await input.fill('prospero');
  const result = page.getByRole('option', { name: /Сожжение Просперо/ });
  await expect(result).toContainText('004.M31');
  await expect(result).toContainText('Ересь Хоруса и Очищение');
  await expect(page.getByLabel('Эпоха 1 из 7', { exact: true })).toBeVisible();
  await input.press('Enter');
  const panel = isMobile ? page.getByRole('dialog') : page.getByRole('complementary');
  await expect(panel.getByRole('heading', { name: 'Сожжение Просперо' })).toBeVisible();
  await page.getByRole('button', { name: 'Скрыть карточку события' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ересь Хоруса и Очищение');
  await page.getByRole('button', { name: 'Все события', exact: true }).click();
  await page.getByRole('button', { name: 'Земная запись' }).click();
  await startSearch();
  await input.fill('ПРОСПЕРО');
  await expect(result).toContainText(/30\s004/);
  await result.click();
  await expect(panel.getByRole('heading', { name: 'Сожжение Просперо' })).toBeVisible();
  await page.getByRole('button', { name: 'Скрыть карточку события' }).click();
  await expect(page.getByRole('button', { name: 'Все события', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('timeline').locator('[data-node-id="burning-prospero"]')).toBeInViewport();
});

test('panels resize, navigate by keyboard, collapse together and respect source preferences', async ({ page, isMobile }) => {
  await page.goto('./');
  const timeline = page.getByTestId('timeline');
  await timeline.focus();
  const orientation = await timeline.getAttribute('data-orientation');
  await page.keyboard.press(orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight');
  await expect(page.getByLabel('Эпоха 2 из 7', { exact: true })).toBeVisible();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Показать эпохи', exact: true }).click();
  await page.getByRole('button', { name: 'Показать карточку события' }).click();
  const panel = isMobile ? page.getByRole('dialog') : page.getByRole('complementary');
  await expect(panel.locator('.sources')).not.toHaveAttribute('open', '');
  await panel.getByRole('button', { name: 'Следующее в карточке' }).click();
  await expect(panel.getByRole('heading', { name: 'Эра Терры' })).toBeVisible();
  if (!isMobile) {
    const initial = await panel.boundingBox();
    await panel.getByRole('button', { name: 'Изменить ширину карточки события' }).press('ArrowLeft');
    expect((await panel.boundingBox())!.width).toBeGreaterThan(initial!.width);
  }
  await page.keyboard.press('Escape');
  await expect(panel).not.toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Эпохи истории' })).not.toBeVisible();
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await page.getByLabel('Разворачивать источники').check();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Показать карточку события' }).click();
  await expect(panel.locator('.sources')).toHaveAttribute('open', '');
});

test('desktop era heading uses the available width and breadcrumbs overlay the timeline', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'Desktop panel layout');
  await page.setViewportSize({ width: 1536, height: 900 });
  await page.goto('./');
  await page.getByTestId('timeline').getByRole('button', { name: /^Человечество до Великого/ }).click();
  const heading = page.locator('#timeline-title');
  expect(await heading.evaluate(el => el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))).toBeLessThan(1.2);
  const crumbs = await page.getByRole('navigation', { name: 'Уровни хронологии' }).boundingBox();
  const viewport = await page.getByTestId('timeline').boundingBox();
  expect(crumbs!.y).toBeGreaterThanOrEqual(viewport!.y);
  expect(crumbs!.y - viewport!.y).toBeLessThan(24);
  await page.getByRole('button', { name: 'Показать эпохи', exact: true }).click();
  await page.getByRole('button', { name: 'Показать карточку события' }).click();
  const nav = page.locator('#era-navigation'), panel = page.locator('#event-panel');
  const baseWidth = (await nav.boundingBox())!.width;
  for (const [selector, delta] of [['.resize-nav', 900], ['.resize-panel', -900]] as const) {
    const handle = (await page.locator(selector).boundingBox())!;
    const start = handle.x + handle.width / 2;
    const y = handle.y + 35;
    await page.mouse.move(start, y);
    await page.mouse.down();
    await page.mouse.move(start + delta, y, { steps: 4 });
    await page.mouse.up();
  }
  expect((await nav.boundingBox())!.width).toBeCloseTo(baseWidth * 1.5, 0);
  expect((await panel.boundingBox())!.width).toBeCloseTo(1536 * .4, 0);
  expect((await page.getByTestId('timeline').boundingBox())!.width).toBeGreaterThan(300);
});
