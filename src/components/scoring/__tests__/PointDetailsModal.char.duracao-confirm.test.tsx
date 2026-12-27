/** @jest-environment jsdom */
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import { createIdleVoiceRecorder, mockOnCancel, mockOnConfirm, renderPointDetailsModal, selectCascadeSteps } from './PointDetailsModalTestKit';

jest.mock('@/hooks/useVoiceRecorder', () => ({ useVoiceRecorder: jest.fn() }));
const mockUseVoiceRecorder = useVoiceRecorder as jest.Mock;

describe('PointDetailsModal — Duração do Rallye e confirmação', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockOnConfirm.mockClear();
    mockOnCancel.mockClear();
    mockUseVoiceRecorder.mockReturnValue(createIdleVoiceRecorder());
  });

  it('shows duracao for fundo + golpe', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Fundo de Quadra', tipo: 'Winner', golpe: 'Forehand (FH)' });
    await waitFor(() => expect(screen.getByText(/Dura\u00e7\u00e3o do Rallye/i)).toBeInTheDocument());
  });

  it('does not show duracao for devolucao', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player2', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Devolução de Saque', tipo: 'Winner', golpe: 'Forehand (FH)' });
    await waitFor(() => expect(screen.queryByText(/Dura\u00e7\u00e3o do Rallye/i)).not.toBeInTheDocument());
  });

  it('does not show duracao for rede + erro + "Devolução de Saque" no Tipo de Erro (subtipo1)', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Rede', tipo: 'Erro Não Forçado', golpe: 'Forehand (FH)' });
    await waitFor(() => expect(screen.getByText(/Tipo de Erro \(Rede\)/i)).toBeInTheDocument());
    const subtipo1Section = screen.getByText(/Tipo de Erro \(Rede\)/i).closest('div')!;
    fireEvent.click(within(subtipo1Section).getByRole('button', { name: 'Devolução de Saque' }));
    await waitFor(() => expect(screen.queryByText(/Dura\u00e7\u00e3o do Rallye/i)).not.toBeInTheDocument());
  });

  it('shows duracao for rede + erro + "Passing Shot" no Tipo de Erro (subtipo1)', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Rede', tipo: 'Erro Não Forçado', golpe: 'Forehand (FH)' });
    await waitFor(() => expect(screen.getByText(/Tipo de Erro \(Rede\)/i)).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Passing Shot' }));
    await waitFor(() => expect(screen.getByText(/Dura\u00e7\u00e3o do Rallye/i)).toBeInTheDocument());
  });

  it('enables Confirm button and calls onConfirm with correct payload', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1', player1Name: 'Alice', player2Name: 'Bob' });
    await selectCascadeSteps({ situacao: 'Fundo de Quadra', tipo: 'Winner', golpe: 'Forehand (FH)' });
    await waitFor(() => expect(screen.getByText('Confirmar Ponto')).not.toBeDisabled());
    fireEvent.click(screen.getByText('Confirmar Ponto'));
    await waitFor(() => expect(mockOnConfirm).toHaveBeenCalled());
    expect(mockOnConfirm.mock.calls[0][0]).toMatchObject({ vencedor: 'sacador', situacao: 'fundo', tipo: 'winner', golpe: 'fh', previewBalls: 1 });
  });

  it('sets previewBalls to 2 for devolucao', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player2', currentServer: 'player1', player1Name: 'Alice', player2Name: 'Bob' });
    await selectCascadeSteps({ situacao: 'Devolução de Saque', tipo: 'Winner', golpe: 'Forehand (FH)' });
    await waitFor(() => expect(screen.getByText('Confirmar Ponto')).not.toBeDisabled());
    fireEvent.click(screen.getByText('Confirmar Ponto'));
    await waitFor(() => expect(mockOnConfirm).toHaveBeenCalled());
    expect(mockOnConfirm.mock.calls[0][0].previewBalls).toBe(2);
  });
});
