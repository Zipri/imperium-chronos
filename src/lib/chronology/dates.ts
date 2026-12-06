type DateFormat = 'imperial' | 'earth';
export type { DateFormat };

export function imperialYear(year: number) {
  return `${String(year % 1000).padStart(3, '0')}.M${Math.ceil(year / 1000)}`;
}

export function earthYear(year: number) {
  return year < 10000 ? String(year) : new Intl.NumberFormat('ru-RU').format(year);
}

export function coordinate(millennium: number, within: number) {
  return (millennium - 1) * 1000 + (within || 1000);
}

// Expand only calendar tokens. Edition numbers, PDF pages and durations are prose.
export function displayDate(label: string, format: DateFormat) {
  if (format === 'imperial') return label;
  return label
    .replace(/(?:(\d{3})(\s*(?:[–—-]|или)\s*))?(\d{3})\.M(\d+)/g,
      (_, first: string | undefined, join: string, last: string, m: string) => {
        const year = (value: string) => earthYear(coordinate(Number(m), Number(value)));
        return first ? year(first) + join + year(last) : year(last);
      })
    .replace(/M(\d+)\s*[–—-]\s*M(\d+)/g, (_, a, b) => earthYear(coordinate(+a, 1)) + '–' + earthYear(coordinate(+b, 0)))
    .replace(/M(\d+)/g, (_, m) => `(${earthYear(coordinate(+m, 1))}–${earthYear(coordinate(+m, 0))})`);
}

import type { ChronologyEvent } from '../validation/schema';
type EventDate = ChronologyEvent['date'];
function pointLabel(point: NonNullable<EventDate['point']>) {
  const part = { early: 'Начало', middle: 'Середина', late: 'Конец', early_to_middle: 'Начало — середина' };
  const year = imperialYear(point.coordinate);
  return point.partOfYear ? part[point.partOfYear] + ' ' + year : year;
}

export function shortDate(date: EventDate) {
  if (date.axis) return date.axis;
  if (date.point) return pointLabel(date.point);
  if (date.start && date.end) return pointLabel(date.start) + ' — ' + pointLabel(date.end);
  if (date.end) return 'До ' + pointLabel(date.end).replace('Середина ', 'середины ').replace('Конец ', 'конца ').replace('Начало ', 'начала ');
  if (date.start) return 'С ' + pointLabel(date.start).replace('Середина ', 'середины ').replace('Конец ', 'конца ').replace('Начало ', 'начала ');
  const claims = date.claims.filter(c => c.endYear !== undefined);
  if (date.type === 'disputed' && claims.length > 1) {
    return 'Завершение · ' + claims.map(c => imperialYear(c.endYear!)).join(' или ');
  }
  if (date.period && date.period.fromMillennium !== date.period.toMillennium && date.period.meaning === 'approximate_extent' && !date.period.part && date.label.startsWith('Приблизительно')) {
    return `M${date.period.fromMillennium}–M${date.period.toMillennium}*`;
  }
  return date.label;
}
