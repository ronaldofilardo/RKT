/**
 * @jest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { HelpFloatButton } from '../help-float-button';

const mockUsePathname = jest.fn<string, []>(() => '/rota-desconhecida');

jest.mock('next/navigation', () => ({
  usePathname: () => mockUsePathname(),
}));

describe('HelpFloatButton (botão flutuante/contextual)', () => {
  beforeEach(() => {
    sessionStorage.clear();
    mockUsePathname.mockReturnValue('/rota-desconhecida');
  });

  it('usa fallback /help quando a rota não possui artigo mapeado', () => {
    sessionStorage.setItem('active_area', 'ANOTADOR');
    sessionStorage.setItem('user_role', 'ANNOTATOR');
    render(<HelpFloatButton />);
    expect(screen.getByRole('link', { name: 'Abrir a Central de Ajuda' })).toHaveAttribute(
      'href',
      '/help',
    );
  });

  it('abre o artigo contextual de /scoring para o anotador', () => {
    mockUsePathname.mockReturnValue('/match/abc/scoring');
    sessionStorage.setItem('active_area', 'ANOTADOR');
    sessionStorage.setItem('user_role', 'ANNOTATOR');
    render(<HelpFloatButton />);
    expect(screen.getByRole('link', { name: 'Abrir a Central de Ajuda' })).toHaveAttribute(
      'href',
      '/help/anotador/nova-partida',
    );
  });

  it('fica oculto para áreas sem conteúdo (ADMIN/SUPORTE)', () => {
    sessionStorage.setItem('active_area', 'ADMIN');
    sessionStorage.setItem('user_role', 'ADMIN');
    const { container } = render(<HelpFloatButton />);
    expect(container).toBeEmptyDOMElement();
  });

  it('sem área hidratada, aparece para perfis comuns e some para ADMIN/SUPORTE', () => {
    sessionStorage.setItem('user_role', 'ANNOTATOR');
    const { unmount } = render(<HelpFloatButton />);
    expect(screen.getByRole('link', { name: 'Abrir a Central de Ajuda' })).toBeInTheDocument();
    unmount();

    sessionStorage.setItem('user_role', 'ADMIN');
    const second = render(<HelpFloatButton />);
    expect(second.container).toBeEmptyDOMElement();
  });
});
