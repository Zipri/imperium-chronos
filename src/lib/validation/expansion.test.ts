import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readData } from '../../../scripts/read-data';
import { calendarAnchor } from '../chronology/timeline';
import { datasetSchema } from './schema';

const snapshot = (version: string) => JSON.parse(readFileSync(new URL(
  `../../../docs/Imperium_Chronos_Chronology_MVP_v${version}.json`, import.meta.url,
), 'utf8'));
const data = datasetSchema.parse(snapshot('0.3'));
const current = datasetSchema.parse(readData());

it('publishes the expanded chronology with 18 primarch reunions and preserves every earlier event ID', () => {
  expect(current.events.filter(e => e.id.startsWith('reunion-'))).toHaveLength(18);
  expect(current.events.map(e => e.id)).toEqual(expect.arrayContaining(data.events.map(e => e.id)));
  expect({ ...current, events: [...current.events].sort((a, b) => a.order - b.order) }).toEqual(datasetSchema.parse(snapshot('0.4')));
});

describe('chronology expansion release', () => {
  it('preserves the original 46 records and keeps the published JSON in sync', () => {
    const original = datasetSchema.parse(snapshot('0.2'));
    for (const event of original.events) {
      expect(data.events.find(e => e.id === event.id)).toMatchObject(event);
    }
    expect({ ...data, events: [...data.events].sort((a, b) => a.order - b.order) })
      .toEqual(datasetSchema.parse(snapshot('0.3')));
  });

  it('keeps unresolved candidates out and gives every added fact accessible evidence', () => {
    const originalIds = new Set(snapshot('0.2').events.map((e: { id: string }) => e.id));
    const added = data.events.filter(e => !originalIds.has(e.id));
    expect(added).toHaveLength(27);
    for (const event of added) {
      expect(event.references.some(r => r.supports.includes('fact') && data.sources.some(s =>
        s.id === r.sourceId && s.linkType === 'public_evidence' && s.access.status === 'content_retrieved',
      ))).toBe(true);
    }
    for (const id of ['men-of-iron-revolt', 'the-beheading', 'nova-terra-interregnum']) {
      expect(data.events.some(e => e.id === id)).toBe(false);
    }
  });

  it('distinguishes an explicit founding year from contested boundaries and a duration', () => {
    const event = (id: string) => data.events.find(e => e.id === id)!;
    expect(calendarAnchor(event('imperium-secundus'))).toEqual({ coordinate: 30010, boundary: 'event' });
    expect(event('imperium-secundus').references[0].pdfPage).toBe(6);
    expect(event('shadow-crusade-ruinstorm').date.type).toBe('disputed');
    expect(event('shadow-crusade-ruinstorm').date.claims).toHaveLength(2);
    expect(event('siege-of-vraks').date.duration?.years).toBe(17);
    for (const id of ['shadow-crusade-ruinstorm', 'siege-of-vraks', 'krieg-civil-war', 'arks-of-omen']) {
      expect(calendarAnchor(event(id))).toBeNull();
    }
  });
});
