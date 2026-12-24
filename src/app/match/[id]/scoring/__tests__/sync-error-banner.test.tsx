/**
 * @jest-environment jsdom
 */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { SyncErrorBanner } from '../scoring-page-screens';

describe('SyncErrorBanner', () => {
  it('exibe aviso não bloqueante e dispara onDismiss ao fechar', () => {
    const onDismiss = jest.fn();
    render(
      <SyncErrorBanner
        message="Falha ao sincronizar com o servidor"
        onDismiss={onDismiss}
      />,
    );

    expect(screen.getByTestId('sync-error-banner')).toHaveTextContent(
      'Falha ao sincronizar com o servidor',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
