/**
 * @jest-environment jsdom
 */
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import SignupPage from '../page';
import { acceptTermsInModal } from './signupTestHelper';

const mockPush = jest.fn();
let mockSearchParams = new URLSearchParams();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => mockSearchParams,
}));

async function fillRequiredFields() {
  fireEvent.change(screen.getByPlaceholderText(/Nome completo/i), { target: { value: 'Carlos Silva' } });
  fireEvent.change(screen.getByPlaceholderText(/E-mail ou CPF/i), { target: { value: 'carlos@rkt.com' } });
  fireEvent.change(screen.getByPlaceholderText(/Senha/i), { target: { value: 'SenhaForte123!' } });
  await acceptTermsInModal();
}

describe('SignupPage — Picker de planos por perfil', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParams = new URLSearchParams();
    global.fetch = jest.fn() as jest.Mock;
  });

  it('inicia com perfil em branco, sem opção Espectador e sem picker aberto', () => {
    render(<SignupPage />);
    const select = screen.getByLabelText(/Qual é o seu perfil/i);
    expect(select).toHaveValue('');
    expect(screen.queryByRole('option', { name: /Espectador/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Planos indicados para o seu perfil/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Criar conta' })).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('abre ao selecionar Atleta com franquia e plano recomendado pré-selecionado', () => {
    render(<SignupPage />);
    fireEvent.change(screen.getByLabelText(/Qual é o seu perfil/i), { target: { value: 'ATLETA' } });
    expect(screen.getByRole('radio', { name: /Atleta Pro/i })).toBeChecked();
    expect(screen.getByText(/1 atleta ativo · Partidas ilimitadas/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Criar conta e assinar Atleta Pro' })).toBeInTheDocument();
  });

  it('exibe franquia para Treinador e alterna Mensal/Anual', () => {
    render(<SignupPage />);
    fireEvent.change(screen.getByLabelText(/Qual é o seu perfil/i), { target: { value: 'TREINADOR' } });
    expect(screen.getByRole('radio', { name: /Coach Pro/i })).toBeChecked();
    expect(screen.getByText(/1 treinador \+ até 10 atletas ativos/i)).toBeInTheDocument();
    expect(screen.getByText(/R\$ 79,99/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Anual/i }));
    expect(screen.getByText(/R\$ 799,99/)).toBeInTheDocument();
  });

  it('limpa a seleção ao clicar em Prefiro começar grátis primeiro', () => {
    render(<SignupPage />);
    fireEvent.change(screen.getByLabelText(/Qual é o seu perfil/i), { target: { value: 'TREINADOR' } });
    fireEvent.click(screen.getByRole('button', { name: 'Prefiro começar grátis primeiro' }));
    expect(screen.getByText(/Você começará grátis \(degustação\)/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Criar conta' })).toBeInTheDocument();
  });

  it('bloqueia submit quando o perfil está em branco', async () => {
    render(<SignupPage />);
    await fillRequiredFields();
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(await screen.findByText('Selecione o seu perfil para continuar')).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('redireciona para /login?next=... com plano e ciclo ao cadastrar', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({ ok: true, json: async () => ({ id: 'u1' }) });
    render(<SignupPage />);
    await fillRequiredFields();
    fireEvent.change(screen.getByLabelText(/Qual é o seu perfil/i), { target: { value: 'TREINADOR' } });
    fireEvent.click(screen.getByRole('button', { name: /Anual/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta e assinar Coach Pro' }));
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/treinador?plano=COACH_PRO&ciclo=YEARLY');
    });
  });

  it('carrega automaticamente perfil e planos quando URL traz ?perfil=treinador', () => {
    mockSearchParams = new URLSearchParams('perfil=treinador');
    render(<SignupPage />);
    expect(screen.getByLabelText(/Qual é o seu perfil/i)).toHaveValue('TREINADOR');
    expect(screen.getByRole('radio', { name: /Coach Pro/i })).toBeChecked();
  });

  it('abre automaticamente com plano e ciclo da URL', () => {
    mockSearchParams = new URLSearchParams('perfil=TREINADOR&plano=COACH_START&ciclo=anual');
    render(<SignupPage />);
    expect(screen.getByRole('radio', { name: /Coach Start/i })).toBeChecked();
    expect(screen.getByText(/R\$ 499,99/)).toBeInTheDocument();
  });
});
