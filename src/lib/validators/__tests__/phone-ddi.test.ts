import {
  formatPhone,
  isValidPhone,
  normalizeBrazilianPhoneDigits,
} from '../phone.validator';

describe('phone.validator — normalização de DDI 55 e preservação de DDD 55', () => {
  test.each([
    ['5541992415220', true],
    ['+55 (41) 99241-5220', true],
    ['554133334444', true],
    ['55999998888', true],
    ['5555999998888', true],
    ['55419924152201', false],
  ])('isValidPhone(%s) === %s', (input, expected) => {
    expect(isValidPhone(input)).toBe(expected);
  });

  it('remove DDI 55 apenas de números com 12 ou 13 dígitos', () => {
    expect(normalizeBrazilianPhoneDigits('5541992415220')).toBe('41992415220');
    expect(normalizeBrazilianPhoneDigits('5555999998888')).toBe('55999998888');
    expect(normalizeBrazilianPhoneDigits('55999998888')).toBe('55999998888');
  });

  it('formata telefone com DDI 55 no padrão nacional', () => {
    expect(formatPhone('5541992415220')).toBe('(41) 99241-5220');
  });
});
