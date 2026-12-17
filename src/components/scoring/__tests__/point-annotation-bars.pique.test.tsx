/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { PointAnnotationBars } from '@/components/scoring/PointAnnotationBars';

const baseProps = {
  isSelectWinner: false,
  howEnded: null as null | 'ACE',
  whereWinner: null,
  hasFirstServeError: false,
  onSelectHowEnded: jest.fn(),
  onSelectFault: jest.fn(),
  onConfirmServe: jest.fn(),
  onCancelServe: jest.fn(),
  onSelectWhereWinner: jest.fn(),
  onBack: jest.fn(),
  onCancel: jest.fn(),
};

describe('PointAnnotationBars — sem Quique inline abaixo de "Como terminou o ponto?"', () => {
  it('não renderiza botão ou quadra de Quique inline dentro das barras de anotação', () => {
    render(<PointAnnotationBars {...baseProps} />);
    expect(screen.queryByRole('button', { name: 'Marcar quique da bola' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Quadra — toque onde a bola pousou' })).not.toBeInTheDocument();
  });
});
