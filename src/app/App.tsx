import { ChronologyArt } from '../components/common/ChronologyArt';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PanelResize } from '../components/common/PanelResize';
import { EventSearch } from '../components/common/EventSearch';
import type { ChronologyEvent } from '../lib/validation/schema';
import { loadChronology, type Chronology } from '../lib/data/repository';
import { eventCount, makeTimeline, type TimelineNode } from '../lib/chronology/timeline';
import { useOrientation } from '../hooks/useOrientation';
import { Settings } from '../components/settings/Settings';
import { imperialYear, displayDate, type DateFormat } from '../lib/chronology/dates';
import { AxisDate, CalendarHelp, boundaryNote } from '../components/common/DateLabel';
import { Timeline } from '../components/timeline/Timeline';
import { EventPanel } from '../components/event/EventPanel';
import { Icon } from '../components/common/Icon';
import { AboutProject } from '../components/common/AboutProject';
import { AnalyticsConsent } from '../components/common/AnalyticsConsent';
import { analyticsAvailable, getAnalyticsConsent, setAnalyticsConsent, startAnalytics, trackGoal, type Consent } from '../lib/analytics/metrica';

export function App() {
  const [chronology, setChronology] = useState<Chronology | null>(null);
  const [sourcesOpen, setSourcesOpen] = useState(() => {
    try { return localStorage.getItem('imperium-chronos.sources-open') === 'true'; } catch { return false; }
  });
  const chooseSources = (value: boolean) => {
    setSourcesOpen(value);
    try { localStorage.setItem('imperium-chronos.sources-open', String(value)); } catch { /* Optional storage */ }
  };
  const [error, setError] = useState(false);
  const [orientation, setOrientation] = useOrientation();
  const [aboutOpen, setAboutOpen] = useState(false);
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
      <div className="header-tools"><span className="universe-label">WARHAMMER 40,000</span><Settings sourcesOpen={sourcesOpen} onSources={chooseSources} orientation={orientation} onAbout={() => setAboutOpen(true)} onChange={value => { setOrientation(value); trackGoal('orientation_change', { orientation: value }); }} /></div>
    </header>
    {chronology ? <Explorer sourcesOpen={sourcesOpen} chronology={chronology} orientation={orientation} aboutOpen={aboutOpen} onAbout={() => setAboutOpen(true)} /> : <main id="main" className="loading-state" aria-live="polite">
      {error ? <><h1>Не удалось открыть хронологию</h1><p>Данные недоступны или не прошли проверку. Попробуйте загрузить их ещё раз.</p><button className="primary-button" onClick={() => window.location.reload()}>Повторить загрузку</button></> : <><span className="loading-symbol" aria-hidden="true" /><h1>Открываем хронологию…</h1><p>События и источники</p></>}
    </main>}
    <AboutProject open={aboutOpen} onClose={() => setAboutOpen(false)}
      analyticsEnabled={analyticsEnabled} consent={consent} onConsent={chooseConsent} />
    {analyticsEnabled && <AnalyticsConsent consent={consent} onChoose={chooseConsent} />}
  </div>;
}

type TimelineView = { kind: 'overview' } | { kind: 'era'; eraId: string } | { kind: 'all'; returnToOverview: boolean };

