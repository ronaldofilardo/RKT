describe('CONTRACT: middleware — contrato de headers esperados (snapshot)', () => {
  it('documenta headers consumidos pelo middleware', () => {
    const contract = {
      tokenSources: ['authorization:Bearer', 'cookie:rkt_access_token'],
      tokenPriority: ['header', 'rkt_access_token'],
      injectedHeaders: ['x-user-id', 'x-user-role'],
      rejectedHeadersOnPublic: ['x-user-id', 'x-user-role'],
      publicRoutes: [
        '/api/auth/login',
        '/api/auth/logout',
        '/login',
        '/matches/locate',
      ],
      bypassRoutes: ['/_next/', '/favicon'],
      protectedMatchers: [
        '/api/:path*',
        '/dashboard/:path*',
        '/admin/:path*',
        '/match/:path*',
        '/matches/:path*',
        '/historico/:path*',
        '/dados-pessoais/:path*',
        '/partidasanotadas/:path*',
        '/partidasaovivo/:path*',
        '/aguardandoanotador/:path*',
        '/atletas/:path*',
      ],
      roleHierarchy: { ADMIN: 2, ANNOTATOR: 1 },
      errorResponses: {
        missingTokenPage: { status: 302, location: '/login' },
        missingTokenApi: { status: 401, code: 'UNAUTHORIZED' },
        invalidTokenPage: { status: 302, location: '/login' },
        invalidTokenApi: { status: 401, code: 'UNAUTHORIZED' },
        adminForbidden: { status: 302, location: '/dashboard' },
      },
    };

    expect(contract).toMatchInlineSnapshot(`
{
  "bypassRoutes": [
    "/_next/",
    "/favicon",
  ],
  "errorResponses": {
    "adminForbidden": {
      "location": "/dashboard",
      "status": 302,
    },
    "invalidTokenApi": {
      "code": "UNAUTHORIZED",
      "status": 401,
    },
    "invalidTokenPage": {
      "location": "/login",
      "status": 302,
    },
    "missingTokenApi": {
      "code": "UNAUTHORIZED",
      "status": 401,
    },
    "missingTokenPage": {
      "location": "/login",
      "status": 302,
    },
  },
  "injectedHeaders": [
    "x-user-id",
    "x-user-role",
  ],
  "protectedMatchers": [
    "/api/:path*",
    "/dashboard/:path*",
    "/admin/:path*",
    "/match/:path*",
    "/matches/:path*",
    "/historico/:path*",
    "/dados-pessoais/:path*",
    "/partidasanotadas/:path*",
    "/partidasaovivo/:path*",
    "/aguardandoanotador/:path*",
    "/atletas/:path*",
  ],
  "publicRoutes": [
    "/api/auth/login",
    "/api/auth/logout",
    "/login",
    "/matches/locate",
  ],
  "rejectedHeadersOnPublic": [
    "x-user-id",
    "x-user-role",
  ],
  "roleHierarchy": {
    "ADMIN": 2,
    "ANNOTATOR": 1,
  },
  "tokenPriority": [
    "header",
    "rkt_access_token",
  ],
  "tokenSources": [
    "authorization:Bearer",
    "cookie:rkt_access_token",
  ],
}
`);
  });
});
