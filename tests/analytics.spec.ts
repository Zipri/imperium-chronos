import { expect, test, type Page } from '@playwright/test';
import configuration from '../src/config/analytics.json' with { type: 'json' };

// Test the production origin against the local compiled artifact. All outbound
// traffic is intercepted: tests never send visits or Webvisor recordings.
test.skip(!configuration.counterId || !process.env.PLAYWRIGHT_PREVIEW, 'Requires a configured counter and the compiled local preview');
type TestWindow = Window & { __metricaCalls?: unknown[][] };
const calls = (page: Page) => page.evaluate(() => (window as TestWindow).__metricaCalls || []);

async function openProductionArtifact(page: Page, baseURL: string) {
  const local = new URL(baseURL);
  const hostname = local.pathname === '/' ? 'imperium-chronos.vercel.app' : 'zipri.github.io';
  await page.route('https://**/*', async route => {
    const url = new URL(route.request().url());
    if (url.hostname === hostname) {
      const response = await page.request.get(`${local.origin}${url.pathname}${url.search}`);
      await route.fulfill({ response });
    } else if (url.hostname === 'mc.yandex.ru' && url.pathname === '/metrika/tag.js') {
      await route.fulfill({ contentType: 'application/javascript', body: 'window.__metricaCalls=[]; window.ym=(...args)=>window.__metricaCalls.push(args);' });
    } else await route.abort();
  });
  await page.goto(`https://${hostname}${local.pathname}`);
  await expect(page.getByTestId('timeline')).toBeVisible();
}

test('consent gates Webvisor, interaction goals and revocation', async ({ page, baseURL }) => {
  await openProductionArtifact(page, baseURL!);
  const notice = page.locator('.analytics-notice');
  await expect(notice).toBeVisible();
  expect(await calls(page)).toEqual([]);
  await notice.getByRole('button', { name: 'Разрешить аналитику' }).click();
  await expect(notice).toHaveCount(0);
  await expect.poll(() => calls(page)).toContainEqual([configuration.counterId, 'init', expect.objectContaining({ webvisor: true, clickmap: true })]);
  await page.getByRole('button', { name: 'Показать эпохи', exact: true }).click();
  await page.getByRole('navigation', { name: 'Эпохи истории' }).getByRole('button', { name: /Ересь Хоруса и Очищение/ }).click();
  await expect.poll(() => calls(page)).toContainEqual([configuration.counterId, 'reachGoal', 'era_select', expect.objectContaining({ interaction: 'open' })]);
  await page.getByRole('button', { name: 'О проекте', exact: true }).click();
  await page.getByRole('button', { name: 'Отключить аналитику' }).click();
  await expect.poll(() => calls(page)).toContainEqual([configuration.counterId, 'destruct']);
  await page.getByRole('button', { name: 'Закрыть информацию' }).click();
  const count = (await calls(page)).length;
  await page.getByRole('button', { name: 'Следующее событие' }).click();
  expect((await calls(page)).length).toBe(count);
  await page.reload();
  await expect(page.getByTestId('timeline')).toBeVisible();
  await expect(notice).toHaveCount(0);
  expect(await calls(page)).toEqual([]);
});

test('declining analytics preserves access without loading the external script', async ({ page, baseURL }) => {
  await openProductionArtifact(page, baseURL!);
  await page.getByRole('button', { name: 'Без аналитики', exact: true }).click();
  await page.getByRole('button', { name: 'Следующая эпоха' }).click();
  await expect(page.getByLabel('Эпоха 2 из 7', { exact: true })).toBeVisible();
  expect(await calls(page)).toEqual([]);
  await expect(page.locator('#imperium-chronos-metrica')).toHaveCount(0);
});
