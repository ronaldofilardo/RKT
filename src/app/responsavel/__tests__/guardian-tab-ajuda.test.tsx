/** @jest-environment jsdom */
import { render, screen } from '@testing-library/react';
import { RESPONSAVEL_META } from '@content/help/responsavel/meta';
import { GuardianTabAjuda } from '../guardian-tab-ajuda';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/components/help/help-search', () => ({
  HelpSearch: () => <div data-testid="help-search">Busca</div>,
}));

describe('GuardianTabAjuda', () => {
  it('renderiza busca, destaque de proteção e card do fluxograma visual', () => {
    render(<GuardianTabAjuda />);
    expect(screen.getByText('Central de Ajuda do Responsável')).toBeInTheDocument();
    expect(screen.getByTestId('help-search')).toBeInTheDocument();
    expect(screen.getByText('Mapa visual do Responsável')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ver fluxograma do perfil/i })).toBeInTheDocument();
    expect(screen.getByText(/Destaque: Proteção em Partidas Compartilhadas/i)).toBeInTheDocument();
    expect(screen.getByText(/Bloqueio por transmissão/i)).toBeInTheDocument();
  });

  it('renderiza diretrizes de ECA Digital e LGPD para menores', () => {
    render(<GuardianTabAjuda />);
    expect(screen.getByText(/Monotutela Estrita/i)).toBeInTheDocument();
    expect(screen.getByText(/Pseudonimização/i)).toBeInTheDocument();
    expect(screen.getByText(/Emancipação aos 18 anos/i)).toBeInTheDocument();
  });

  it.each(RESPONSAVEL_META.articles)(
    'renderiza link para o artigo $title (/help/responsavel/$slug)',
    (article) => {
      render(<GuardianTabAjuda />);
      const link = screen.getByRole('link', { name: new RegExp(article.title, 'i') });
      expect(link).toHaveAttribute('href', `/help/responsavel/${article.slug}`);
    },
  );

  it('renderiza links para termo do responsável, privacidade e glossário', () => {
    render(<GuardianTabAjuda />);
    expect(screen.getByRole('link', { name: /Termo do Responsável/i })).toHaveAttribute('href', '/termos/responsavel');
    expect(screen.getByRole('link', { name: /Política de Privacidade/i })).toHaveAttribute('href', '/privacidade');
    expect(screen.getByRole('link', { name: /Glossário do RKT/i })).toHaveAttribute('href', '/help/glosario');
  });
});