function Explorer({ sourcesOpen, chronology, orientation, aboutOpen, onAbout }: {
  sourcesOpen: boolean;
  chronology: Chronology;
  orientation: 'horizontal' | 'vertical';
  aboutOpen: boolean;
  onAbout: () => void;
}) {
  const { data } = chronology;
  const [format, setFormat] = useState<DateFormat>(() => {
    try { return localStorage.getItem('imperium-chronos.date-format') === 'earth' ? 'earth' : 'imperial'; }
    catch { return 'imperial'; }
  });
  const [year, setYear] = useState(() => new Date().getFullYear());
  useEffect(() => {
    const refresh = () => setYear(new Date().getFullYear());
    const timer = window.setInterval(refresh, 60000);
    window.addEventListener('focus', refresh);
    return () => { clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, []);
  const chooseFormat = (value: DateFormat) => {
    setFormat(value);
    try { localStorage.setItem('imperium-chronos.date-format', value); } catch { /* Storage is optional. */ }
  };
  const terra = chronology.eventById.get('age-of-terra');
  const period = terra?.date.period;
  const millennium = Math.ceil(year / 1000);
  const todayId = period && millennium >= period.fromMillennium && millennium <= period.toMillennium ? terra?.id : undefined;
  const [view, setView] = useState<TimelineView>({ kind: 'overview' });
  const eraId = view.kind === 'era' ? view.eraId : null;
  const allEvents = view.kind === 'all';
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusRequest, requestFocus] = useState(0);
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
  const overview = view.kind === 'overview';
  const activeEra = eraId ?? selectedEvent?.era ?? data.events[0].era;
  const events = useMemo(() => eraId === null ? data.events : data.events.filter(e => e.era === eraId), [data.events, eraId]);
  const model = useMemo(() => makeTimeline(events, data.eras, overview ? 0 : 1, orientation, { showEraLabels: allEvents }), [events, data.eras, overview, orientation, allEvents]);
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
    setView(id === 'all' ? { kind: 'overview' } : { kind: 'era', eraId: id });
    const event = id === 'all' ? data.events[0] : chronology.eventsInEra(id)[0];
    setSelectedId(event.id); setFocusId(event.id); setGroupIds([event.id]);
  };
  const showOverview = () => {
    trackGoal('zoom_change', { level: 0, era_id: activeEra });
    setView({ kind: 'overview' });
    if (selectedId !== null) setFocusId(selectedId);
  };
  const switchMode = () => {
    if (view.kind === 'all') {
      setView(view.returnToOverview ? { kind: 'overview' } : { kind: 'era', eraId: activeEra });
    } else {
      setView({ kind: 'all', returnToOverview: overview });
    }
    if (selectedId) setFocusId(selectedId);
  };
  const selectEvent = (id: string, ids: string[]) => {
    if (view.kind === 'all' && view.returnToOverview) setView({ kind: 'all', returnToOverview: false });
    setSelectedId(id);
    setGroupIds(ids);
  };
  const selectNode = (node: TimelineNode) => {
    if (node.kind === 'era') { selectEra(node.eraId); return; }
    const id = selectedId !== null && node.eventIds.includes(selectedId) ? selectedId : node.eventIds[0];
    trackGoal('event_select', { event_id: id, interaction: 'timeline' });
    selectEvent(id, node.eventIds); setPanelCollapsed(false);
  };
  const openSearchResult = (event: ChronologyEvent) => {
    if (!allEvents) setView({ kind: 'era', eraId: event.era });
    selectEvent(event.id, [event.id]);
    setFocusId(event.id);
    requestFocus(n => n + 1);
    setPanelCollapsed(false);
    trackGoal('event_select', { event_id: event.id, interaction: 'search' });
  };
  const selectedEraIndex = data.eras.findIndex(era => era.id === activeEra);
  const eventNavigationIndex = events.findIndex(e => e.id === (selectedId ?? focusId));
  const navigateTo = (index: number) => {
    requestFocus(n => n + 1);
    if (overview) {
      const era = data.eras[index];
      if (era) {
        trackGoal('era_select', { era_id: era.id, interaction: 'browse' });
        const event = chronology.eventsInEra(era.id)[0];
        setSelectedId(event.id); setFocusId(event.id); setGroupIds([event.id]);
      }
      return;
    }
    const next = events[index];
    if (next) { trackGoal('event_select', { event_id: next.id, interaction: 'step' }); selectEvent(next.id, [next.id]); setFocusId(next.id); }
  };
  const navigationIndex = overview ? selectedEraIndex : eventNavigationIndex;
  const navigationCount = overview ? data.eras.length : events.length;
  const browsePanel = (index: number) => {
    const event = events[index];
    if (overview) setView({ kind: 'era', eraId: event.era });
    selectEvent(event.id, [event.id]); setFocusId(event.id); requestFocus(n => n + 1);
  };
  useEffect(() => {
    const keydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !aboutOpen && (!navCollapsed || !panelCollapsed)) {
        e.preventDefault();
        setNavCollapsed(true); setPanelCollapsed(true);
        requestAnimationFrame(() => (panelCollapsed ? openNavButton : openEventButton).current?.focus());
      }
      if (e.target !== document.body || aboutOpen || e.altKey || e.ctrlKey || e.metaKey) return;
      const previous = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';
      const next = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';
      if (e.key === previous || e.key === next) {
        e.preventDefault(); navigateTo(Math.min(navigationCount - 1, Math.max(0, navigationIndex + (e.key === next ? 1 : -1))));
      } else if (e.key === 'Enter' && model.nodes[navigationIndex]) {
        e.preventDefault(); selectNode(model.nodes[navigationIndex]);
      }
    };
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  });
  const firstLabel = overview ? 'К первой эпохе' : allEvents ? 'К первому событию истории' : 'К первому событию эпохи';
  const lastLabel = overview ? 'К последней эпохе' : allEvents ? 'К последнему событию истории' : 'К последнему событию эпохи';
  return <main id="main" className="explorer" data-nav-collapsed={navCollapsed} data-panel-collapsed={panelCollapsed}>
    <nav id="era-navigation" className="era-nav" aria-label="Эпохи истории" hidden={navCollapsed}>
      <button type="button" ref={closeNavButton} className="eyebrow nav-heading panel-collapse" title="Скрыть эпохи" aria-label="Скрыть эпохи — Навигация по эпохам" aria-expanded="true" aria-controls="era-navigation" onClick={() => toggleNav(false)}>
        <Icon name="chevron-left" size={16} /><span>Навигация по эпохам</span><Icon name="compass" size={17} />
      </button>
      <PanelResize side="nav" />
      <div className="era-scroll">
        <div className="era-options">
          <button className={`era-link all-eras ${overview ? 'active' : ''}`} aria-current={overview ? 'true' : undefined} onClick={() => selectEra('all')}><Icon name="layers" size={18} /><span>Вся история</span><span className="era-count">{data.eras.length}</span></button>
          <div className="era-list">{data.eras.map((era, i) => <button key={era.id} className={`era-link ${era.id === eraId ? 'active' : ''}`} aria-current={era.id === eraId ? 'true' : undefined} onClick={() => selectEra(era.id)}>
            <span>{displayDate(era.title.ru, format)}</span><span className="era-count">{chronology.eventsInEra(era.id).length}</span><span className="sr-only">Эпоха {i + 1}</span>
          </button>)}</div>
        </div>
        <div className="nav-note"><p>Миллионы лет.<br />Одна хронология.</p><span>От древних цивилизаций<br />до Эры Индомитус</span></div>
      </div>
    </nav>
    <section className="timeline-section" aria-labelledby="timeline-title">
      <div className="timeline-content">
        <div className="section-heading">
          <ChronologyArt key={view.kind === 'era' ? view.eraId : view.kind} id={view.kind === 'era' ? view.eraId : allEvents ? 'all-events' : 'overview'} />
          {navCollapsed && <button type="button" ref={openNavButton} className="icon-button panel-open panel-open--eras" aria-label="Показать эпохи" title="Показать эпохи" aria-expanded="false" aria-controls="era-navigation" onClick={() => toggleNav(true)}><Icon name="compass" /></button>}
          {panelCollapsed && <button type="button" ref={openEventButton} className="icon-button panel-open panel-open--event" aria-label="Показать карточку события" title="Показать карточку события" aria-expanded="false" aria-controls="event-panel event-dialog" onClick={() => toggleEvent(true)}><Icon name="book" /></button>}
          <p className="eyebrow">Архив событий <span>/ {eraId === null ? 'вся история' : 'выбранная эпоха'}</span></p><h1 id="timeline-title">{currentEra ? displayDate(currentEra.title.ru, format) : allEvents ? 'Все события' : 'История далёкого будущего'}</h1>
          {currentEra?.dating && <div className="era-heading-date"><AxisDate label={currentEra.dating.label} format={format} /></div>}
          <p className="section-description">{overview ? 'Проследите путь галактики — от древних войн до непроглядной тьмы 41-го тысячелетия.' : `${eventCount(events.length)} · Выберите событие, чтобы узнать его историю и проверить источники.`}</p>
        </div>
        <div className="timeline-toolbar">
          <div className="view-switch" role="group" aria-label="Режим просмотра">
            <button type="button" aria-pressed={!allEvents} onClick={() => { if (allEvents) switchMode(); }}>По эпохам</button>
            <button type="button" aria-pressed={allEvents} onClick={() => { if (!allEvents) switchMode(); }}>Все события</button>
          </div>
          <div className="timeline-search"><EventSearch events={data.events} eras={data.eras} currentEra={eraId} format={format} onSelect={openSearchResult} /></div>
          <div className="date-controls">
            <CalendarHelp label="Формат года*" explanation={`${imperialYear(year)} = ${year} год. Первые три цифры — год внутри тысячелетия, M${millennium} — номер тысячелетия. ${boundaryNote}`} />
            <div className="date-switch" role="group" aria-label="Формат года">
              {(['imperial', 'earth'] as const).map(value => <button key={value} type="button"
                aria-pressed={format === value} onClick={() => chooseFormat(value)}
                aria-label={value === 'imperial' ? 'Имперская запись' : 'Земная запись'}>
                {value === 'imperial' ? imperialYear(year) : year}
                <small>{value === 'imperial' ? 'Имперский' : 'Земной'}</small>
              </button>)}
            </div>
          </div>
        </div>
        <div className="timeline-stage">
          {currentEra && <nav className="timeline-breadcrumbs" aria-label="Уровни хронологии">
            <ol>
              <li><button type="button" onClick={showOverview}>Все эпохи</button></li>
              <li><Icon name="chevron-right" size={14} /><span aria-current="page">{displayDate(currentEra.title.ru, format)}</span></li>
            </ol>
          </nav>}
        <Timeline onToday={() => { if (terra) { setView({ kind: 'era', eraId: terra.era }); selectEvent(terra.id, [terra.id]); setFocusId(terra.id); } }} onActivate={navigateTo} focusRequest={focusRequest} format={format} todayId={todayId} year={year} model={model} orientation={orientation} selectedId={selectedId} focusId={focusId} onSelect={selectNode} />
        </div>
      </div>
      <div className="timeline-bottom"><div className="timeline-legend"><span className="legend-dot" />{overview ? 'Выберите эпоху для приближения' : <CalendarHelp label="Порядок условный*" explanation="Промежутки не пропорциональны времени" />}</div>
        <div className="event-navigation" data-orientation={orientation}>
          <button type="button" className="icon-button" title={firstLabel} aria-label={firstLabel} disabled={navigationIndex <= 0} onClick={() => navigateTo(0)}><Icon name="first" /></button>
          <button type="button" className="icon-button" aria-label={overview ? 'Предыдущая эпоха' : 'Предыдущее событие'} disabled={navigationIndex <= 0} onClick={() => navigateTo(navigationIndex - 1)}><Icon name="chevron-left" /></button>
          <span aria-live="polite" aria-label={`${overview ? 'Эпоха' : 'Событие'} ${navigationIndex + 1} из ${navigationCount}`}>{String(navigationIndex + 1).padStart(2, '0')} / {navigationCount}</span>
          <button type="button" className="icon-button" aria-label={overview ? 'Следующая эпоха' : 'Следующее событие'} disabled={navigationIndex >= navigationCount - 1} onClick={() => navigateTo(navigationIndex + 1)}><Icon name="chevron-right" /></button>
          <button type="button" className="icon-button" title={lastLabel} aria-label={lastLabel} disabled={navigationIndex >= navigationCount - 1} onClick={() => navigateTo(navigationCount - 1)}><Icon name="last" /></button>
        </div>
        <button type="button" className="about-button" aria-label="О проекте" aria-haspopup="dialog" aria-expanded={aboutOpen}
          aria-controls="about-project" onClick={onAbout}>?</button>
      </div>
    </section>
    <EventPanel sourcesOpen={sourcesOpen}
      onPrevious={selectedId && eventNavigationIndex > 0 ? () => browsePanel(eventNavigationIndex - 1) : undefined}
      onNext={selectedId && eventNavigationIndex + 1 < events.length ? () => browsePanel(eventNavigationIndex + 1) : undefined} format={format} collapsed={panelCollapsed} chronology={chronology} selectedId={selectedId} groupIds={groupIds} closeButton={closeEventButton} onClose={closeEvent} onSelect={id => { trackGoal('event_select', { event_id: id, interaction: 'group' }); setSelectedId(id); }} />
  </main>;
}
