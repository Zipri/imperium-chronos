import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../config/analytics.json', () => ({ default: { counterId: 123456 } }));
let script: { onload: () => void; onerror: () => void; remove: ReturnType<typeof vi.fn> };
let append: ReturnType<typeof vi.fn>;
let storage: Map<string, string>;
const sdk = vi.fn();
const importAnalytics = () => import('./metrica');

beforeEach(() => {
  vi.resetModules(); vi.clearAllMocks(); vi.stubEnv('PROD', true);
  storage = new Map();
  script = { onload: () => {}, onerror: () => {}, remove: vi.fn() };
  append = vi.fn();
  vi.stubGlobal('window', {
    location: { hostname: 'imperium-chronos.vercel.app', pathname: '/' },
    localStorage: { getItem: (key: string) => storage.get(key), setItem: (key: string, value: string) => storage.set(key, value) },
  });
  vi.stubGlobal('document', { createElement: () => script, head: { appendChild: append } });
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

async function loadSdk() { window.ym = sdk; script.onload(); await Promise.resolve(); }

describe('Metrica consent and delivery', () => {
  it('does not load or queue events before consent or after a decline', async () => {
    const analytics = await importAnalytics();
    await analytics.startAnalytics();
    analytics.trackGoal('era_select', { era_id: 'all', interaction: 'open' });
    analytics.setAnalyticsConsent('declined');
    await analytics.startAnalytics();
    expect(append).not.toHaveBeenCalled(); expect(window.ym).toBeUndefined();
  });
  it('initializes once with Webvisor and sends explicit interactions', async () => {
    const analytics = await importAnalytics();
    analytics.setAnalyticsConsent('accepted');
    void analytics.startAnalytics();
    expect(append).toHaveBeenCalledTimes(1);
    await loadSdk();
    expect(sdk).toHaveBeenCalledTimes(1);
    expect(sdk).toHaveBeenCalledWith(123456, 'init', expect.objectContaining({ webvisor: true, clickmap: true, params: { platform: 'vercel' } }));
    analytics.trackGoal('event_select', { event_id: 'siege-of-terra', interaction: 'timeline' });
    expect(sdk).toHaveBeenLastCalledWith(123456, 'reachGoal', 'event_select', { event_id: 'siege-of-terra', interaction: 'timeline', platform: 'vercel' });
  });
  it('cancels initialization when consent is revoked during script download', async () => {
    const analytics = await importAnalytics();
    analytics.setAnalyticsConsent('accepted'); analytics.setAnalyticsConsent('declined');
    await loadSdk();
    expect(sdk).not.toHaveBeenCalled();
  });
  it('stops recording immediately on revocation and does not send further goals', async () => {
    const analytics = await importAnalytics();
    analytics.setAnalyticsConsent('accepted'); await loadSdk();
    analytics.setAnalyticsConsent('declined');
    analytics.trackGoal('source_open', { event_id: 'a', source_id: 'b' });
    expect(sdk).toHaveBeenLastCalledWith(123456, 'destruct');
    expect(sdk).toHaveBeenCalledTimes(2);
    expect(storage.get(analytics.CONSENT_KEY)).toBe('declined');
  });
  it('restores a saved choice and survives unavailable browser storage', async () => {
    const analytics = await importAnalytics();
    storage.set(analytics.CONSENT_KEY, 'accepted');
    void analytics.startAnalytics(); await loadSdk();
    expect(sdk).toHaveBeenCalledTimes(1);
    window.localStorage.setItem = () => { throw new Error('blocked'); };
    expect(() => analytics.setAnalyticsConsent('declined')).not.toThrow();
    expect(analytics.getAnalyticsConsent()).toBe('declined');
  });
  it('keeps the chronology usable when the SDK fails and allows retry', async () => {
    const analytics = await importAnalytics();
    analytics.setAnalyticsConsent('accepted'); script.onerror();
    await Promise.resolve();
    expect(sdk).not.toHaveBeenCalled();
    analytics.setAnalyticsConsent('accepted'); await loadSdk();
    sdk.mockImplementationOnce(() => { throw new Error('blocked'); });
    expect(() => analytics.trackGoal('orientation_change', { orientation: 'vertical' })).not.toThrow();
  });
  it.each(['localhost', 'imperium-chronos-preview.vercel.app', 'zipri.github.io.evil.test'])('never loads on %s', async hostname => {
    window.location.hostname = hostname;
    const analytics = await importAnalytics();
    analytics.setAnalyticsConsent('accepted');
    expect(append).not.toHaveBeenCalled();
  });
  it('limits Pages analytics to this project and distinguishes the two hosts', async () => {
    const { analyticsPlatform, validCounterId } = await importAnalytics();
    expect(analyticsPlatform({ hostname: 'zipri.github.io', pathname: '/another-project/' })).toBeNull();
    expect(analyticsPlatform({ hostname: 'zipri.github.io', pathname: '/imperium-chronos/' })).toBe('github-pages');
    expect(validCounterId(null)).toBeNull(); expect(validCounterId(-1)).toBeNull(); expect(validCounterId(1.5)).toBeNull();
    expect(validCounterId(123456)).toBe(123456);
  });
  it('does not load in development, even with a production hostname', async () => {
    vi.stubEnv('PROD', false);
    const analytics = await importAnalytics(); analytics.setAnalyticsConsent('accepted');
    expect(append).not.toHaveBeenCalled();
  });
});
