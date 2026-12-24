import { sanitizeVitalPath } from '../web-vitals-reporter';

describe('sanitizeVitalPath', () => {
  it.each([
    ['/login', '/login'],
    ['/match/cmvprb36c0000ybsvjw14ca2u/scoring', '/match/:id/scoring'],
    ['/atletas/550e8400-e29b-41d4-a716-446655440000', '/atletas/:id'],
    ['/dashboard/12345', '/dashboard/:id'],
    ['/convite/abcdef1234567890abcdef1234567890', '/convite/:token'],
  ])('mascara identificadores sensíveis em %s -> %s', (input, expected) => {
    expect(sanitizeVitalPath(input)).toBe(expected);
  });
});
