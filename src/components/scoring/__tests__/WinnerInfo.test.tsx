/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { WinnerInfo } from '../WinnerInfo';

describe('WinnerInfo', () => {
  it('exibe título de erro forçado com nome do perdedor', () => {
    render(<WinnerInfo vencedor="sacador" winnerName="Carlos" loserName="Felipe" tipo="erro_forcado" />);
    expect(screen.getByText('Como foi o erro forçado de Felipe?')).toBeInTheDocument();
    expect(screen.getByText('🎾 Sacador — Carlos')).toBeInTheDocument();
  });

  it('exibe título de erro não forçado com nome do perdedor', () => {
    render(<WinnerInfo vencedor="devolvedor" winnerName="Felipe" loserName="Carlos" tipo="erro_nao_forcado" />);
    expect(screen.getByText('Como foi o erro não forçado de Carlos?')).toBeInTheDocument();
    expect(screen.getByText('↩️ Devolvedor — Felipe')).toBeInTheDocument();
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
