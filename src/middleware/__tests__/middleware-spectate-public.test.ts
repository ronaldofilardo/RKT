import { PUBLIC_ROUTES } from '../../middleware-public-routes.data';

describe('PUBLIC_ROUTES — fluxo de espectador convidado', () => {
  it('inclui /api/spectate para permitir acesso de convidados sem cookie de sessão', () => {
    expect(PUBLIC_ROUTES).toContain('/api/spectate');
  });
});
