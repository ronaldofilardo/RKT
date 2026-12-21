/**
 * Rotas públicas que ignoram autenticação no middleware (sem exigir cookie de sessão).
 */
export const PUBLIC_ROUTES = [
  '/api/health',
  '/api/public/plans',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/auth/signup',
  '/api/auth/signup-gestor',
  '/api/auth/forgot',
  '/api/auth/reset-password',
  '/api/guardians/invites',
  '/api/coach-invitations',
  '/api/spectate',
  '/api/webhooks',
  '/login',
  '/signup',
  '/forgot',
  '/matches/locate',
  '/matches/convite',
  '/matches/acompanhar',
  '/responsavel/convite',
  '/responsavel/aviso-ativacao',
  '/ativar-conta',
  '/termos',
  '/privacidade',
] as const;
