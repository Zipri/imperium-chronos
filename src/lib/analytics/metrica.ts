import configuration from '../../config/analytics.json';

export type Consent = 'accepted' | 'declined' | null;
export const CONSENT_KEY = 'imperium-chronos.analytics-consent.v1';
const SCRIPT_ID = 'imperium-chronos-metrica';
type GoalParameters = {
  era_select: { era_id: string; interaction: 'open' | 'browse' };
  event_select: { event_id: string; interaction: 'timeline' | 'step' | 'group' | 'read' | 'search' };
  source_open: { event_id: string; source_id: string };
  zoom_change: { level: number; era_id: string };
  orientation_change: { orientation: 'horizontal' | 'vertical' };
  panel_toggle: { panel: 'eras' | 'event'; expanded: boolean };
};
type Metrica = ((id: number, method: string, ...args: unknown[]) => void) & { a?: unknown[][]; l?: number };
declare global { interface Window { ym?: Metrica } }

export function analyticsPlatform(location: Pick<Location, 'hostname' | 'pathname'>) {
  if (location.hostname === 'imperium-chronos.vercel.app') return 'vercel';
  if (location.hostname === 'zipri.github.io' && (location.pathname === '/imperium-chronos' || location.pathname.startsWith('/imperium-chronos/'))) return 'github-pages';
  return null;
}

export function validCounterId(value: unknown): number | null {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : null;
}

const counterId = validCounterId(configuration.counterId);
let consent: Consent | undefined;
let initialized = false;
let loading: Promise<void> | undefined;

export function analyticsAvailable() {
  return import.meta.env.PROD && counterId !== null && typeof window !== 'undefined' && analyticsPlatform(window.location) !== null;
}

export function getAnalyticsConsent(): Consent {
  if (consent !== undefined) return consent;
  try {
    const stored = window.localStorage.getItem(CONSENT_KEY);
    consent = stored === 'accepted' || stored === 'declined' ? stored : null;
  } catch { consent = null; }
  return consent;
}

function loadLibrary() {
  if (loading) return loading;
  loading = new Promise<void>((resolve, reject) => {
    if (!window.ym) {
      const queue: Metrica = (id, method, ...args) => { (queue.a ??= []).push([id, method, ...args]); };
      queue.l = Date.now();
      window.ym = queue;
    }
    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = `https://mc.yandex.ru/metrika/tag.js?id=${counterId}`;
    script.onload = () => resolve();
    script.onerror = () => { script.remove(); loading = undefined; reject(new Error('Analytics unavailable')); };
    document.head.appendChild(script);
  });
  return loading;
}

export async function startAnalytics() {
  if (!analyticsAvailable() || getAnalyticsConsent() !== 'accepted' || initialized) return;
  try {
    await loadLibrary();
    // Consent can be withdrawn while the external script is still downloading.
    if (getAnalyticsConsent() !== 'accepted' || initialized) return;
    window.ym?.(counterId!, 'init', {
      webvisor: true, clickmap: true, trackLinks: true, accurateTrackBounce: true,
      params: { platform: analyticsPlatform(window.location) },
    });
    initialized = true;
  } catch { /* Analytics must never prevent access to the chronology. */ }
}

export function setAnalyticsConsent(value: Exclude<Consent, null>) {
  consent = value;
  try { window.localStorage.setItem(CONSENT_KEY, value); } catch { /* Keep the choice for this page session. */ }
  if (value === 'accepted') void startAnalytics();
  else if (initialized) {
    initialized = false;
    try { window.ym?.(counterId!, 'destruct'); } catch { /* An extension may block the SDK. */ }
  }
}

export function trackGoal<K extends keyof GoalParameters>(goal: K, parameters: GoalParameters[K]) {
  if (!analyticsAvailable() || getAnalyticsConsent() !== 'accepted' || !initialized) return;
  try { window.ym?.(counterId!, 'reachGoal', goal, { ...parameters, platform: analyticsPlatform(window.location) }); } catch { /* Optional telemetry. */ }
}
