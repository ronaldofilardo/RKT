/**
 * @jest-environment jsdom
 */
import { screen, fireEvent } from '@testing-library/react';
import { renderPlayerCard } from './PlayerCardTestKit';

describe('PlayerCard — interações', () => {
  it('chama onPoint ao clicar', () => {
    const { props } = renderPlayerCard();
    fireEvent.click(screen.getByRole('button'));
    expect(props.onPoint).toHaveBeenCalledTimes(1);
  });

  it('chama onSwipeDown quando swipe down > 80px', () => {
    const { props, container } = renderPlayerCard();
    const button = container.querySelector('button')!;
    fireEvent.touchStart(button, { touches: [{ clientY: 100 }] });
    fireEvent.touchEnd(button, { changedTouches: [{ clientY: 200 }] });
    expect(props.onSwipeDown).toHaveBeenCalledTimes(1);
  });

  it('não chama onPoint no touchend curto (evita ghost click no backdrop)', () => {
    const { props, container } = renderPlayerCard();
    const button = container.querySelector('button')!;
    fireEvent.touchStart(button, { touches: [{ clientY: 100 }] });
    fireEvent.touchEnd(button, { changedTouches: [{ clientY: 150 }] });
    expect(props.onPoint).not.toHaveBeenCalled();
    fireEvent.click(button);
    expect(props.onPoint).toHaveBeenCalledTimes(1);
  });

  it('não chama onPoint quando click segue um swipe down > 80px', () => {
    const { props, container } = renderPlayerCard();
    const button = container.querySelector('button')!;
    fireEvent.touchStart(button, { touches: [{ clientY: 100 }] });
    fireEvent.touchEnd(button, { changedTouches: [{ clientY: 200 }] });
    fireEvent.click(button);
    expect(props.onSwipeDown).toHaveBeenCalledTimes(1);
    expect(props.onPoint).not.toHaveBeenCalled();
  });

  it('não duplica ponto quando touch seguido de click', () => {
    const { props, container } = renderPlayerCard();
    const button = container.querySelector('button')!;
    fireEvent.touchStart(button, { touches: [{ clientY: 100 }] });
    fireEvent.touchEnd(button, { changedTouches: [{ clientY: 150 }] });
    fireEvent.click(button);
    expect(props.onPoint).toHaveBeenCalledTimes(1);
  });

  it('desabilita o botão quando disabled', () => {
    renderPlayerCard({ disabled: true });
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('não mostra "Toque para marcar ponto" quando disabled', () => {
    renderPlayerCard({ disabled: true });
    expect(screen.queryByText('Toque para marcar ponto')).not.toBeInTheDocument();
  });

  it('não mostra "Toque para marcar ponto" quando isWinner', () => {
    renderPlayerCard({ isWinner: true });
    expect(screen.queryByText('Toque para marcar ponto')).not.toBeInTheDocument();
  });
});
