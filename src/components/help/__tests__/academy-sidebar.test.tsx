/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { AcademySidebar } from '../academy-sidebar';

jest.mock('next/navigation', () => ({
  usePathname: () => '/help/gestor/atletas',
}));

const ITEMS = [
  { slug: 'visao-geral', title: 'Visão Geral' },
  { slug: 'atletas', title: 'Atletas do Clube' },
  { slug: 'torneios', title: 'Torneios', soon: true },
];

describe('AcademySidebar', () => {
  it('renderiza artigos do perfil, destaque ativo e selo Em breve', () => {
    render(<AcademySidebar perfilSlug="gestor" perfilTitle="Gestor" articles={ITEMS} />);
    expect(screen.getByRole('link', { name: 'Visão Geral' })).toHaveAttribute('href', '/help/gestor/visao-geral');
    expect(screen.getByRole('link', { name: 'Atletas do Clube' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Em breve')).toBeInTheDocument();
  });

  it('renderiza links de referência para os 5 guias transversais', () => {
    render(<AcademySidebar perfilSlug="gestor" perfilTitle="Gestor" articles={ITEMS} />);
    expect(screen.getByRole('link', { name: 'Guia de /scoring' })).toHaveAttribute('href', '/help/guia-scoring');
    expect(screen.getByRole('link', { name: 'Estatísticas Avançadas' })).toHaveAttribute('href', '/help/estatisticas-avancadas');
    expect(screen.getByRole('link', { name: 'Timeline' })).toHaveAttribute('href', '/help/timeline');
    expect(screen.getByRole('link', { name: 'Glossário' })).toHaveAttribute('href', '/help/glosario');
    expect(screen.getByRole('link', { name: 'FAQ' })).toHaveAttribute('href', '/help/faq');
    expect(screen.getByRole('link', { name: 'Planos' })).toHaveAttribute('href', '/help/planos');
  });

  it('alterna aria-expanded no botão de menu mobile', () => {
    render(<AcademySidebar perfilSlug="gestor" perfilTitle="Gestor" articles={ITEMS} />);
    const toggle = screen.getByRole('button', { name: 'Abrir menu da Academy' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Fechar menu da Academy' })).toHaveAttribute('aria-expanded', 'true');
  });
});
