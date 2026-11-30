import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const directory = fileURLToPath(new URL('../src/data/', import.meta.url));
const read = (file: string) => JSON.parse(readFileSync(join(directory, file), 'utf8'));
export function readData() {
  return { ...read('metadata.json'), sources: read('sources.json'),
    events: readdirSync(join(directory, 'events')).filter(f => f.endsWith('.json')).flatMap(f => read(`events/${f}`)) };
}
