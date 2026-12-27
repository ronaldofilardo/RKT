/** @jest-environment jsdom */
import { screen, waitFor } from '@testing-library/react';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import { createIdleVoiceRecorder, mockOnCancel, mockOnConfirm, renderPointDetailsModal, selectCascadeSteps } from './PointDetailsModalTestKit';

jest.mock('@/hooks/useVoiceRecorder', () => ({ useVoiceRecorder: jest.fn() }));
const mockUseVoiceRecorder = useVoiceRecorder as jest.Mock;

describe('PointDetailsModal — renderização inicial, situação e golpe', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockOnConfirm.mockClear();
    mockOnCancel.mockClear();
    mockUseVoiceRecorder.mockReturnValue(createIdleVoiceRecorder());
  });

  it('renders modal with winner info', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player2', currentServer: 'player1', player1Name: 'Alice', player2Name: 'Bob' });
    await waitFor(() => expect(screen.getByText(/Vencedor do Ponto/i)).toBeInTheDocument());
  });

  it('renders winner info when winner is server', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1', player1Name: 'Alice', player2Name: 'Bob' });
    await waitFor(() => expect(screen.getByText(/Vencedor do Ponto/i)).toBeInTheDocument());
  });

  it('shows 4 situacao options initially unselected', async () => {
    renderPointDetailsModal();
    await waitFor(() => expect(screen.getByText(/Situa\u00e7\u00e3o do Ponto/i)).toBeInTheDocument());
    const situacaoButtons = screen.getAllByRole('button', { name: /Devolu\u00e7\u00e3o de Saque|Fundo de Quadra|Passada|Rede/ });
    expect(situacaoButtons).toHaveLength(4);
    situacaoButtons.forEach((btn) => {
      expect(btn).not.toHaveAttribute('aria-pressed', 'true');
      expect(btn.getAttribute('aria-pressed')).not.toBe('true');
    });
  });

  it('Confirm button disabled initially and Cancel button visible', async () => {
    renderPointDetailsModal();
    await waitFor(() => expect(screen.getByText(/Vencedor do Ponto/i)).toBeInTheDocument());
    expect(screen.getByText('Confirmar Ponto')).toBeDisabled();
    expect(screen.getByText('Cancelar')).toBeInTheDocument();
  });

  it('shows Tipo section after selecting situacao', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player2', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Devolução de Saque' });
    await waitFor(() => expect(screen.getByText(/Resultado do Ponto/i)).toBeInTheDocument());
  });

  it('shows correct Tipo options for devolucao + devolvedor', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player2', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Devolução de Saque' });
    await waitFor(() => expect(screen.getByText(/Resultado do Ponto/i)).toBeInTheDocument());
    expect(screen.getAllByRole('button', { name: /Winner|Erro N\u00e3o For\u00e7ado|Erro For\u00e7ado/ })).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Winner' })).toBeInTheDocument();
  });

  it('shows correct Tipo options for devolucao + sacador', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Devolução de Saque' });
    await waitFor(() => expect(screen.getByText(/Resultado do Ponto/i)).toBeInTheDocument());
    expect(screen.getAllByRole('button', { name: /Winner|Erro N\u00e3o For\u00e7ado|Erro For\u00e7ado/ })).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Erro Não Forçado' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Erro Forçado' })).toBeInTheDocument();
  });

  it('shows correct Tipo options for fundo', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Fundo de Quadra' });
    await waitFor(() => expect(screen.getByText(/Resultado do Ponto/i)).toBeInTheDocument());
    expect(screen.getAllByRole('button', { name: /Winner|Erro N\u00e3o For\u00e7ado|Erro For\u00e7ado/ })).toHaveLength(3);
  });

  it('shows Golpe section and fh/bh for vencedor + fundo + winner', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player1', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Fundo de Quadra', tipo: 'Winner' });
    await waitFor(() => expect(screen.getByText(/Golpe/i)).toBeInTheDocument());
    expect(screen.getAllByRole('button', { name: /Forehand|Backhand/ })).toHaveLength(2);
  });

  it('shows vfh, vbh, smash for passada + non-winner', async () => {
    renderPointDetailsModal({ winnerPlayerSide: 'player2', currentServer: 'player1' });
    await selectCascadeSteps({ situacao: 'Passada', tipo: 'Erro Não Forçado' });
    await waitFor(() => expect(screen.getByText(/Golpe/i)).toBeInTheDocument());
    expect(screen.getAllByRole('button', { name: /Voleio FH|Voleio BH|Smash/ })).toHaveLength(3);
  });
});
