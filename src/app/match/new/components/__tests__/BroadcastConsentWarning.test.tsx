/** @jest-environment jsdom */
import { render, screen } from '@testing-library/react';
import { BroadcastConsentWarning } from '../BroadcastConsentWarning';

describe('BroadcastConsentWarning', () => {
  it('não renderiza nada quando não há atletas bloqueados', () => {
    const { container } = render(<BroadcastConsentWarning blockedNames={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('exibe aviso acessível com nomes dos atletas e regra de círculo autorizado', () => {
    render(<BroadcastConsentWarning blockedNames={['Lucas Jr', 'Ana Jr']} />);

    const alert = screen.getByRole('status');
    expect(alert).toHaveTextContent('Lucas Jr, Ana Jr');
    expect(alert).toHaveTextContent('Compartilhada no círculo');
    expect(alert).toHaveTextContent('Pública');
    expect(alert).toHaveTextContent('nome do menor é exibido normalmente');
  });
});
