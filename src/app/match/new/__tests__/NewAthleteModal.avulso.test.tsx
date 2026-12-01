/**
 * @jest-environment jsdom
 */
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { installFetchMock, seedSessionStorage, setupModal } from './newAthleteModalTestKit';

const mockFetch = installFetchMock();

describe('NewAthleteModal — atleta avulso', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetch.mockReset();
    seedSessionStorage();
  });

  it('oculta campos técnicos e envia isAvulso com nome, cidade e clube opcionais', async () => {
    const onCreated = jest.fn();
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: { id: 'p-av-1', name: 'Lucas Sul', club: 'Grêmio', city: 'Porto Alegre', state: 'RS' } }),
    });

    setupModal({ onCreated });

    const avulsoCheckbox = screen.getByLabelText(/Atleta avulso/i);
    expect((avulsoCheckbox as HTMLInputElement).checked).toBe(false);

    fireEvent.click(avulsoCheckbox);

    expect(screen.queryByLabelText('Sexo')).toBeNull();
    expect(screen.queryByRole('region', { name: '2. Ranking' })).toBeNull();

    fireEvent.change(screen.getByPlaceholderText('Ex: João Silva'), { target: { value: 'Lucas Sul' } });
    fireEvent.change(screen.getByLabelText('Cidade'), { target: { value: 'Porto Alegre' } });
    fireEvent.change(screen.getByLabelText('Clube do Atleta'), { target: { value: 'Grêmio' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar Atleta' }));

    await waitFor(() => {
      expect(onCreated).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'p-av-1', name: 'Lucas Sul', isAvulso: true }),
      );
    });

    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body).toEqual({
      name: 'Lucas Sul',
      isAvulso: true,
      myClub: false,
      city: 'Porto Alegre',
      club: 'Grêmio',
    });
  });
});
