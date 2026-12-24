jest.mock('@/lib/session-version.logic', () => ({
  isSessionCurrent: jest.fn().mockResolvedValue(true),
}));

jest.mock('@/services/adminService', () => ({
  updateUser: jest.fn(),
  deleteUser: jest.fn(),
}));

jest.mock('@/services/accessService', () => ({
  getActor: jest.fn(),
}));

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}));

import { NextRequest } from 'next/server';
import { updateUser, deleteUser } from '@/services/adminService';
import { getActor } from '@/services/accessService';
import { makeAuthHeaders } from '@/test-helpers/auth';

const mockUpdateUser = updateUser as jest.MockedFunction<typeof updateUser>;
const mockDeleteUser = deleteUser as jest.MockedFunction<typeof deleteUser>;
const mockGetActor = getActor as jest.MockedFunction<typeof getActor>;

let ADMIN_HEADERS: Record<string, string> = {};
let ANNOTATOR_HEADERS: Record<string, string> = {};

beforeAll(async () => {
  ADMIN_HEADERS = await makeAuthHeaders('user-admin', 'ADMIN');
  ANNOTATOR_HEADERS = await makeAuthHeaders('user-ath', 'ANNOTATOR');
});

beforeEach(() => {
  jest.clearAllMocks();
  mockGetActor.mockImplementation((userId: string) => {
    if (userId === 'user-admin') {
      return Promise.resolve({
        userId: 'user-admin',
        isActive: true,
        canOperate: true,
        memberships: [{ kind: 'PLATAFORMA', preset: 'ADMIN', ctId: null, status: 'ACTIVE' }],
        athletePlayerId: null,
        athleteCtIds: [],
        guardianOfPlayerIds: [],
        followedPlayerIds: [],
      });
    }
    return Promise.resolve({
      userId: 'user-ath',
      isActive: true,
      canOperate: true,
      memberships: [],
      athletePlayerId: null,
      athleteCtIds: [],
      guardianOfPlayerIds: [],
      followedPlayerIds: [],
    });
  });
});

