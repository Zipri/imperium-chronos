import type { Consent } from '../../lib/analytics/metrica';

export function AnalyticsConsent({ consent, onChoose, settings = false }: {
  consent: Consent; onChoose: (choice: Exclude<Consent, null>) => void; settings?: boolean;
}) {
  if (!settings && consent !== null) return null;
  return <section className={settings ? 'analytics-settings' : 'analytics-notice'} aria-label="Статистика посещений">
    <h3>Статистика посещений</h3>
    <p>С вашего согласия Яндекс Метрика использует cookie и записывает действия на сайте с помощью Вебвизора: клики, прокрутку и переходы. Это помогает улучшать хронологию. Сайт работает и без аналитики.</p>
    <p><a href="https://yandex.ru/legal/confidential/" target="_blank" rel="noopener noreferrer">Как Яндекс обрабатывает данные</a>. Изменить выбор можно в разделе «О проекте».</p>
    {settings && <p role="status">{consent === 'accepted' ? 'Аналитика разрешена.' : consent === 'declined' ? 'Аналитика отключена.' : 'Вы ещё не сделали выбор.'}</p>}
    <div className="analytics-actions">
      <button className="analytics-choice" disabled={consent === 'declined'} onClick={() => onChoose('declined')}>{settings ? 'Отключить аналитику' : 'Без аналитики'}</button>
      <button className="analytics-choice" disabled={consent === 'accepted'} onClick={() => onChoose('accepted')}>Разрешить аналитику</button>
    </div>
  </section>;
}
