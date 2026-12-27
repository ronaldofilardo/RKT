import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PointDetailsModal } from '@/components/scoring/PointDetailsModal';

export const mockOnConfirm = jest.fn();
export const mockOnCancel = jest.fn();

export function createIdleVoiceRecorder() {
  return {
    state: 'idle' as const,
    audioBlob: null,
    durationMs: 0,
    error: null,
    startRecording: jest.fn(),
    stopRecording: jest.fn(),
    playPreview: jest.fn(),
    clear: jest.fn(),
    stopPreview: jest.fn(),
  };
}

export function renderPointDetailsModal(overrides: Partial<{
  winnerPlayerSide: 'player1' | 'player2';
  currentServer: 'player1' | 'player2';
  player1Name: string;
  player2Name: string;
  fontScale: number;
}> = {}) {
  return render(
    <PointDetailsModal
      winnerPlayerSide={overrides.winnerPlayerSide ?? 'player1'}
      currentServer={overrides.currentServer ?? 'player1'}
      player1Name={overrides.player1Name ?? 'Alice'}
      player2Name={overrides.player2Name ?? 'Bob'}
      fontScale={overrides.fontScale ?? 1}
      onConfirm={mockOnConfirm}
      onCancel={mockOnCancel}
    />,
  );
}

export async function selectCascadeSteps(steps: { situacao: string; tipo?: string; golpe?: string; efeito?: string }) {
  await waitFor(() => expect(screen.getByText(/Situa\u00e7\u00e3o do Ponto/i)).toBeInTheDocument());
  fireEvent.click(screen.getByRole('button', { name: steps.situacao }));
  if (steps.tipo) {
    await waitFor(() => expect(screen.getByText(/Resultado do Ponto/i)).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: steps.tipo }));
  }
  if (steps.golpe) {
    await waitFor(() => expect(screen.getByText(/Golpe/i)).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: steps.golpe }));
  }
  if (steps.efeito) {
    await waitFor(() => expect(screen.getByText(/Efeito/i)).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: steps.efeito }));
  }
}
