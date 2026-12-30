import { describe, expect, it } from '@jest/globals';
import { normalizeSearchText, parseBrlCurrency } from '../postel';

describe('normalizeSearchText', () => {
  it.each([
    ['  João   Silva  ', 'joao silva'],
    ['Academia Tênis São Paulo', 'academia tenis sao paulo'],
    ['', ''],
  ])('normaliza %s para %s', (input, expected) => {
    expect(normalizeSearchText(input)).toBe(expected);
  });
});

describe('parseBrlCurrency', () => {
  it.each([
    ['R$ 49,90', 49.9],
    ['1.234,56', 1234.56],
    ['49.90', 49.9],
    ['   ', null],
    ['', null],
    ['abc', null],
  ])('converte %s para %s', (input, expected) => {
    expect(parseBrlCurrency(input)).toBe(expected);
  });
});
