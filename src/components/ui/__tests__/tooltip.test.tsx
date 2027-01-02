/**
 * @jest-environment jsdom
 */
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Tooltip } from '../tooltip';

describe('Tooltip', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('exibe tooltip após delay no hover e oculta ao sair', () => {
    jest.useFakeTimers();
    render(
      <Tooltip content="Desfazer último ponto" align="start">
        <button type="button">Voltar</button>
      </Tooltip>,
    );
    const btn = screen.getByRole('button', { name: 'Voltar' });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    fireEvent.mouseEnter(btn.parentElement!);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    act(() => { jest.advanceTimersByTime(800); });
    expect(screen.getByRole('tooltip')).toHaveTextContent('Desfazer último ponto');

    fireEvent.mouseLeave(btn.parentElement!);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('exibe tooltip imediatamente no foco e no hover após delay mesmo com botão interno disabled', () => {
    jest.useFakeTimers();
    render(
      <Tooltip content="Finalize o 2º saque" align="end">
        <button type="button" disabled>Corrigir</button>
      </Tooltip>,
    );
    const btn = screen.getByRole('button', { name: 'Corrigir' });
    fireEvent.focus(btn.parentElement!);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Finalize o 2º saque');
    fireEvent.blur(btn.parentElement!);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    fireEvent.mouseEnter(btn.parentElement!);
    act(() => { jest.advanceTimersByTime(800); });
    expect(screen.getByRole('tooltip')).toHaveTextContent('Finalize o 2º saque');
  });

  it('exibe tooltip com toque longo no celular sem bloquear toque rápido', () => {
    jest.useFakeTimers();
    render(
      <Tooltip content="Ver estatísticas">
        <button type="button">Stats</button>
      </Tooltip>,
    );
    const wrapper = screen.getByRole('button', { name: 'Stats' }).parentElement!;
    fireEvent.touchStart(wrapper);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    act(() => { jest.advanceTimersByTime(460); });
    expect(screen.getByRole('tooltip')).toHaveTextContent('Ver estatísticas');

    act(() => { jest.advanceTimersByTime(2300); });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    jest.useRealTimers();
  });
});
