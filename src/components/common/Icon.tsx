type Name = 'search' | 'first' | 'last' | 'settings' | 'plus' | 'minus' | 'chevron-left' | 'chevron-right' | 'close' | 'horizontal' | 'vertical' | 'clock' | 'book' | 'layers' | 'compass';
const paths: Record<Name, string> = {
  search: 'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  first: 'M5 5v14m12-13-6 6 6 6', last: 'M19 5v14M7 6l6 6-6 6',
  settings: 'M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1 1-3Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
  'chevron-left': 'm14 6-6 6 6 6', 'chevron-right': 'm10 6 6 6-6 6',
  close: 'm6 6 12 12M6 18 18 6', horizontal: 'M3 12h18M6 8v8M12 8v8M18 8v8',
  vertical: 'M12 3v18M8 6h8M8 12h8M8 18h8',
  clock: 'M12 8v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  book: 'M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3V4Zm9 2v15',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM15.5 8.5l-2 5-5 2 2-5 5-2Z',
  layers: 'm12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
};
export function Icon({ name, size = 20 }: { name: Name; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
