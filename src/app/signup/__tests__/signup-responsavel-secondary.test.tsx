/**
 * @jest-environment jsdom
 */
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import SignupPage from '../page';
import { acceptTermsInModal } from './signupTestHelper';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => new URLSearchParams(),
}));

async function submitResponsavelMinorStep() {
  fireEvent.click(screen.getByRole('button', { name: 'Avançar: dados do menor' }));
  await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());
  fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
  fireEvent.change(screen.getByLabelText('Nome do menor'), { target: { value: 'Menor Teste' } });
  fireEvent.change(screen.getByLabelText('Data de nascimento'), { target: { value: '2015-05-10' } });
  fireEvent.click(screen.getByLabelText(/Declaro que sou o responsável legal/i));
  fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
}

describe('SignupPage — CPF/e-mail secundário no perfil Responsável', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ playerId: 'p-1' }),
    }) as jest.Mock;
  });

  it('envia CPF secundário quando cadastro principal é por e-mail', async () => {
    render(<SignupPage />);
    fireEvent.change(screen.getByPlaceholderText(/Nome completo/i), { target: { value: 'Pai Teste' } });
    fireEvent.change(screen.getByPlaceholderText(/E-mail ou CPF/i), { target: { value: 'pai@rkt.com' } });
    fireEvent.change(screen.getByPlaceholderText(/CPF \(opcional/i), { target: { value: '15817172968' } });
    fireEvent.change(screen.getByPlaceholderText(/Senha/i), { target: { value: 'SenhaForte123!' } });
    fireEvent.change(screen.getByLabelText(/Qual é o seu perfil/i), { target: { value: 'RESPONSAVEL' } });
    await acceptTermsInModal();

    await submitResponsavelMinorStep();

    await waitFor(() => expect(global.fetch).toHaveBeenCalledWith('/api/auth/signup', expect.anything()));
    const signupCall = (global.fetch as jest.Mock).mock.calls.find(([url]) => url === '/api/auth/signup');
    const body = JSON.parse(signupCall[1].body);
    expect(body.identifier).toBe('pai@rkt.com');
    expect(body.cpf).toBe('158.171.729-68');
  });

  it('envia e-mail secundário quando cadastro principal é por CPF', async () => {
    render(<SignupPage />);
    fireEvent.change(screen.getByPlaceholderText(/Nome completo/i), { target: { value: 'Mae Teste' } });
    fireEvent.change(screen.getByPlaceholderText(/E-mail ou CPF/i), { target: { value: '15817172968' } });
    fireEvent.change(screen.getByPlaceholderText(/E-mail \(opcional/i), { target: { value: 'mae@rkt.com' } });
    fireEvent.change(screen.getByPlaceholderText(/Senha/i), { target: { value: 'SenhaForte123!' } });
    fireEvent.change(screen.getByLabelText(/Qual é o seu perfil/i), { target: { value: 'RESPONSAVEL' } });
    await acceptTermsInModal();

    await submitResponsavelMinorStep();

    await waitFor(() => expect(global.fetch).toHaveBeenCalledWith('/api/auth/signup', expect.anything()));
    const signupCall = (global.fetch as jest.Mock).mock.calls.find(([url]) => url === '/api/auth/signup');
    const body = JSON.parse(signupCall[1].body);
    expect(body.identifier).toBe('158.171.729-68');
    expect(body.email).toBe('mae@rkt.com');
  });
});
