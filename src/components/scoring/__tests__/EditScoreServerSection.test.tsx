/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { EditScoreServerSection } from '../EditScoreServerSection';

describe('EditScoreServerSection — Seletor Explícito no Editar Placar', () => {
  it('em simples permite alternar quem saca no game', () => {
    const onSelectServer = jest.fn();

    render(
      <EditScoreServerSection
        currentServer="player1"
        selectedServer="player1"
        onSelectServer={onSelectServer}
        playerNames={{ p1: 'Alcaraz', p2: 'Sinner' }}
      />
    );

    expect(screen.getByText(/Sacador do game atual/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sinner' }));
    expect(onSelectServer).toHaveBeenCalledWith('player2');
  });

  it('em duplas lista os 4 atletas divididos por dupla', () => {
    const onSelectServer = jest.fn();

    render(
      <EditScoreServerSection
        currentServer="player1"
        selectedServer="player1"
        onSelectServer={onSelectServer}
        playerNames={{ p1: 'Alcaraz', p2: 'Djokovic' }}
        doubles={{
          player1PartnerName: 'Nadal',
          player2PartnerName: 'Federer',
          player1Id: 'p1',
          player1PartnerId: 'p1p',
          player2Id: 'p2',
          player2PartnerId: 'p2p',
        }}
      />
    );

    expect(screen.getByText('Dupla 1')).toBeInTheDocument();
    expect(screen.getByText('Dupla 2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Nadal' }));
    expect(onSelectServer).toHaveBeenCalledWith('player1', 'p1p');
  });
});
