/**
 * @jest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { AcademyRoadmap } from '../academy-roadmap';

const STEPS = [
  { step: 1, title: 'Visão Geral do painel', slug: 'visao-geral' },
  { step: 2, title: 'Revisar solicitações', slug: 'atletas', anchor: 'solicitacoes' },
];

describe('AcademyRoadmap', () => {
  it('retorna vazio quando não há passos configurados', () => {
    const { container } = render(<AcademyRoadmap perfilSlug="gestor" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renderiza passos numerados com links diretos e âncoras', () => {
    render(<AcademyRoadmap perfilSlug="gestor" steps={STEPS} />);
    expect(screen.getByRole('heading', { name: 'Passo a passo recomendado' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Visão Geral do painel/i })).toHaveAttribute(
      'href',
      '/help/gestor/visao-geral',
    );
    expect(screen.getByRole('link', { name: /Revisar solicitações/i })).toHaveAttribute(
      'href',
      '/help/gestor/atletas#solicitacoes',
    );
  });
});
