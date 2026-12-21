/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent } from '@testing-library/react';
import EscolherAreaPage from '../page';
import * as areaHook from '../use-area-selection';

jest.mock('../use-area-selection');
jest.mock('@/components/ui/brand-logo', () => ({
  BrandLogo: () => <div data-testid="brand-logo" />,
}));

describe('EscolherAreaPage (/escolher-area)', () => {
  const mockSelectArea = jest.fn();
  const mockRetry = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('exibe estado de carregamento', () => {
    (areaHook.useAreaSelection as jest.Mock).mockReturnValue({
      areas: [],
      loading: true,
      error: null,
      switching: null,
      selectArea: mockSelectArea,
      retry: mockRetry,
    });

    render(<EscolherAreaPage />);
    expect(screen.getByText('Carregando seus perfis...')).toBeInTheDocument();
  });

  it('renderiza opções de áreas e permite seleção', () => {
    (areaHook.useAreaSelection as jest.Mock).mockReturnValue({
      areas: [
        { code: 'TREINADOR_AVULSO', label: 'Treinador Particular', prefix: '/treinador', home: '/treinador' },
        { code: 'ATLETA', label: 'Painel do Atleta', prefix: '/atleta', home: '/atleta' },
      ],
      loading: false,
      error: null,
      switching: null,
      selectArea: mockSelectArea,
      retry: mockRetry,
    });

    render(<EscolherAreaPage />);
    expect(screen.getByText('Como você quer entrar?')).toBeInTheDocument();
    expect(screen.getByText('Treinador Particular')).toBeInTheDocument();
    expect(screen.getByText('Painel do Atleta')).toBeInTheDocument();

    const treinadorBtn = screen.getByText('Treinador Particular').closest('button');
    expect(treinadorBtn).not.toBeNull();
    fireEvent.click(treinadorBtn!);

    expect(mockSelectArea).toHaveBeenCalledWith('TREINADOR_AVULSO', undefined, '/treinador');
  });

  it('exibe fallback com tentar novamente e voltar ao login quando não há perfis ou há erro', () => {
    (areaHook.useAreaSelection as jest.Mock).mockReturnValue({
      areas: [],
      loading: false,
      error: 'Não foi possível carregar seus perfis. Tente novamente.',
      switching: null,
      selectArea: mockSelectArea,
      retry: mockRetry,
    });

    render(<EscolherAreaPage />);
    expect(screen.getByText('Não foi possível carregar seus perfis. Tente novamente.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(mockRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('link', { name: 'Voltar ao login' })).toHaveAttribute('href', '/login');
  });
});

