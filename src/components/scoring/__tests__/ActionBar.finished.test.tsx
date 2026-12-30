/**
 * @jest-environment jsdom
 */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ActionBar } from '@/components/scoring/ActionBar';

function renderFinishedBar(overrides: Partial<React.ComponentProps<typeof ActionBar>> = {}) {
  const onVoltar = jest.fn();
  const onComment = jest.fn();
  render(
    <ActionBar
      secondServe={false}
      serveStep="none"
      canUndo={true}
      canEdit={false}
      fontScale={1}
      isFinished={true}
      isProcessing={false}
      aceDetailsEnabled={false}
      dfDetailsEnabled={false}
      onAceDetailsToggle={jest.fn()}
      onDfDetailsToggle={jest.fn()}
      onVoltar={onVoltar}
      onFontSmaller={jest.fn()}
      onFontBigger={jest.fn()}
      onEditScore={jest.fn()}
      onComment={onComment}
      {...overrides}
    />,
  );
  return { onVoltar, onComment };
}

describe('ActionBar — pós-término da partida', () => {
  it('mantém Voltar e Comentar habilitados quando isFinished=true e canUndo=true', () => {
    const { onVoltar, onComment } = renderFinishedBar();
    const undoBtn = screen.getByTestId('undo-button');
    fireEvent.click(screen.getByTestId('more-actions-button'));
    const commentBtn = screen.getByRole('button', { name: 'Adicionar comentário' });

    expect(undoBtn).not.toBeDisabled();
    expect(commentBtn).not.toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Corrigir placar' })).not.toBeInTheDocument();

    fireEvent.click(undoBtn);
    fireEvent.click(commentBtn);
    expect(onVoltar).toHaveBeenCalledWith('none');
    expect(onComment).toHaveBeenCalledTimes(1);
  });

  it('desabilita Voltar e Comentar durante isProcessing=true', () => {
    renderFinishedBar({ isProcessing: true });
    fireEvent.click(screen.getByTestId('more-actions-button'));
    expect(screen.getByTestId('undo-button')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Adicionar comentário' })).toBeDisabled();
  });
});
