import metadata from '../../data/metadata.json';
import sources from '../../data/sources.json';

// Adding an era file requires no changes to the UI or this loader.
const files = import.meta.glob<unknown[]>('../../data/events/*.json', { eager: true, import: 'default' });
export const dataset = { ...metadata, sources, events: Object.values(files).flat() };
