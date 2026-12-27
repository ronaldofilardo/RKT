/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent } from '@testing-library/react';
import { TrocarSenhaSuccess, TrocarSenhaForm } from '../components';

describe('TrocarSenhaSuccess', () => {
  it('exibe mensagem de sucesso e dispara onLoginClick ao clicar no botão', () => {
    const mockOnLoginClick = jest.fn();
    render(<TrocarSenhaSuccess onLoginClick={mockOnLoginClick} />);

    expect(screen.getByText('Senha alterada com sucesso!')).toBeInTheDocument();
    expect(screen.getByText('Você já pode acessar a plataforma com sua nova senha.')).toBeInTheDocument();

    const button = screen.getByRole('button', { name: /ir para o login/i });
    expect(button).toBeInTheDocument();

    fireEvent.click(button);
    expect(mockOnLoginClick).toHaveBeenCalledTimes(1);
  });
});

describe('TrocarSenhaForm - Escape Hatch', () => {
  const defaultProps = {
    currentPassword: '',
    setCurrentPassword: jest.fn(),
    newPassword: '',
    setNewPassword: jest.fn(),
    confirmPassword: '',
    setConfirmPassword: jest.fn(),
    error: null,
    loading: false,
    onSubmit: jest.fn(),
  };

  it('permite cancelar e sair para o login via rodapé', () => {
    const mockOnCancel = jest.fn();
    render(<TrocarSenhaForm {...defaultProps} onCancel={mockOnCancel} />);

    const exitBtn = screen.getByRole('button', { name: /sair e fazer login/i });
    expect(exitBtn).toBeInTheDocument();
    fireEvent.click(exitBtn);
    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });

  it('permite sair quando erro é exibido', () => {
    const mockOnCancel = jest.fn();
    render(<TrocarSenhaForm {...defaultProps} error="Senha provisória expirada" onCancel={mockOnCancel} />);

    expect(screen.getByText('Senha provisória expirada')).toBeInTheDocument();
    const alertExitBtn = screen.getByRole('button', { name: /sair desta conta e voltar ao login/i });
    expect(alertExitBtn).toBeInTheDocument();
    fireEvent.click(alertExitBtn);
    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });
});

describe('TrocarSenhaPage - submissão sem sessionStorage (cookie HttpOnly)', () => {
  beforeEach(() => {
    sessionStorage.clear();
    jest.clearAllMocks();
  });

  it('envia POST com credentials same-origin e sem Authorization mesmo sem access_token no sessionStorage', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ message: 'Senha alterada com sucesso.' }),
    } as any);
    global.fetch = fetchMock;

    const { default: TrocarSenhaPage } = await import('../page');
    render(<TrocarSenhaPage />);

    fireEvent.change(screen.getByPlaceholderText('Senha atual'), { target: { value: '01012001' } });
    fireEvent.change(screen.getByPlaceholderText('Nova senha (mínimo 8 caracteres)'), { target: { value: '02022002' } });
    fireEvent.change(screen.getByPlaceholderText('Confirmar nova senha'), { target: { value: '02022002' } });
    fireEvent.click(screen.getByRole('button', { name: /^trocar senha$/i }));

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/auth/change-password',
      expect.objectContaining({
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    const postCall = fetchMock.mock.calls.find(([url]) => url === '/api/auth/change-password');
    expect(postCall).toBeDefined();
    expect(postCall[1].headers).not.toHaveProperty('Authorization');
  });

  it('exibe mensagem de sessão expirada quando a API retorna 401 UNAUTHORIZED', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ error: 'UNAUTHORIZED', message: 'Token de acesso requerido' }),
    } as any);

    const { default: TrocarSenhaPage } = await import('../page');
    render(<TrocarSenhaPage />);

    fireEvent.change(screen.getByPlaceholderText('Senha atual'), { target: { value: '01012001' } });
    fireEvent.change(screen.getByPlaceholderText('Nova senha (mínimo 8 caracteres)'), { target: { value: '02022002' } });
    fireEvent.change(screen.getByPlaceholderText('Confirmar nova senha'), { target: { value: '02022002' } });
    fireEvent.click(screen.getByRole('button', { name: /^trocar senha$/i }));

    expect(
      await screen.findByText('Sessão expirada. Faça login novamente para trocar a senha.'),
    ).toBeInTheDocument();
  });
});
