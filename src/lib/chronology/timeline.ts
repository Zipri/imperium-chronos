import type { ChronologyEvent, Era, Reference, Source } from '../validation/schema';

import { imperialYear, shortDate } from './dates';
export { imperialYear } from './dates';

export type Zoom = 0 | 1 | 2 | 3;
export type Orientation = 'horizontal' | 'vertical';
export type TimelineNode = { id: string; title: string; subtitle: string; label: string; eventIds: string[]; eraId: string; eraLabel?: string; dateDetail?: string; position: number; kind: 'era' | 'event' | 'date' | 'undated' };
export type TimelineModel = { nodes: TimelineNode[]; extent: number; calendar: boolean; ticks: { position: number; label: string }[] };
export const ZOOM_LABELS = ['Эпохи', 'События', 'Столетия', 'Годы'] as const;
export function eventCount(count: number) {
  const form = new Intl.PluralRules('ru').select(count);
  return `${count} ${form === 'one' ? 'событие' : form === 'few' ? 'события' : 'событий'}`;
}

// No guessed dates: relative order never becomes a numerical historical year.
export function calendarAnchor(event: ChronologyEvent) {
  const d = event.date;
  if (d.point) return { coordinate: d.point.coordinate, boundary: 'event' as const };
  if (d.start) return { coordinate: d.start.coordinate, boundary: 'start' as const };
  if (d.end) return { coordinate: d.end.coordinate, boundary: 'end' as const };
  return null;
}

export function makeTimeline(events: ChronologyEvent[], eras: Era[], zoom: Zoom, orientation: Orientation, { showEraLabels = false } = {}): TimelineModel {
  const gap = orientation === 'horizontal' ? 290 : 230;
  if (zoom === 0) {
    const nodes: TimelineNode[] = eras.flatMap(era => {
      const items = events.filter(e => e.era === era.id);
      return items.length ? [{ id: `era-${era.id}`, title: era.title.ru, subtitle: era.title.en,
        dateDetail: era.dating?.detail, label: era.dating?.label ?? 'Период не установлен', eventIds: items.map(e => e.id),
        eraId: era.id, position: 0, kind: 'era' as const }] : [];
    });
    nodes.forEach((n, i) => { n.position = 170 + i * gap; });
    return { nodes, extent: Math.max(600, nodes.length * gap + 110), calendar: false, ticks: [] as { position: number; label: string }[] };
  }
  if (zoom === 1) {
    const eraTitles = new Map(eras.map(era => [era.id, era.title.ru]));
    const nodes: TimelineNode[] = events.map((e, i) => ({ id: e.id, title: e.title.ru, subtitle: e.title.en,
      eraLabel: showEraLabels && e.era !== events[i - 1]?.era ? eraTitles.get(e.era) : undefined,
      dateDetail: e.date.detail ?? (e.date.type === 'interval' && e.date.duration ? e.date.label : undefined), label: shortDate(e.date), eventIds: [e.id], eraId: e.era, position: 170 + i * gap, kind: 'event' }));
    return { nodes, extent: Math.max(600, nodes.length * gap + 110), calendar: false, ticks: [] as { position: number; label: string }[] };
  }
  const dated = events.flatMap(e => { const anchor = calendarAnchor(e); return anchor ? [{ event: e, ...anchor }] : []; });
  const undated = events.filter(e => !calendarAnchor(e));
  if (!dated.length) return makeTimeline(events, eras, 1, orientation);
  const step = zoom === 2 ? 100 : 1;
  const bucketFor = (coordinate: number) => Math.floor((coordinate - 1) / step) * step + 1;
  const first = bucketFor(Math.min(...dated.map(d => d.coordinate)));
  const last = bucketFor(Math.max(...dated.map(d => d.coordinate)));
  const slots = new Map<number, typeof dated>();
  for (const item of dated) {
    const bucket = bucketFor(item.coordinate);
    slots.set(bucket, [...(slots.get(bucket) ?? []), item]);
  }
  const nodes: TimelineNode[] = [...slots.entries()].sort(([a], [b]) => a - b).map(([bucket, items]) => {
    const label = zoom === 3 ? imperialYear(bucket) : `${imperialYear(bucket || 1)} — ${imperialYear(bucket + 99)}`;
    return { id: `date-${bucket}`, title: items.length === 1 ? items[0].event.title.ru : `${eventCount(items.length)} в периоде`,
      subtitle: items.length === 1 ? items[0].boundary === 'end' ? 'Завершение события' : items[0].boundary === 'start' ? 'Начало события' : items[0].event.title.en : 'Выберите событие в карточке',
      label, eventIds: items.map(i => i.event.id), eraId: items[0].event.era, position: 170 + (bucket - first) / step * gap, kind: 'date' };
  });
  const calendarExtent = (last - first) / step * gap + 340;
  if (undated.length) nodes.push({ id: 'undated', title: 'Без точного года', subtitle: 'Отдельно от календарной шкалы',
    label: eventCount(undated.length), eventIds: undated.map(e => e.id), eraId: undated[0].era,
    position: calendarExtent + 170, kind: 'undated' });
  const ticks = Array.from({ length: (last - first) / step + 1 }, (_, i) => ({ position: 170 + i * gap, label: imperialYear(first + i * step || 1) }));
  return { nodes, extent: Math.max(600, calendarExtent + (undated.length ? gap + 100 : 0)), calendar: true, ticks };
}

export function visibleNodes<T extends { position: number }>(nodes: T[], offset: number, viewportSize: number, overscan = 400) {
  return nodes.filter(n => n.position >= offset - overscan && n.position <= offset + viewportSize + overscan);
}

export function sourceUrl(source: Source, reference: Reference) {
  const url = new URL(source.url);
  if (reference.pdfPage) url.hash = `page=${reference.pdfPage}`;
  return url.href;
}

export const dateTypeLabel = (e: ChronologyEvent) => ({ point: 'Год установлен', interval: 'Период', period: 'Примерный период',
  relative: 'Относительная дата', unknown: 'Дата неизвестна', disputed: 'Спорная датировка' })[e.date.type];
