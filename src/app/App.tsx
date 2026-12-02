import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { loadChronology, type Chronology } from '../lib/data/repository';
import { calendarAnchor, eventCount, makeTimeline, ZOOM_LABELS, type TimelineNode, type Zoom } from '../lib/chronology/timeline';
import { useOrientation } from '../hooks/useOrientation';
import { Settings } from '../components/settings/Settings';
import { Timeline } from '../components/timeline/Timeline';
import { EventPanel } from '../components/event/EventPanel';
import { Icon } from '../components/common/Icon';
import { AboutProject } from '../components/common/AboutProject';
import { AnalyticsConsent } from '../components/common/AnalyticsConsent';
import { analyticsAvailable, getAnalyticsConsent, setAnalyticsConsent, startAnalytics, trackGoal, type Consent } from '../lib/analytics/metrica';

export function App() {
  const [chronology, setChronology] = useState<Chronology | null>(null);
  const [error, setError] = useState(false);
  const [orientation, setOrientation] = useOrientation();
  const [consent, setConsent] = useState(getAnalyticsConsent);
  const analyticsEnabled = analyticsAvailable();
  const chooseConsent = (choice: Exclude<Consent, null>) => { setAnalyticsConsent(choice); setConsent(choice); };
  useEffect(() => { void startAnalytics(); }, []);
  useEffect(() => {
    let alive = true;
    setError(false);
    loadChronology().then(data => { if (alive) setChronology(data); }).catch(() => { if (alive) setError(true); });
    return () => { alive = false; };
  }, []);
  return <div className="app-shell">
    <a className="skip-link" href="#main">К хронологии</a>
    <header className="app-header">
      <div className="brand"><img src={`${import.meta.env.BASE_URL}favicon.svg`} width="38" height="38" alt="" /><div><span>IMPERIUM</span><strong>CHRONOS</strong></div></div>
      <span className="header-description">Хроника далёкого будущего</span>
      <div className="header-tools"><span className="universe-label">WARHAMMER 40,000</span><Settings orientation={orientation} onChange={value => { setOrientation(value); trackGoal('orientation_change', { orientation: value }); }} /></div>
    </header>
    {chronology ? <Explorer chronology={chronology} orientation={orientation} /> : <main id="main" className="loading-state" aria-live="polite">
      {error ? <><h1>Не удалось открыть хронологию</h1><p>Данные недоступны или не прошли проверку. Попробуйте загрузить их ещё раз.</p><button className="primary-button" onClick={() => window.location.reload()}>Повторить загрузку</button></> : <><span className="loading-symbol" aria-hidden="true" /><h1>Открываем хронологию…</h1><p>События и официальные источники</p></>}
    </main>}
    <AboutProject analyticsEnabled={analyticsEnabled} consent={consent} onConsent={chooseConsent} />
    {analyticsEnabled && <AnalyticsConsent consent={consent} onChoose={chooseConsent} />}
  </div>;
}

