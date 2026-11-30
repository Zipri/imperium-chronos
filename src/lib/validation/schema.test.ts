import { describe, it, expect } from 'vitest';
import { readData } from '../../../scripts/read-data';
import { datasetSchema, type Dataset } from './schema';
const fresh = () => structuredClone(readData()) as Dataset;

describe('chronology validation', () => {
  it('accepts the reviewed 46-event dataset', () => {
    const data = datasetSchema.parse(fresh());
    expect(data.events).toHaveLength(46);
    expect(data.sources).toHaveLength(30);
  });
  it('rejects duplicate stable IDs', () => {
    const data = fresh(); data.events[1].id = data.events[0].id;
    expect(datasetSchema.safeParse(data).success).toBe(false);
  });
  it('rejects broken source and era links', () => {
    const data = fresh(); data.events[0].sourceIds = ['missing'];
    expect(datasetSchema.safeParse(data).success).toBe(false);
    const other = fresh(); other.events[0].era = 'missing';
    expect(datasetSchema.safeParse(other).success).toBe(false);
  });
  it('rejects reversed date ranges and invented coordinates', () => {
    const data = fresh(); const event = data.events.find(e => e.id === 'second-tyrannic-war')!;
    [event.date.start, event.date.end] = [event.date.end, event.date.start];
    expect(datasetSchema.safeParse(data).success).toBe(false);
    const other = fresh(); other.events.find(e => e.date.point)!.date.point!.coordinate = 1;
    expect(datasetSchema.safeParse(other).success).toBe(false);
  });
  it('rejects contradictory date shape, missing descriptions and unsafe links', () => {
    const data = fresh(); data.events[0].date.type = 'point';
    expect(datasetSchema.safeParse(data).success).toBe(false);
    const other = fresh(); other.events[0].description.ru = '';
    expect(datasetSchema.safeParse(other).success).toBe(false);
    const third = fresh(); third.sources[0].url = 'javascript:alert(1)';
    expect(datasetSchema.safeParse(third).success).toBe(false);
  });
  it('rejects missing relative anchors without treating equivalent before/after references as a cycle', () => {
    const data = fresh(); data.events.find(e => e.date.relative?.anchorEventId)!.date.relative!.anchorEventId = 'missing';
    expect(datasetSchema.safeParse(data).success).toBe(false);
    expect(datasetSchema.safeParse(fresh()).success).toBe(true);
  });
});
