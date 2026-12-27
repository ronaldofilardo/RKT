export const MOCK_TOKEN = 'mock-jwt-token-123';
export const MATCH_ID = 'match-123';
export const SESSION_ID = 'session-456';

export const mockSessionStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};

export function installAnnotationSessionGlobals() {
  global.fetch = jest.fn();
  Object.defineProperty(global, 'sessionStorage', {
    value: mockSessionStorage,
    writable: true,
  });
}

export function loadAnnotationSessionModule() {
  let serviceModule: any;
  jest.isolateModules(() => {
    serviceModule = require('../annotationSessionService');
  });
  return serviceModule;
}

export function mockFetchJsonOk(data: unknown = {}) {
  (global.fetch as jest.Mock).mockResolvedValue({
    ok: true,
    json: async () => ({ data }),
  });
}

export function mockFetchStatus(status: number) {
  (global.fetch as jest.Mock).mockResolvedValue({ ok: false, status });
}
