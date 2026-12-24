import { describe, expect, it } from 'vitest';
import { formatKsh, readKsh, toInput } from '../../client/src/lib/money.js';

describe('Kenyan Shillings', () => {
  it.each([
    [0, 'KSh 0'],
    [5, 'KSh 0.05'],
    [125050, 'KSh 1,250.50'],
    [100000, 'KSh 1,000'],
    [123456789012, 'KSh 1,234,567,890.12'],
    [-125050, '−KSh 1,250.50'],
  ])('shows %i cents as %s', (cents, text) => {
    expect(formatKsh(cents)).toBe(text);
  });

  it.each([
    ['1250.50', 125050],
    ['1,250.5', 125050],
    ['KSh 1,250', 125000],
    [' 0.29 ', 29], // 0.29 * 100 is 28.999… as a decimal
    ['1234567890.12', 123456789012],
    ['-500', -50000],
  ])('reads "%s"', (text, cents) => {
    expect(readKsh(text)).toBe(cents);
  });

  it.each(['', 'abc', '1.234', '1,25', '1 250', '.', '1e5', '--5'])('refuses "%s"', (text) => {
    expect(readKsh(text)).toBeNull();
  });

  it('fills an input with text that reads back the same', () => {
    for (const cents of [0, 1, 99, 100, 125050, -125050]) {
      expect(readKsh(toInput(cents))).toBe(cents);
    }
  });
});