function Explorer({ chronology, orientation }: { chronology: Chronology; orientation: 'horizontal' | 'vertical' }) {
  const { data } = chronology;
  const [eraId, setEraId] = useState('all');
  const [zoom, setZoom] = useState<Zoom>(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState(data.events[0].id);
  const [groupIds, setGroupIds] = useState<string[]>([]);
  const [navCollapsed, setNavCollapsed] = useState(true);
  const [panelCollapsed, setPanelCollapsed] = useState(true);
  const openNavButton = useRef<HTMLButtonElement>(null);
  const closeNavButton = useRef<HTMLButtonElement>(null);
  const openEventButton = useRef<HTMLButtonElement>(null);
  const closeEventButton = useRef<HTMLButtonElement>(null);
  const selectedEvent = selectedId === null ? undefined : chronology.eventById.get(selectedId);
  const currentEra = data.eras.find(e => e.id === eraId);
  const activeEra = eraId === 'all' ? selectedEvent?.era ?? data.events[0].era : eraId;
  const hasCalendar = data.events.some(e => e.era === activeEra && calendarAnchor(e));
  const events = useMemo(() => eraId === 'all' ? data.events : data.events.filter(e => e.era === eraId), [data.events, eraId]);
  const model = useMemo(() => makeTimeline(events, data.eras, zoom, orientation), [events, data.eras, zoom, orientation]);
  const toggleNav = (expanded: boolean) => {
    trackGoal('panel_toggle', { panel: 'eras', expanded });
    setNavCollapsed(!expanded);
    requestAnimationFrame(() => (expanded ? closeNavButton : openNavButton).current?.focus());
  };
  const toggleEvent = useCallback((expanded: boolean) => {
    trackGoal('panel_toggle', { panel: 'event', expanded });
    setPanelCollapsed(!expanded);
    requestAnimationFrame(() => (expanded ? closeEventButton : openEventButton).current?.focus());
  }, []);
  const closeEvent = useCallback(() => toggleEvent(false), [toggleEvent]);
  const selectEra = (id: string) => {
    trackGoal('era_select', { era_id: id, interaction: 'open' });
    setEraId(id); setZoom(id === 'all' ? 0 : 1);
    const event = id === 'all' ? data.events[0] : chronology.eventsInEra(id)[0];
    setSelectedId(event.id); setFocusId(event.id); setGroupIds([event.id]);
  };
  const changeZoom = (value: Zoom) => {
    if (value >= 2 && !hasCalendar) return;
    trackGoal('zoom_change', { level: value, era_id: activeEra });
    if (value >= 1 && eraId === 'all') setEraId(activeEra);
    if (value === 0) setEraId('all');
    setZoom(value);
    if (selectedId !== null) setFocusId(selectedId);
  };
  const selectNode = (node: TimelineNode) => {
    if (node.kind === 'era') { selectEra(node.eraId); return; }
    const id = selectedId !== null && node.eventIds.includes(selectedId) ? selectedId : node.eventIds[0];
    trackGoal('event_select', { event_id: id, interaction: 'timeline' });
    setSelectedId(id); setGroupIds(node.eventIds); setPanelCollapsed(false);
  };
  const overview = zoom === 0;
  const selectedEraIndex = data.eras.findIndex(era => era.id === activeEra);
  const eventNavigationIndex = events.findIndex(e => e.id === (selectedId ?? focusId));
  const step = (direction: number) => {
    if (overview) {
      const era = data.eras[selectedEraIndex + direction];
      if (era) {
        trackGoal('era_select', { era_id: era.id, interaction: 'browse' });
        const event = chronology.eventsInEra(era.id)[0];
        setSelectedId(event.id); setFocusId(event.id); setGroupIds([event.id]);
      }
      return;
    }
    const next = events[eventNavigationIndex + direction];
    if (next) { trackGoal('event_select', { event_id: next.id, interaction: 'step' }); setSelectedId(next.id); setFocusId(next.id); setGroupIds([next.id]); }
  };
  const navigationIndex = overview ? selectedEraIndex : eventNavigationIndex;
  const navigationCount = overview ? data.eras.length : events.length;
  return <main id="main" className="explorer" data-nav-collapsed={navCollapsed} data-panel-collapsed={panelCollapsed}>
    <nav id="era-navigation" className="era-nav" aria-label="Эпохи истории" hidden={navCollapsed}>
      <button type="button" ref={closeNavButton} className="eyebrow nav-heading panel-collapse" title="Скрыть эпохи" aria-label="Скрыть эпохи — Навигация по эпохам" aria-expanded="true" aria-controls="era-navigation" onClick={() => toggleNav(false)}>
        <Icon name="chevron-left" size={16} /><span>Навигация по эпохам</span><Icon name="compass" size={17} />
      </button>
      <div className="era-scroll">
        <div className="era-options">
          <button className={`era-link all-eras ${eraId === 'all' ? 'active' : ''}`} aria-current={eraId === 'all' ? 'true' : undefined} onClick={() => selectEra('all')}><Icon name="layers" size={18} /><span>Вся история</span><span className="era-count">{data.eras.length}</span></button>
          <div className="era-list">{data.eras.map((era, i) => <button key={era.id} className={`era-link ${era.id === eraId ? 'active' : ''}`} aria-current={era.id === eraId ? 'true' : undefined} onClick={() => selectEra(era.id)}>
            <span>{era.title.ru}</span><span className="era-count">{chronology.eventsInEra(era.id).length}</span><span className="sr-only">Эпоха {i + 1}</span>
          </button>)}</div>
        </div>
        <div className="nav-note"><p>Миллионы лет.<br />Одна хронология.</p><span>От древних цивилизаций<br />до Эры Индомитус</span></div>
      </div>
    </nav>
    <section className="timeline-section" aria-labelledby="timeline-title">
      <div className="section-heading">
        {navCollapsed && <button type="button" ref={openNavButton} className="icon-button panel-open panel-open--eras" aria-label="Показать эпохи" title="Показать эпохи" aria-expanded="false" aria-controls="era-navigation" onClick={() => toggleNav(true)}><Icon name="compass" /></button>}
        {panelCollapsed && <button type="button" ref={openEventButton} className="icon-button panel-open panel-open--event" aria-label="Показать карточку события" title="Показать карточку события" aria-expanded="false" aria-controls="event-panel event-dialog" onClick={() => toggleEvent(true)}><Icon name="book" /></button>}
        <p className="eyebrow">Архив событий <span>/ {eraId === 'all' ? 'вся история' : 'выбранная эпоха'}</span></p><h1 id="timeline-title">{currentEra?.title.ru ?? 'История далёкого будущего'}</h1>
        <p className="section-description">{eraId === 'all' ? 'Проследите путь галактики — от древних войн до непроглядной тьмы 41-го тысячелетия.' : `${eventCount(events.length)} · Выберите событие, чтобы узнать его историю и проверить источники.`}</p>
      </div>
      <div className="timeline-toolbar"><div className="zoom-control" role="group" aria-label="Масштаб хронологии">
        <button className="icon-button" aria-label="Уменьшить масштаб" disabled={zoom === 0} onClick={() => changeZoom((zoom - 1) as Zoom)}><Icon name="minus" size={17} /></button>
        <span className="zoom-value">{ZOOM_LABELS[zoom]}</span>
        <button className="icon-button" aria-label="Увеличить масштаб" disabled={zoom === 3 || (zoom === 1 && !hasCalendar)} onClick={() => changeZoom((zoom + 1) as Zoom)}><Icon name="plus" size={17} /></button>
      </div><span className="scale-caption">{zoom >= 2 ? 'Календарная шкала' : 'Условная шкала времени'}</span><span className="orientation-hint"><Icon name={orientation} size={18} />{orientation === 'horizontal' ? 'Слева направо' : 'Сверху вниз'}</span></div>
      <Timeline model={model} orientation={orientation} selectedId={selectedId} focusId={focusId} onSelect={selectNode} />
      <div className="timeline-bottom"><div className="timeline-legend"><span className="legend-dot" />{zoom === 0 ? 'Выберите эпоху для приближения' : zoom === 1 ? 'Порядок условный · промежутки не пропорциональны времени' : 'На шкале — известные годы и границы событий'}</div>
        <div className="event-navigation"><button className="icon-button" aria-label={overview ? 'Предыдущая эпоха' : 'Предыдущее событие'} disabled={navigationIndex <= 0} onClick={() => step(-1)}><Icon name="chevron-left" /></button><span aria-live="polite" aria-label={`${overview ? 'Эпоха' : 'Событие'} ${navigationIndex + 1} из ${navigationCount}`}>{String(navigationIndex + 1).padStart(2, '0')} / {navigationCount}</span><button className="icon-button" aria-label={overview ? 'Следующая эпоха' : 'Следующее событие'} disabled={navigationIndex >= navigationCount - 1} onClick={() => step(1)}><Icon name="chevron-right" /></button></div>
      </div>
    </section>
    <EventPanel collapsed={panelCollapsed} chronology={chronology} selectedId={selectedId} groupIds={groupIds} closeButton={closeEventButton} onClose={closeEvent} onSelect={id => { trackGoal('event_select', { event_id: id, interaction: 'group' }); setSelectedId(id); }} />
  </main>;
}
