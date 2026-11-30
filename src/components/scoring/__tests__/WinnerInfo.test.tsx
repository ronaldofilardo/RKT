/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { WinnerInfo } from '../WinnerInfo';

describe('WinnerInfo', () => {
  it('exibe título de erro unificado com nome do perdedor (erro_forcado)', () => {
    render(<WinnerInfo vencedor="sacador" winnerName="Carlos" loserName="Felipe" tipo="erro_forcado" />);
    expect(screen.getByText('Como foi o erro de Felipe?')).toBeInTheDocument();
  });

  it('exibe título de erro unificado com nome do perdedor (erro_nao_forcado)', () => {
    render(<WinnerInfo vencedor="devolvedor" winnerName="Felipe" loserName="Carlos" tipo="erro_nao_forcado" />);
    expect(screen.getByText('Como foi o erro de Carlos?')).toBeInTheDocument();
  });

  it('exibe título de winner com nome do vencedor', () => {
    render(<WinnerInfo vencedor="sacador" winnerName="Carlos" loserName="Felipe" tipo="winner" />);
    expect(screen.getByText('Como foi o winner de Carlos?')).toBeInTheDocument();
  });

  it('exibe título padrão quando tipo não é fornecido', () => {
    render(<WinnerInfo vencedor="sacador" winnerName="Carlos" />);
    expect(screen.getByText('Vencedor do Ponto')).toBeInTheDocument();
  });
});
