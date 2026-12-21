const mockFindUnique = jest.fn();
const mockUpdate = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
      update: (...args: unknown[]) => mockUpdate(...args),
    },
  },
}));

import { resolveValidUserCpf } from '../create-session/checkout-cpf.logic';

describe('resolveValidUserCpf', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna CPF existente limpo quando válido', async () => {
    const result = await resolveValidUserCpf('u-1', '158.171.729-68');
    expect(result).toBe('15817172968');
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('lança CPF_REQUIRED quando usuário tem PLACEHOLDER sem inputCpf', async () => {
    await expect(
      resolveValidUserCpf('u-1', 'PLACEHOLDER_1700000_abc'),
    ).rejects.toMatchObject({ code: 'CPF_REQUIRED', status: 400 });
  });

  it('lança INVALID_CPF quando inputCpf tem dígitos inválidos', async () => {
    await expect(
      resolveValidUserCpf('u-1', 'PLACEHOLDER_1700000_abc', '111.111.111-11'),
    ).rejects.toMatchObject({ code: 'INVALID_CPF', status: 400 });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('lança CONFLICT quando CPF informado pertence a outro usuário', async () => {
    mockFindUnique.mockResolvedValueOnce({ id: 'outro-user' });
    await expect(
      resolveValidUserCpf('u-1', 'PLACEHOLDER_1700000_abc', '158.171.729-68'),
    ).rejects.toMatchObject({ code: 'CONFLICT', status: 409 });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('salva e retorna CPF válido quando usuário tinha PLACEHOLDER', async () => {
    mockFindUnique.mockResolvedValueOnce(null);
    mockUpdate.mockResolvedValueOnce({ id: 'u-1', cpf: '15817172968' });

    const result = await resolveValidUserCpf('u-1', 'PLACEHOLDER_1700000_abc', '158.171.729-68');

    expect(result).toBe('15817172968');
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: 'u-1' },
      data: { cpf: '15817172968' },
    });
  });
});
