/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { GESTOR_META } from '@content/help/gestor/meta';
import { GestorHelpTab } from '../gestor-help-tab';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/components/help/help-search', () => ({
  HelpSearch: () => <div data-testid="help-search">Busca</div>,
}));

describe('GestorHelpTab', () => {
  it('renderiza o cabeçalho, busca e seção do fluxograma visual', () => {
    render(<GestorHelpTab />);
    expect(screen.getByText('Central de Ajuda do Gestor')).toBeInTheDocument();
    expect(screen.getByTestId('help-search')).toBeInTheDocument();
    expect(screen.getByText('Mapa visual do Gestor')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ver fluxograma do perfil/i })).toBeInTheDocument();
  });

  it.each(GESTOR_META.articles)(
    'renderiza link para o artigo $title (/help/gestor/$slug)',
    (article) => {
      render(<GestorHelpTab />);
      const escaped = article.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const link = screen.getByRole('link', { name: new RegExp(escaped, 'i') });
      expect(link).toHaveAttribute('href', `/help/gestor/${article.slug}`);
    },
  );

  it('sinaliza o módulo Torneios com o selo Em breve', () => {
    render(<GestorHelpTab />);
    expect(screen.getByText('Em breve')).toBeInTheDocument();
  });

  it('renderiza links de referências rápidas para Glossário e FAQ', () => {
    render(<GestorHelpTab />);
    expect(screen.getByRole('link', { name: /Glossário do RKT/i })).toHaveAttribute('href', '/help/glosario');
    expect(screen.getByRole('link', { name: /Perguntas Frequentes/i })).toHaveAttribute('href', '/help/faq');
  });
});
