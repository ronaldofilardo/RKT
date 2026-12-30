import { describe, expect, it } from '@jest/globals';
import { formatBirthDateDisplay, parseBirthDateInput, validateBirthDateParts } from '../birthdate-mask';

describe('birthdate-mask', () => {
  it.each([
    ['15032010', { display: '15/03/2010', birthDay: '15', birthMonth: '03', birthYear: '2010' }],
    ['2010-03-15', { display: '15/03/2010', birthDay: '15', birthMonth: '03', birthYear: '2010' }],
    ['2006', { display: '2006', birthDay: '', birthMonth: '', birthYear: '2006' }],
    ['', { display: '', birthDay: '', birthMonth: '', birthYear: '' }],
  ])('parseBirthDateInput(%s)', (raw, expected) => {
    expect(parseBirthDateInput(raw)).toEqual(expected);
  });

  it('formatBirthDateDisplay lida com data completa e ano isolado', () => {
    expect(formatBirthDateDisplay('15', '03', '2010')).toBe('15/03/2010');
    expect(formatBirthDateDisplay('', '', '2006')).toBe('2006');
  });

  it.each([
    ['15', '03', '2010', null],
    ['', '', '2006', null],
    ['31', '02', '2010', 'Data de nascimento inválida'],
    ['01', '01', '2099', 'A data de nascimento não pode ser futura'],
    ['15', '03', '', 'Informe DD/MM/AAAA ou apenas o ano (AAAA)'],
  ])('validateBirthDateParts(%s, %s, %s)', (d, m, y, expected) => {
    expect(validateBirthDateParts(d, m, y)).toBe(expected);
  });
});