describe('Admin User [id] API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('PATCH /api/admin/users/[id]', () => {
    it('deve exigir role ADMIN', async () => {
      const { PATCH } = await import('../route');
      const req = new NextRequest('http://localhost:3000/api/admin/users/u1', {
        method: 'PATCH',
        body: JSON.stringify({ name: 'Edit' }),
        headers: { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
      });
      const res = await PATCH(req, { params: Promise.resolve({ id: 'u1' }) });
      expect(res.status).toBe(403);
    });

    it('deve validar role se enviada', async () => {
      const { PATCH } = await import('../route');
      const req = new NextRequest('http://localhost:3000/api/admin/users/u1', {
        method: 'PATCH',
        body: JSON.stringify({ role: 'INVALID' }),
        headers: { 'Content-Type': 'application/json', ...ADMIN_HEADERS },
      });
      const res = await PATCH(req, { params: Promise.resolve({ id: 'u1' }) });
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.error).toBe('VALIDATION_ERROR');
    });

    it('deve retornar 404 se usuário não encontrado', async () => {
      mockUpdateUser.mockResolvedValue({ error: 'USER_NOT_FOUND' });

      const { PATCH } = await import('../route');
      const req = new NextRequest('http://localhost:3000/api/admin/users/not-found', {
        method: 'PATCH',
        body: JSON.stringify({ name: 'Edit' }),
        headers: { 'Content-Type': 'application/json', ...ADMIN_HEADERS },
      });
      const res = await PATCH(req, { params: Promise.resolve({ id: 'not-found' }) });
      expect(res.status).toBe(404);
    });

    it('deve retornar 500 para erro desconhecido', async () => {
      mockUpdateUser.mockResolvedValue({ error: 'SOME_UNKNOWN_ERROR' });

      const { PATCH } = await import('../route');
      const req = new NextRequest('http://localhost:3000/api/admin/users/u1', {
        method: 'PATCH',
        body: JSON.stringify({ name: 'Edit' }),
        headers: { 'Content-Type': 'application/json', ...ADMIN_HEADERS },
      });
      const res = await PATCH(req, { params: Promise.resolve({ id: 'u1' }) });
      expect(res.status).toBe(500);
    });

    it('deve atualizar usuário com sucesso', async () => {
      mockUpdateUser.mockResolvedValue({ id: 'u1', name: 'Editado', email: 'a@b.com', role: 'ANNOTATOR', club: null });

      const { PATCH } = await import('../route');
      const req = new NextRequest('http://localhost:3000/api/admin/users/u1', {
        method: 'PATCH',
        body: JSON.stringify({ name: 'Editado', role: 'ANNOTATOR' }),
        headers: { 'Content-Type': 'application/json', ...ADMIN_HEADERS },
      });
      const res = await PATCH(req, { params: Promise.resolve({ id: 'u1' }) });
      const data = await res.json();
      expect(data.name).toBe('Editado');
      expect(mockUpdateUser).toHaveBeenCalledWith('u1', { name: 'Editado', role: 'ANNOTATOR' });
    });

    it('deve retornar 500 em caso de erro inesperado', async () => {
      mockUpdateUser.mockRejectedValue(new Error('DB Error'));

      const { PATCH } = await import('../route');
      const req = new NextRequest('http://localhost:3000/api/admin/users/u1', {
        method: 'PATCH',
        body: JSON.stringify({ name: 'Edit' }),
        headers: { 'Content-Type': 'application/json', ...ADMIN_HEADERS },
      });
      const res = await PATCH(req, { params: Promise.resolve({ id: 'u1' }) });
      expect(res.status).toBe(500);
    });

    it('deve retornar 403 FORBIDDEN se tentar alterar e-mail mesmo sendo ADMIN', async () => {
      const { PATCH } = await import('../route');
      const req = new NextRequest('http://localhost:3000/api/admin/users/u1', {
        method: 'PATCH',
        body: JSON.stringify({ email: 'novo@rkt.com' }),
        headers: { 'Content-Type': 'application/json', ...ADMIN_HEADERS },
      });
      const res = await PATCH(req, { params: Promise.resolve({ id: 'u1' }) });
      expect(res.status).toBe(403);
      expect(mockUpdateUser).not.toHaveBeenCalled();
    });

    it('deve retornar 409 CONFLICT quando updateUser retorna DUPLICATE_ENTRY', async () => {
      mockUpdateUser.mockResolvedValue({ error: 'DUPLICATE_ENTRY' });

      const { PATCH } = await import('../route');
      const req = new NextRequest('http://localhost:3000/api/admin/users/u1', {
        method: 'PATCH',
        body: JSON.stringify({ cpf: '12345678901' }),
        headers: { 'Content-Type': 'application/json', ...ADMIN_HEADERS },
      });
      const res = await PATCH(req, { params: Promise.resolve({ id: 'u1' }) });
      expect(res.status).toBe(409);
    });
  });

  describe('DELETE /api/admin/users/[id]', () => {
    it('deve exigir role ADMIN', async () => {
      const { DELETE } = await import('../route');
      const req = new NextRequest('http://localhost:3000/api/admin/users/u1', {
        method: 'DELETE',
        headers: ANNOTATOR_HEADERS,
      });
      const res = await DELETE(req, { params: Promise.resolve({ id: 'u1' }) });
      expect(res.status).toBe(403);
    });

    it('deve retornar 404 se usuário não encontrado', async () => {
      mockDeleteUser.mockResolvedValue({ error: 'USER_NOT_FOUND' });

      const { DELETE } = await import('../route');
      const req = new NextRequest('http://localhost:3000/api/admin/users/not-found', {
        method: 'DELETE',
        headers: ADMIN_HEADERS,
      });
      const res = await DELETE(req, { params: Promise.resolve({ id: 'not-found' }) });
      expect(res.status).toBe(404);
    });

    it('deve retornar 500 para erro desconhecido', async () => {
      mockDeleteUser.mockResolvedValue({ error: 'SOME_UNKNOWN_ERROR' });

      const { DELETE } = await import('../route');
      const req = new NextRequest('http://localhost:3000/api/admin/users/u1', {
        method: 'DELETE',
        headers: ADMIN_HEADERS,
      });
      const res = await DELETE(req, { params: Promise.resolve({ id: 'u1' }) });
      expect(res.status).toBe(500);
    });

    it('deve deletar usuário com sucesso', async () => {
      mockDeleteUser.mockResolvedValue({ success: true });

      const { DELETE } = await import('../route');
      const req = new NextRequest('http://localhost:3000/api/admin/users/u1', {
        method: 'DELETE',
        headers: ADMIN_HEADERS,
      });
      const res = await DELETE(req, { params: Promise.resolve({ id: 'u1' }) });
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(mockDeleteUser).toHaveBeenCalledWith('u1');
    });

    it('deve retornar 500 em caso de erro inesperado', async () => {
      mockDeleteUser.mockRejectedValue(new Error('DB Error'));

      const { DELETE } = await import('../route');
      const req = new NextRequest('http://localhost:3000/api/admin/users/u1', {
        method: 'DELETE',
        headers: ADMIN_HEADERS,
      });
      const res = await DELETE(req, { params: Promise.resolve({ id: 'u1' }) });
      expect(res.status).toBe(500);
    });
  });
});
