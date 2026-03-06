import { expect, test } from 'bun:test';
import { yep, STATE } from './figquery'

test('yep', () => {
  expect(yep(STATE.Bar, 'testing')).toBe('[2]: testing');
});
