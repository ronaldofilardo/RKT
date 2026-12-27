/** @jest-environment jsdom */
import { screen, waitFor } from '@testing-library/react';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import { createIdleVoiceRecorder, mockOnCancel, mockOnConfirm, renderPointDetailsModal, selectCascadeSteps } from './PointDetailsModalTestKit';

jest.mock('@/hooks/useVoiceRecorder', () => ({ useVoiceRecorder: jest.fn() }));
const mockUseVoiceRecorder = useVoiceRecorder as jest.Mock;

describe('PointDetailsModal — Efeito, Direção e Golpe Especial', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockOnConfirm.mockClear();
    mockOnCancel.mockClear();
    mockUseVoiceRecorder.mockReturnValue(createIdleVoiceRecorder());
  });

  it('shows efeito for most combinations', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Fundo de Quadra', tipo: 'Winner', golpe: 'Forehand (FH)' });
    await waitFor(() => expect(screen.getByText(/Efeito/i)).toBeInTheDocument());
  });

  it('does not show efeito for passada + non-winner', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Passada', tipo: 'Erro Não Forçado', golpe: 'Voleio BH' });
    await waitFor(() => expect(screen.queryByText(/Efeito/i)).not.toBeInTheDocument());
  });

  it('does not show efeito for rede + winner', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Rede', tipo: 'Winner', golpe: 'Voleio FH' });
    await waitFor(() => expect(screen.queryByText(/Efeito/i)).not.toBeInTheDocument());
  });

  it('shows direcao when golpe selected', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Fundo de Quadra', tipo: 'Winner', golpe: 'Forehand (FH)' });
    await waitFor(() => expect(screen.getByText(/Dire\u00e7\u00e3o/i)).toBeInTheDocument());
  });

  it('blocks direcao when efeito not selected but needed', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Fundo de Quadra', tipo: 'Winner', golpe: 'Forehand (FH)' });
    await waitFor(() => expect(screen.getByText(/Efeito/i)).toBeInTheDocument());
    expect(screen.getByText(/Dire\u00e7\u00e3o/i)).toBeInTheDocument();
    const direcaoButtons = screen.getAllByRole('button', { name: /Cruzada|Paralela|Centro|Inside-out|Inside-in/ });
    direcaoButtons.forEach((btn) => expect(btn).not.toHaveAttribute('aria-pressed', 'true'));
  });

  it('shows golpe especial for slice efeito', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Fundo de Quadra', tipo: 'Winner', golpe: 'Forehand (FH)', efeito: 'Slice' });
    await waitFor(() => expect(screen.getByText(/Golpe Especial/i)).toBeInTheDocument());
    expect(screen.getAllByRole('button', { name: /Lob|Drop Shot/ })).toHaveLength(2);
  });

  it('does not show golpe especial for flat efeito', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Fundo de Quadra', tipo: 'Winner', golpe: 'Forehand (FH)', efeito: 'Flat' });
    await waitFor(() => expect(screen.queryByText(/Golpe Especial/i)).not.toBeInTheDocument());
  });
});
