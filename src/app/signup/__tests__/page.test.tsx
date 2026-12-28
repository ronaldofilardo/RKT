/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SignupPage from '../page';
import { acceptTermsInModal } from './signupTestHelper';

const mockPush = jest.fn();
const mockSearchParams = new URLSearchParams();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => mockSearchParams,
}));

describe('SignupPage - Fluxo de redirecionamento pós-cadastro', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn() as jest.Mock;
    mockSearchParams.delete('perfil');
    mockSearchParams.delete('origem');
  });

  async function fillFormAndSubmit() {
    fireEvent.change(screen.getByPlaceholderText(/Nome completo/i), { target: { value: 'Atleta Teste' } });
    fireEvent.change(screen.getByPlaceholderText(/E-mail ou CPF/i), { target: { value: 'atleta@teste.com' } });
    fireEvent.change(screen.getByPlaceholderText(/Senha/i), { target: { value: 'senhaForte123' } });
    fireEvent.change(screen.getByLabelText(/Qual é o seu perfil/i), { target: { value: 'ATLETA' } });
    fireEvent.click(screen.getByRole('button', { name: 'Prefiro começar grátis primeiro' }));
    await acceptTermsInModal();
  }

  it('redireciona para /atleta após criação de conta bem-sucedida', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Conta criada com sucesso' }),
    });

    render(<SignupPage />);

    await fillFormAndSubmit();
    fireEvent.click(screen.getByRole('button', { name: /Criar conta/i }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/atleta');
    });
  });

  it('exibe erro caso a API de cadastro retorne falha', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'E-mail já cadastrado' }),
    });

    render(<SignupPage />);

    await fillFormAndSubmit();
    fireEvent.click(screen.getByRole('button', { name: /Criar conta/i }));

    await waitFor(() => {
      expect(screen.getByText('E-mail já cadastrado')).toBeInTheDocument();
      expect(mockPush).not.toHaveBeenCalled();
    });
  });

  it('exige aceite dos termos antes de cadastrar', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Conta criada com sucesso' }),
    });

    render(<SignupPage />);

    fireEvent.change(screen.getByPlaceholderText(/Nome completo/i), { target: { value: 'Atleta Teste' } });
    fireEvent.change(screen.getByPlaceholderText(/E-mail ou CPF/i), { target: { value: 'atleta@teste.com' } });
    fireEvent.change(screen.getByPlaceholderText(/Senha/i), { target: { value: 'senhaForte123' } });
    fireEvent.click(screen.getByRole('button', { name: /Criar conta/i }));

    await waitFor(() => {
      expect(screen.getByText(/Aceite os Termos de Uso e a Política de Privacidade para continuar/)).toBeInTheDocument();
    });
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('abre o modal ao selecionar o perfil GESTOR', async () => {
    render(<SignupPage />);

    await fillFormAndSubmit();
    fireEvent.change(screen.getByLabelText(/Qual é o seu perfil/i), { target: { value: 'GESTOR' } });

    const btn = screen.getByRole('button', { name: /Avançar: cadastrar clube/i });
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });
});
