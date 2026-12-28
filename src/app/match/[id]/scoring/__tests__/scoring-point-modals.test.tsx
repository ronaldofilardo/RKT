/** @jest-environment jsdom */
import { fireEvent, render, screen } from '@testing-library/react';
import { MatchPointConfirmModal } from '@/components/scoring/MatchPointConfirmModal';
import { PointDetailsModalBlock } from '../scoring-point-modals';

jest.mock('@/components/scoring/PointDetailsModal', () => ({
  PointDetailsModal: ({ onConfirm, onCancel, disableKeyboard }: any) => (
    <div data-testid="point-details-modal" data-disable-keyboard={String(Boolean(disableKeyboard))}>
      <button type="button" onClick={() => onConfirm({ vencedor: 'sacador', situacao: 'fundo', tipo: 'winner', golpe: 'fh', previewBalls: 1 })}>
        Confirmar Ponto
      </button>
      <button type="button" onClick={onCancel}>Cancelar Detalhes</button>
    </div>
  ),
}));

const baseProps = () => ({
  state: { fontScale: 1, modalParams: { winner: 'player1' }, close: jest.fn(), toast: jest.fn() } as any,
  handlers: { confirmPointDetails: jest.fn() } as any,
  derived: {
    activeServerId: 'p1',
    activeReceiverId: 'p2',
    effectiveScoreState: {
      server: 'player1',
      isFinished: false,
      setsWon: { player1: 1, player2: 0 },
      sets: [{ player1: 5, player2: 4, isTiebreak: false, tiebreakScore: null }],
      currentGame: { player1: 3, player2: 0, isDeuce: false, secondServe: false },
    },
  } as any,
  match: {
    id: 'm1',
    matchType: 'SINGLES',
    format: 'BEST_OF_3',
    player1: { id: 'p1', name: 'Ana' },
    player2: { id: 'p2', name: 'Bia' },
  } as any,
  annotation: { flow: { winner: 'player1' }, cancelAnnotation: jest.fn(), tipo: 'winner', situacao: 'fundo' } as any,
});

describe('MatchPointConfirmModal & PointDetailsModalBlock', () => {
  it('renderiza MatchPointConfirmModal via portal em document.body com z-[2100]', () => {
    const { container } = render(
      <MatchPointConfirmModal winnerName="Ana" onConfirm={jest.fn()} onCancel={jest.fn()} />,
    );
    expect(container.firstChild).toBeNull();
    const dialog = screen.getByRole('alertdialog', { name: 'Ponto da Partida (Match Point)' });
    expect(dialog.parentElement).toHaveClass('z-[2100]');
    expect(document.body).toContainElement(dialog);
  });

  it('abre confirmação em Match Point pela cascata e chama confirmPointDetails ao confirmar', () => {
    const props = baseProps();
    render(<PointDetailsModalBlock {...props} />);

    fireEvent.click(screen.getByText('Confirmar Ponto'));
    expect(props.handlers.confirmPointDetails).not.toHaveBeenCalled();
    expect(screen.getByTestId('point-details-modal')).toHaveAttribute('data-disable-keyboard', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(props.handlers.confirmPointDetails).toHaveBeenCalledTimes(1);
  });

  it('permite fechar MatchPointConfirmModal com Escape sem fechar PointDetailsModal', () => {
    const props = baseProps();
    render(<PointDetailsModalBlock {...props} />);

    fireEvent.click(screen.getByText('Confirmar Ponto'));
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('alertdialog', { name: 'Ponto da Partida (Match Point)' })).toBeNull();
    expect(props.state.close).not.toHaveBeenCalled();
    expect(screen.getByTestId('point-details-modal')).toHaveAttribute('data-disable-keyboard', 'false');
  });
});
