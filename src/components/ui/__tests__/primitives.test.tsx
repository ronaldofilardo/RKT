/** @jest-environment jsdom */
import { fireEvent, render, screen } from '@testing-library/react';
import { Button } from '../button';
import { Tabs } from '../tabs';

describe('UI primitives — Button e Tabs', () => {
  it('Button aplica aria-busy e desabilita quando isLoading=true', () => {
    render(<Button isLoading>Salvando</Button>);
    const btn = screen.getByRole('button', { name: 'Salvando' });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
  });

  it('Button renderiza variante volt com text-telemetry-base', () => {
    render(<Button variant="volt">Confirmar</Button>);
    const btn = screen.getByRole('button', { name: 'Confirmar' });
    expect(btn.className).toContain('bg-telemetry-volt');
    expect(btn.className).toContain('text-telemetry-base');
  });

  it('Tabs expõe role="tablist", role="tab" e aria-selected corretamente', () => {
    const onChange = jest.fn();
    render(
      <Tabs
        ariaLabel="Seções"
        activeKey="a"
        onChange={onChange}
        items={[{ key: 'a', label: 'Aba A' }, { key: 'b', label: 'Aba B', badge: 2 }]}
      />,
    );
    expect(screen.getByRole('tablist', { name: 'Seções' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Aba A' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: /Aba B/ })).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('Tabs navega entre abas com ArrowRight', () => {
    const onChange = jest.fn();
    render(
      <Tabs
        ariaLabel="Seções"
        activeKey="a"
        onChange={onChange}
        items={[{ key: 'a', label: 'Aba A' }, { key: 'b', label: 'Aba B' }]}
      />,
    );
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Aba A' }), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('b');
  });
});
