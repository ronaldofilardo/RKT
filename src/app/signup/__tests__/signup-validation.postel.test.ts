import { describe, expect, it } from '@jest/globals';
import { formatIdentifierInput } from '../signup-validation.logic';

describe('formatIdentifierInput (Postel)', () => {
  it.each([
    [' 123.456.789-00 ', '123.456.789-00'],
    ['123 456 789 00', '123.456.789-00'],
    ['', ''],
    ['   ', '   '],
    ['atleta@rkt.com', 'atleta@rkt.com'],
  ])('formata %s para %s', (input, expected) => {
    expect(formatIdentifierInput(input)).toBe(expected);
  });
});
