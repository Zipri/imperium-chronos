import { ChronologyArt } from '../common/ChronologyArt';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { visibleNodes, type Orientation, type TimelineModel, type TimelineNode } from '../../lib/chronology/timeline';

import { AxisDate, DateLabel } from '../common/DateLabel';
import { imperialYear, displayDate, type DateFormat } from '../../lib/chronology/dates';
import { eventCount } from '../../lib/chronology/timeline';

type Props = { onToday: () => void; onActivate: (index: number) => void; focusRequest: number; format: DateFormat; todayId?: string; year: number; model: TimelineModel; orientation: Orientation; selectedId: string | null; focusId: string; onSelect: (node: TimelineNode) => void };
export function Timeline({ onToday, onActivate, focusRequest, format, todayId, year, model, orientation, selectedId, focusId, onSelect }: Props) {
  const viewport = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ offset: 0, size: 1000 });
  const [activeIndex, setActiveIndex] = useState(0);
  const horizontal = orientation === 'horizontal';
  const previousLayout = useRef<{ model: TimelineModel; horizontal: boolean } | null>(null);
  const scrollOffset = useRef(0);
  const drag = useRef<{ start: number; offset: number } | null>(null);
  const pendingFocus = useRef<string | null>(null);
  const rendered = useMemo(() => visibleNodes(model.nodes, view.offset, view.size), [model.nodes, view]);
  const ticks = useMemo(() => visibleNodes(model.ticks, view.offset, view.size), [model.ticks, view]);

  useLayoutEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const measure = () => {
      scrollOffset.current = horizontal ? el.scrollLeft : el.scrollTop;
      setView({ offset: scrollOffset.current, size: horizontal ? el.clientWidth : el.clientHeight });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el); measure();
    el.addEventListener('scroll', measure, { passive: true });
    const wheel = (event: WheelEvent) => {
      if (!horizontal || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? el.clientWidth : 1);
      const next = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, el.scrollLeft + delta));
      if (next !== el.scrollLeft) { event.preventDefault(); el.scrollLeft = next; }
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => { observer.disconnect(); el.removeEventListener('scroll', measure); el.removeEventListener('wheel', wheel); };
  }, [horizontal]);

  // Preserve the selected event when changing orientation or scale.
  useLayoutEffect(() => {
    const index = Math.max(0, model.nodes.findIndex(n => n.eventIds.includes(focusId)));
    setActiveIndex(index);
    const node = model.nodes[index];
    if (node && viewport.current) {
      const previous = previousLayout.current;
      let inset = horizontal ? 170 : 130;
      if (previous && previous.model !== model && previous.horizontal === horizontal && node.kind === 'event') {
        const oldNode = previous.model.nodes.find(n => n.kind === 'event' && n.id === node.id);
        const size = horizontal ? viewport.current.clientWidth : viewport.current.clientHeight;
        if (oldNode) {
          const oldInset = oldNode.position - scrollOffset.current;
          if (oldInset >= 0 && oldInset < size) inset = oldInset;
        }
      }
      const offset = Math.max(0, node.position - inset);
      viewport.current.scrollTo({ left: horizontal ? offset : 0, top: horizontal ? 0 : offset, behavior: 'instant' });
    }
    previousLayout.current = { model, horizontal };
  }, [model, horizontal, focusId, focusRequest]);

  useEffect(() => {
    if (pendingFocus.current) {
      const target = viewport.current?.querySelector<HTMLButtonElement>(`[data-node-id="${pendingFocus.current}"]`);
      if (target) { target.focus({ preventScroll: true }); pendingFocus.current = null; }
    }
  }, [rendered]);

  const moveFocus = (index: number) => {
    const node = model.nodes[index];
    if (!node || !viewport.current) return;
    setActiveIndex(index); pendingFocus.current = node.id;
    const size = horizontal ? viewport.current.clientWidth : viewport.current.clientHeight;
    viewport.current.scrollTo({ left: horizontal ? Math.max(0, node.position - size / 2) : 0,
      top: horizontal ? 0 : Math.max(0, node.position - size / 2), behavior: 'instant' });
    viewport.current.querySelector<HTMLButtonElement>(`[data-node-id="${node.id}"]`)?.focus({ preventScroll: true });
  };
  return <div className={`timeline-viewport ${orientation}`} ref={viewport} role="region" aria-label="Интерактивная хронология" tabIndex={0}
    data-testid="timeline" data-orientation={orientation}
    onKeyDown={e => {
      if ((e.target as HTMLElement).closest('.text-hint, .calendar-help')) return;
      if (e.key === 'Enter' && e.target === viewport.current) { e.preventDefault(); onSelect(model.nodes[activeIndex]); return; }
      let next: number | null = null;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = model.nodes.length - 1;
      if (e.key === (horizontal ? 'ArrowRight' : 'ArrowDown')) next = Math.min(model.nodes.length - 1, activeIndex + 1);
      if (e.key === (horizontal ? 'ArrowLeft' : 'ArrowUp')) next = Math.max(0, activeIndex - 1);
      if (next !== null) { e.preventDefault(); onActivate(next); moveFocus(next); }
    }}
    onPointerDown={e => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
      drag.current = { start: horizontal ? e.clientX : e.clientY, offset: horizontal ? e.currentTarget.scrollLeft : e.currentTarget.scrollTop };
      e.currentTarget.setPointerCapture(e.pointerId);
    }}
    onPointerMove={e => {
      if (!drag.current) return;
      const next = drag.current.offset - ((horizontal ? e.clientX : e.clientY) - drag.current.start);
      if (horizontal) e.currentTarget.scrollLeft = next; else e.currentTarget.scrollTop = next;
    }}
    onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
    <div className="timeline-canvas" style={horizontal ? { width: model.extent } : { height: model.extent }}>
      <div className={`timeline-axis ${model.calendar ? 'calendar-axis' : ''}`} aria-hidden="true" />
      {ticks.map(tick => <div key={tick.position} className="calendar-tick" style={horizontal ? { left: tick.position } : { top: tick.position }} ><span><DateLabel label={tick.label} format={format} /></span></div>)}
      {rendered.map(node => {
        const index = model.nodes.indexOf(node);
        const selected = selectedId !== null && node.eventIds.includes(selectedId);
        const today = todayId !== undefined && node.eventIds.includes(todayId);
        const title = displayDate(node.title, format);
        return <div key={node.id} className={`timeline-node ${index % 2 ? 'below' : 'above'} ${selected ? 'selected' : ''} ${node.kind} ${today ? 'contains-today' : ''}`}
          style={horizontal ? { left: node.position } : { top: node.position }}>
          <span className="node-stem" aria-hidden="true" /><span className="node-dot" aria-hidden="true" />
          <button className="event-tile" data-node-id={node.id} tabIndex={index === activeIndex ? 0 : -1}
            aria-describedby={node.eraLabel ? `era-label-${node.id}` : undefined}
            aria-pressed={selected} aria-label={`${title}. ${displayDate(node.label, format)}${today ? '. Сегодня на Земле' : ''}`}
            onFocus={() => setActiveIndex(index)} onClick={() => onSelect(node)}>
            {node.kind === 'era' && <ChronologyArt id={node.eraId} cover />}
            {node.eraLabel && <span className="era-boundary" id={`era-label-${node.id}`}>{displayDate(node.eraLabel, format)}</span>}
            {node.kind === 'era' && <span className="tile-date">{eventCount(node.eventIds.length)}</span>}
            <span className="tile-title">{title}</span>
            <span className="tile-subtitle">{node.subtitle}</span>
            <span className="tile-action">{node.kind === 'era' ? 'Рассмотреть эпоху' : node.eventIds.length > 1 ? 'Выбрать событие' : 'О событии'}<span aria-hidden="true">＋</span></span>
          </button>
          <div className="axis-caption"><AxisDate label={node.label} format={format} />{node.dateDetail && <small className="date-detail">{displayDate(node.dateDetail, format)}</small>}
            {today && (node.kind === 'era'
              ? <button type="button" className="today-mark" onClick={onToday}>Сегодня на Земле · {displayDate(imperialYear(year), format)}</button>
              : <span className="today-mark">Сегодня на Земле · {displayDate(imperialYear(year), format)}</span>)}
          </div>
        </div>;
      })}
    </div>
  </div>;
}
