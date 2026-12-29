/** @jest-environment jsdom */
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { installFetchMock, seedSessionStorage, setupModal } from './newAthleteModalTestKit';

const mockFetch = installFetchMock();

describe('NewAthleteModal — atleta avulso', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetch.mockReset();
    seedSessionStorage();
  });

  it('exibe somente o campo Nome e envia payload mínimo quando Atleta avulso está marcado', async () => {
    const onCreated = jest.fn();
    mockFetch
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: { players: [] } }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: { id: 'p-av-1', name: 'Lucas Sul' } }) });

    setupModal({ onCreated });

    const avulsoCheckbox = screen.getByLabelText(/Atleta avulso/i);
    expect((avulsoCheckbox as HTMLInputElement).checked).toBe(false);

    fireEvent.click(avulsoCheckbox);

    expect(screen.queryByLabelText('Sexo')).toBeNull();
    expect(screen.queryByLabelText('Cidade')).toBeNull();
    expect(screen.queryByLabelText('Clube do Atleta')).toBeNull();
    expect(screen.queryByRole('region', { name: '2. Ranking' })).toBeNull();

    fireEvent.change(screen.getByPlaceholderText('Ex: João Silva'), { target: { value: 'Lucas Sul' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar Atleta' }));

    await waitFor(() => {
      expect(onCreated).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'p-av-1', name: 'Lucas Sul', isAvulso: true }),
      );
    });

    const postCall = mockFetch.mock.calls.find((c) => c[1]?.method === 'POST');
    const body = JSON.parse(postCall[1].body);
    expect(body).toEqual({ name: 'Lucas Sul', isAvulso: true, myClub: false });
  });

  it('exibe alerta inline quando o criador já tem avulso com o mesmo nome e permite reutilizá-lo', async () => {
    const onCreated = jest.fn();
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: { players: [{ id: 'p-dup-1', name: 'Lucas Sul', isCreatorAvulso: true }] } }),
    });

    setupModal({ onCreated });
    fireEvent.click(screen.getByLabelText(/Atleta avulso/i));
    fireEvent.change(screen.getByPlaceholderText('Ex: João Silva'), { target: { value: 'lucas sul' } });

    const useExistingBtn = await screen.findByRole('button', { name: 'Usar existente' });
    fireEvent.click(useExistingBtn);

    expect(onCreated).toHaveBeenCalledWith(expect.objectContaining({ id: 'p-dup-1', name: 'Lucas Sul' }));
  });
});
