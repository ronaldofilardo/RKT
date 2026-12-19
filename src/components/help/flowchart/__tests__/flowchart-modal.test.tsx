/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { GESTOR_FLOWCHART } from '@content/help/flowcharts/gestor';
import { FlowchartModal } from '../flowchart-modal';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

describe('FlowchartModal', () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it('abre o modal acessível com legenda e detalhes do nó inicial', () => {
    render(<FlowchartModal perfilSlug="gestor" flowchart={GESTOR_FLOWCHART} />);
    fireEvent.click(screen.getByRole('button', { name: /Ver fluxograma do perfil/i }));
    expect(screen.getByRole('dialog', { name: GESTOR_FLOWCHART.title })).toBeInTheDocument();
    expect(screen.getByText('Fluxo principal')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Painel do Gestor/i })).toHaveAttribute('aria-pressed', 'true');
  });

  it('seleciona nó por clique e por teclado (Enter e Space)', () => {
    render(<FlowchartModal perfilSlug="gestor" flowchart={GESTOR_FLOWCHART} />);
    fireEvent.click(screen.getByRole('button', { name: /Ver fluxograma do perfil/i }));
    const atletas = screen.getByRole('button', { name: /Atletas — Meus atletas/i });
    fireEvent.click(atletas);
    expect(atletas).toHaveAttribute('aria-pressed', 'true');
    const menor = screen.getByRole('button', { name: /Menor de 18\?/i });
    fireEvent.keyDown(menor, { key: 'Enter' });
    expect(menor).toHaveAttribute('aria-pressed', 'true');
    const financeiro = screen.getByRole('button', { name: /Financeiro — Plano/i });
    fireEvent.keyDown(financeiro, { key: ' ' });
    expect(financeiro).toHaveAttribute('aria-pressed', 'true');
  });

  it('navega para o manual e fecha o modal ao clicar em Ver no manual', () => {
    render(<FlowchartModal perfilSlug="gestor" flowchart={GESTOR_FLOWCHART} />);
    fireEvent.click(screen.getByRole('button', { name: /Ver fluxograma do perfil/i }));
    fireEvent.click(screen.getByRole('button', { name: /Menor de 18\?/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Ver no manual' }));
    expect(mockPush).toHaveBeenCalledWith('/help/gestor/atletas#menor-de-idade');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('fecha o modal com a tecla Escape', () => {
    render(<FlowchartModal perfilSlug="gestor" flowchart={GESTOR_FLOWCHART} />);
    fireEvent.click(screen.getByRole('button', { name: /Ver fluxograma do perfil/i }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
