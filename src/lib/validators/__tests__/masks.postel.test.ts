import { describe, expect, it } from '@jest/globals';
import { maskPhone } from '../masks';

describe('maskPhone (Postel / DDI + DDD 55)', () => {
  it.each([
    ['+55 (11) 99999-8888', '(11) 99999-8888'],
    ['5511999998888', '(11) 99999-8888'],
    ['+55 (55) 99999-8888', '(55) 99999-8888'],
    ['(55) 99999-88889', '(55) 99999-8888'],
    ['1133334444', '(11) 3333-4444'],
    ['11999998888', '(11) 99999-8888'],
    ['+551133334444', '(11) 3333-4444'],
    ['551133334444', '(11) 3333-4444'],
  ])('normaliza %s para %s', (input, expected) => {
    expect(maskPhone(input)).toBe(expected);
  });
});
