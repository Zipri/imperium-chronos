import { expect, it } from 'vitest';
import { readOrientation } from './useOrientation';
it('uses a saved valid orientation on both mobile and desktop', () => {
  expect(readOrientation({ getItem: () => 'horizontal' }, true)).toBe('horizontal');
  expect(readOrientation({ getItem: () => 'vertical' }, false)).toBe('vertical');
});
it('handles blocked or corrupted browser storage', () => {
  expect(readOrientation({ getItem: () => { throw new Error('Blocked'); } }, true)).toBe('vertical');
  expect(readOrientation({ getItem: () => 'invalid' }, false)).toBe('horizontal');
});
