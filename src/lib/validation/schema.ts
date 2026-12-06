import { coordinate } from '../chronology/dates';
import { z } from 'zod';

const text = z.string().trim().min(1);
const id = text.regex(/^[a-z0-9_-]+$/);
const title = z.object({ ru: text, en: text });
const point = z.object({
  millennium: z.number().int().positive(),
  yearWithinMillennium: z.number().int().min(0).max(999),
  partOfYear: z.enum(['early', 'middle', 'late', 'early_to_middle']).nullable(),
  coordinate: z.number().int(),
}).refine(p => p.coordinate === coordinate(p.millennium, p.yearWithinMillennium), 'Неверная координата имперского года');

export const dateSchema = z.object({
  type: z.enum(['point', 'interval', 'period', 'relative', 'unknown', 'disputed']),
  label: text, axis: text.optional(), detail: text.optional(),
  precision: text,
  point: point.nullable(),
  start: point.nullable(),
  end: point.nullable(),
  period: z.object({
    fromMillennium: z.number().int().positive(), toMillennium: z.number().int().positive(),
    part: text.nullable(), meaning: z.enum(['occurrence_window', 'approximate_extent']),
  }).nullable(),
  relative: z.object({
    anchorEventId: id.nullable(), anchorContext: text.nullable(),
    relation: z.enum(['before', 'after', 'during', 'within', 'after_or_concurrent']),
    offsetYears: z.number().nonnegative().nullable(), approximate: z.boolean(),
  }).nullable(),
  duration: z.object({ years: z.number().positive(), precision: text }).nullable(),
  status: text, note: text.nullable(),
  claims: z.array(z.object({ sourceId: id, label: text, status: text, endYear: z.number().int().positive().optional(), year: z.number().int().positive().optional() })),
}).superRefine((d, ctx) => {
  const fail = (message: string) => ctx.addIssue({ code: 'custom', message });
  const presence = [d.point !== null, d.start !== null || d.end !== null, d.period !== null, d.relative !== null];
  const expected = ['point', 'interval', 'period', 'relative'].indexOf(d.type);
  if (presence.some((v, i) => v !== (i === expected))) fail('Тип датировки не соответствует заполненным полям');
  if (d.start && d.end && d.start.coordinate > d.end.coordinate) fail('Начало диапазона позже конца');
  if (d.period && d.period.fromMillennium > d.period.toMillennium) fail('Некорректный диапазон тысячелетий');
  if (d.relative && Number(d.relative.anchorEventId !== null) + Number(d.relative.anchorContext !== null) !== 1) fail('Нужен ровно один относительный ориентир');
  if (d.type === 'disputed' && !d.claims.length) fail('Для спорной даты нужны версии источников');
});

export const sourceSchema = z.object({
  id, title: text, publisher: text, url: z.url().refine(v => new URL(v).protocol === 'https:', 'Источник должен использовать HTTPS'),
  type: text, authority: text, linkType: z.enum(['public_evidence', 'edition_listing']),
  publishedAt: z.iso.date().nullable().optional(), publicationYear: z.number().int().optional(),
  author: text.optional(), edition: text.optional(), editorialCaution: text.optional(), aliases: z.array(id).optional(),
  access: z.object({ checkedAt: z.iso.date(), status: z.enum(['content_retrieved', 'direct_fetch_blocked']), method: text,
    scope: text.optional(), httpStatus: z.number().optional(), contentSha256: text.optional() }),
});
export const referenceSchema = z.object({
  sourceId: id, locator: text,
  supports: z.array(z.enum(['fact', 'date', 'sequence', 'context', 'date_context', 'date_claim', 'date_constraint', 'duration'])).min(1),
  note: text.optional(), pdfPage: z.number().int().positive().optional(),
});
export const eventSchema = z.object({
  id, order: z.number().int().positive(), kind: z.enum(['event', 'period', 'campaign']),
  title, description: z.object({ ru: text }), era: id, date: dateSchema,
  references: z.array(referenceSchema).min(1), sourceIds: z.array(id).min(1),
  verification: z.object({ fact: text, date: text, reviewedAt: z.iso.date() }),
});
export const datasetSchema = z.object({
  schemaVersion: z.literal('2.0.0'), datasetVersion: text, researchAsOf: z.iso.date(), readerNotice: text,
  originOfUniverse: z.object({ displayLabel: text, date: text, timelineTreatment: text, isHistoricalEventInDataset: z.literal(false) }),
  eras: z.array(z.object({ id, title, dating: z.object({ label: text, detail: text.optional(), evidenceEvents: z.array(id).min(1) }).optional() })).min(1),
  dateModel: z.object({ relativeContexts: z.record(z.string(), text) }).passthrough(),
  events: z.array(eventSchema).min(1), sources: z.array(sourceSchema).min(1),
}).passthrough().superRefine((data, ctx) => {
  const fail = (message: string) => ctx.addIssue({ code: 'custom', message });
  function unique(values: (string | number)[], label: string) {
    if (new Set(values).size !== values.length) fail(`Повторяющиеся ${label}`);
  }
  unique(data.events.map(e => e.id), 'ID событий');
  unique(data.events.map(e => e.order), 'порядковые номера событий');
  unique(data.sources.map(s => s.id), 'ID источников');
  unique(data.eras.map(e => e.id), 'ID эпох');
  const sources = new Set(data.sources.map(s => s.id));
  const events = new Set(data.events.map(e => e.id));
  const eras = new Set(data.eras.map(e => e.id));
  for (const era of data.eras) {
    for (const eventId of era.dating?.evidenceEvents ?? []) {
      if (!data.events.some(event => event.id === eventId && event.era === era.id)) fail(`${era.id}: неверный источник датировки эпохи`);
    }
  }
  for (const event of data.events) {
    if (!eras.has(event.era)) fail(`${event.id}: неизвестная эпоха`);
    unique(event.sourceIds, `источники ${event.id}`);
    const referenced = new Set(event.references.map(r => r.sourceId));
    if (event.sourceIds.length !== referenced.size || event.sourceIds.some(s => !referenced.has(s))) fail(`${event.id}: sourceIds не соответствует references`);
    for (const source of [...event.sourceIds, ...event.date.claims.map(c => c.sourceId)]) {
      if (!sources.has(source)) fail(`${event.id}: неизвестный источник ${source}`);
    }
    if (event.verification.date !== event.date.status) fail(`${event.id}: статус проверки даты не согласован`);
    const relative = event.date.relative;
    if (relative?.anchorEventId && (!events.has(relative.anchorEventId) || relative.anchorEventId === event.id)) fail(`${event.id}: неверный относительный ориентир`);
    if (relative?.anchorContext && !(relative.anchorContext in data.dateModel.relativeContexts)) fail(`${event.id}: неизвестный контекст даты`);
  }
});

export type ChronologyEvent = z.infer<typeof eventSchema>;
export type Source = z.infer<typeof sourceSchema>;
export type Reference = z.infer<typeof referenceSchema>;
export type Dataset = z.infer<typeof datasetSchema>;
export type Era = Dataset['eras'][number];
