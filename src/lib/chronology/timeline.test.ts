import { describe, it, expect } from 'vitest';
import { readData } from '../../../scripts/read-data';
import { createChronology } from '../data/repository';
import { calendarAnchor, imperialYear, makeTimeline, sourceUrl, visibleNodes } from './timeline';
import { coordinate, displayDate } from './dates';

it('round trips the adopted millennium boundary and preserves disputed alternatives', () => {
  for (const [year, value] of [[2999, '999.M3'], [3000, '000.M3'], [3001, '001.M4']] as const) {
    expect(imperialYear(year)).toBe(value);
    expect(displayDate(value, 'earth')).toBe(String(year));
  }
  expect(coordinate(3, 0)).toBe(3000);
  expect(displayDate('008 или 009.M31', 'earth').replace(/\s/g, '')).toBe('30008или30009');
});
const repo = createChronology(readData());
describe('historical coordinates and navigation', () => {
  it('never turns approximate or relative dates into absolute years', () => {
    for (const e of repo.data.events.filter(e => ['relative', 'period', 'disputed'].includes(e.date.type))) expect(calendarAnchor(e)).toBeNull();
    expect(calendarAnchor(repo.eventById.get('burning-prospero')!)).toEqual({ coordinate: 30004, boundary: 'event' });
    expect(imperialYear(30014)).toBe('014.M31');
  });
  it('marks a known endpoint as the end, not the start of a war', () => {
    expect(calendarAnchor(repo.eventById.get('siege-of-terra')!)).toEqual({ coordinate: 30014, boundary: 'end' });
  });
  it('keeps every event accessible at every scale, grouping unknown years separately', () => {
    const events = repo.eventsInEra('m31');
    for (const zoom of [0, 1, 2, 3] as const) {
      const model = makeTimeline(events, repo.data.eras, zoom, 'horizontal');
      expect(model.nodes.flatMap(n => n.eventIds).sort()).toEqual(events.map(e => e.id).sort());
      if (zoom >= 2) expect(model.nodes.some(n => n.kind === 'undated')).toBe(true);
    }
  });
  it('places exact years proportionally and groups simultaneous events', () => {
    const model = makeTimeline(repo.eventsInEra('m31'), repo.data.eras, 3, 'horizontal');
    const a = model.nodes.find(n => n.id === 'date-30004')!;
    const b = model.nodes.find(n => n.id === 'date-30007')!;
    expect(b.position - a.position).toBe(3 * 290);
    expect(model.nodes.find(n => n.id === 'date-30014')!.eventIds.length).toBeGreaterThan(1);
  });
  it('does not lose records when more events are added and only renders the visible window', () => {
    const many = Array.from({ length: 10000 }, (_, i) => ({ ...repo.data.events[0], id: `event-${i}`, order: i + 1 }));
    const model = makeTimeline(many, repo.data.eras, 1, 'horizontal');
    expect(model.nodes).toHaveLength(10000);
    expect(visibleNodes(model.nodes, 0, 1200).length).toBeLessThan(10);
    expect(visibleNodes(model.nodes, model.extent - 1000, 1200).at(-1)?.eventIds).toEqual(['event-9999']);
  });
  it('links directly to the cited page of an official PDF', () => {
    const reference = repo.eventById.get('burning-prospero')!.references[0];
    expect(sourceUrl(repo.sourceById.get(reference.sourceId)!, reference)).toMatch(/#page=7$/);
  });
});

it('labels era changes in reading order before virtualizing the continuous timeline', () => {
  const { events, eras } = repo.data;
  const { nodes } = makeTimeline(events, eras, 1, 'vertical', { showEraLabels: true });
  expect(nodes.map(node => node.id)).toEqual(events.map(event => event.id));
  for (const [index, node] of nodes.entries()) {
    const startsGroup = node.eraId !== nodes[index - 1]?.eraId;
    expect(node.eraLabel).toBe(startsGroup ? eras.find(era => era.id === node.eraId)!.title.ru : undefined);
  }
  expect(visibleNodes(nodes, nodes[2].position, 240, 0)[0].eraLabel).toBeUndefined();
});
