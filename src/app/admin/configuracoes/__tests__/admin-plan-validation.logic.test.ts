import { describe, expect, it } from '@jest/globals';
import {
  validateOptionalQuota,
  validatePlanPrice,
  validatePoolMinAthletes,
  validatePoolMinGames,
} from '../admin-plan-validation.logic';

describe('admin-plan-validation.logic', () => {
  it.each([
    ['R$ 49,90', true, null],
    ['199,99', true, null],
    ['-5', true, 'Informe um valor válido (ex: 49,90)'],
    ['', true, 'Informe o valor'],
    ['', false, null],
  ])('validatePlanPrice(%s, %s)', (raw, required, expected) => {
    expect(validatePlanPrice(raw, required)).toBe(expected);
  });

  it.each([
    ['', null],
    ['0', null],
    ['12', null],
    ['-1', 'Informe um número inteiro >= 0'],
    ['2.5', 'Informe um número inteiro >= 0'],
  ])('validateOptionalQuota(%s)', (raw, expected) => {
    expect(validateOptionalQuota(raw)).toBe(expected);
  });

  it.each([
    ['9', 'Mínimo legal: 10 atletas (LGPD / ECA Digital).'],
    ['10', null],
    ['25', null],
  ])('validatePoolMinAthletes(%s)', (raw, expected) => {
    expect(validatePoolMinAthletes(raw)).toBe(expected);
  });

  it.each([
    ['0', 'Informe ao menos 1 jogo'],
    ['1', null],
    ['10', null],
  ])('validatePoolMinGames(%s)', (raw, expected) => {
    expect(validatePoolMinGames(raw)).toBe(expected);
  });
});
