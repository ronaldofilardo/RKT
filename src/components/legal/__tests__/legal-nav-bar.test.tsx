/** @jest-environment jsdom */
import { fireEvent, render, screen } from '@testing-library/react';
import { LegalNavBar } from '../legal-nav-bar';

const mockBack = jest.fn();
const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ back: mockBack, push: mockPush }),
}));

describe('LegalNavBar', () => {
  beforeEach(() => {
    sessionStorage.clear();
    mockBack.mockClear();
    mockPush.mockClear();
  });

  it('exibe os 3 documentos legais e marca o atual com aria-current', () => {
    render(<LegalNavBar current="privacidade" />);
    expect(screen.getByRole('link', { name: 'Termos de Uso' })).toHaveAttribute('href', '/termos');
    expect(screen.getByRole('link', { name: 'Termo do Responsável' })).toHaveAttribute('href', '/termos/responsavel');
    expect(screen.getByRole('link', { name: 'Política de Privacidade' })).toHaveAttribute('aria-current', 'page');
  });

  it('exibe Ir para o sistema com a home da área ativa', () => {
    sessionStorage.setItem('active_area', 'GESTOR');
    render(<LegalNavBar current="termos" />);
    expect(screen.getByRole('link', { name: 'Ir para o sistema' })).toHaveAttribute('href', '/gestor');
  });

  it('oculta Ir para o sistema quando não há área ativa', () => {
    render(<LegalNavBar current="termos" />);
    expect(screen.queryByRole('link', { name: 'Ir para o sistema' })).not.toBeInTheDocument();
  });

  it('chama router.back() ao clicar em ← Voltar quando há histórico', () => {
    Object.defineProperty(window.history, 'length', { value: 3, configurable: true });
    render(<LegalNavBar current="responsavel" badge="Versão 2.0" />);
    fireEvent.click(screen.getByRole('button', { name: '← Voltar' }));
    expect(mockBack).toHaveBeenCalledTimes(1);
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('navega para o fallback quando não há histórico', () => {
    Object.defineProperty(window.history, 'length', { value: 1, configurable: true });
    render(<LegalNavBar current="responsavel" />);
    fireEvent.click(screen.getByRole('button', { name: '← Voltar' }));
    expect(mockPush).toHaveBeenCalledWith('/login');
  });
});
