import { NextRequest } from 'next/server';
import { parsePointRequestBody } from '../route-parse.logic';

describe('parsePointRequestBody — corpo vazio e JSON inválido', () => {
  it('retorna 400 EMPTY_BODY quando o corpo está vazio', async () => {
    const req = new NextRequest('http://localhost/api/matches/m1/point', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '',
    });
    const res = await parsePointRequestBody(req);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.response.status).toBe(400);
      expect(await res.response.json()).toEqual({
        error: 'EMPTY_BODY',
        message: 'Request body is empty',
      });
    }
  });

  it('retorna 400 INVALID_BODY quando o JSON é malformado', async () => {
    const req = new NextRequest('http://localhost/api/matches/m1/point', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid',
    });
    const res = await parsePointRequestBody(req);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.response.status).toBe(400);
      expect(await res.response.json()).toEqual({
        error: 'INVALID_BODY',
        message: 'Request body must be valid JSON',
      });
    }
  });
});
