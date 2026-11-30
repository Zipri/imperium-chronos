import { datasetSchema, type Dataset } from '../validation/schema';

export function createChronology(input: unknown) {
  const parsed = datasetSchema.parse(input);
  const data: Dataset = { ...parsed, events: [...parsed.events].sort((a, b) => a.order - b.order) };
  const eventById = new Map(data.events.map(e => [e.id, e]));
  const sourceById = new Map(data.sources.map(s => [s.id, s]));
  return { data, eventById, sourceById, eventsInEra: (eraId: string) => data.events.filter(e => e.era === eraId) };
}
export type Chronology = ReturnType<typeof createChronology>;

export async function loadChronology(): Promise<Chronology> {
  const { dataset } = await import('./dataset');
  return createChronology(dataset);
}
