/** @jest-environment jsdom */
import { screen, waitFor } from '@testing-library/react';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import { createIdleVoiceRecorder, mockOnCancel, mockOnConfirm, renderPointDetailsModal, selectCascadeSteps } from './PointDetailsModalTestKit';

jest.mock('@/hooks/useVoiceRecorder', () => ({ useVoiceRecorder: jest.fn() }));
const mockUseVoiceRecorder = useVoiceRecorder as jest.Mock;

describe('PointDetailsModal — Subtipo1 e Subtipo2', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockOnConfirm.mockClear();
    mockOnCancel.mockClear();
    mockUseVoiceRecorder.mockReturnValue(createIdleVoiceRecorder());
  });

  it('shows subtipo1 for sacador + rede + non-winner', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Rede', tipo: 'Erro Não Forçado', golpe: 'Forehand (FH)' });
    await waitFor(() => expect(screen.getByText(/Tipo de Erro \(Rede\)/i)).toBeInTheDocument());
  });

  it('does not show subtipo1 for devolvedor + rede + non-winner', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player2', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Rede', tipo: 'Erro Não Forçado', golpe: 'Forehand (FH)' });
    await waitFor(() => expect(screen.queryByText(/Tipo de Erro \(Rede\)/i)).not.toBeInTheDocument());
  });

  it('does not show subtipo1 for winner', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Rede', tipo: 'Winner', golpe: 'Voleio FH' });
    await waitFor(() => expect(screen.queryByText(/Tipo de Erro \(Rede\)/i)).not.toBeInTheDocument());
  });

  it('does not show "Onde Errou?" for passada + non-winner + vbh (cascata continua)', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Passada', tipo: 'Erro Não Forçado', golpe: 'Voleio BH' });
    await waitFor(() => expect(screen.queryByText(/Onde Errou\?/i)).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByText(/Dire\u00e7\u00e3o/i)).toBeInTheDocument());
    expect(screen.getByText(/Golpe Especial/i)).toBeInTheDocument();
  });

  it('does not show "Onde Errou?" for passada + non-winner + vfh', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Passada', tipo: 'Erro Não Forçado', golpe: 'Voleio FH' });
    await waitFor(() => expect(screen.queryByText(/Onde Errou\?/i)).not.toBeInTheDocument());
  });

  it('does not show subtipo2 for winner', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Passada', tipo: 'Winner', golpe: 'Forehand (FH)' });
    await waitFor(() => expect(screen.queryByText(/Onde Errou\?/i)).not.toBeInTheDocument());
  });

  it('does not show subtipo2 for non-voleio/smash', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Passada', tipo: 'Winner', golpe: 'Forehand (FH)' });
    await waitFor(() => expect(screen.queryByText(/Onde Errou\?/i)).not.toBeInTheDocument());
  });
});
