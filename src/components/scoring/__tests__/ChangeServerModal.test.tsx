/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ChangeServerModal } from '../ChangeServerModal';
import type { MatchData } from '@/hooks/useScoringHandlers.types';

const singlesMatch = {
  id: 'm-singles',
  player1Id: 'p1',
  player2Id: 'p2',
  player1: { id: 'p1', name: 'Carlos Alcaraz' },
  player2: { id: 'p2', name: 'Jannik Sinner' },
  matchType: 'SINGLES',
  format: 'BEST_OF_3',
  status: 'IN_PROGRESS',
  courtType: 'HARD',
  initialServerId: 'p1',
} as unknown as MatchData;

const doublesMatch = {
  ...singlesMatch,
  id: 'm-doubles',
  player1Partner: { id: 'p1p', name: 'Rafael Nadal' },
  player2: { id: 'p2', name: 'Novak Djokovic' },
  player2Partner: { id: 'p2p', name: 'Roger Federer' },
  matchType: 'DOUBLES',
  courtType: 'CLAY',
} as unknown as MatchData;

describe('ChangeServerModal — Simples', () => {
  it('exibe diálogo de confirmação com aviso de bloqueio e confirma troca', async () => {
    const onSelectServer = jest.fn();
    render(<ChangeServerModal isOpen={true} onClose={jest.fn()} match={singlesMatch} activeServerId="p1" onSelectServer={onSelectServer} />);
    expect(screen.getByText('Inverter sacador inicial')).toBeInTheDocument();
    expect(screen.getByText(/Jannik Sinner/)).toBeInTheDocument();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Confirmar troca/i })); });
    expect(onSelectServer).toHaveBeenCalledWith('p2');
  });

  it('inverte corretamente mesmo quando activeServerId é omitido', async () => {
    const onSelectServer = jest.fn();
    const matchWithState = { ...singlesMatch, scoreState: { server: 'player1' } as unknown as MatchData['scoreState'] };
    render(<ChangeServerModal isOpen={true} onClose={jest.fn()} match={matchWithState} onSelectServer={onSelectServer} />);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Confirmar troca/i })); });
    expect(onSelectServer).toHaveBeenCalledWith('p2');
  });

  it('cancela sem chamar onSelectServer ao clicar Cancelar', () => {
    const onSelectServer = jest.fn();
    const onClose = jest.fn();
    render(<ChangeServerModal isOpen={true} onClose={onClose} match={singlesMatch} activeServerId="p1" onSelectServer={onSelectServer} />);
    fireEvent.click(screen.getByRole('button', { name: /Cancelar/i }));
    expect(onSelectServer).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });
});

describe('ChangeServerModal — Duplas', () => {
  it('desabilita Confirmar enquanto o atleta selecionado for o sacador atual', () => {
    render(<ChangeServerModal isOpen={true} onClose={jest.fn()} match={doublesMatch} activeServerId="p1" onSelectServer={jest.fn()} />);
    expect(screen.getByText('Corrigir Sacador do Game')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Confirmar$/i })).toBeDisabled();
  });

  it('move o selo Saca ao selecionar atleta e só envia ao clicar Confirmar', async () => {
    const onSelectServer = jest.fn().mockResolvedValue({ success: true });
    const onClose = jest.fn();
    render(<ChangeServerModal isOpen={true} onClose={onClose} match={doublesMatch} activeServerId="p1" onSelectServer={onSelectServer} />);

    fireEvent.click(screen.getByRole('button', { name: /R\. Nadal/i }));
    expect(onSelectServer).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /R\. Nadal/i })).toHaveTextContent('Saca');
    expect(screen.getByRole('button', { name: /^Confirmar$/i })).toBeEnabled();

    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /^Confirmar$/i })); });
    expect(onSelectServer).toHaveBeenCalledWith('p1p');
    expect(onClose).toHaveBeenCalled();
  });

  it('permite selecionar jogador da Dupla 2 e confirmar troca', async () => {
    const onSelectServer = jest.fn().mockResolvedValue({ success: true });
    render(<ChangeServerModal isOpen={true} onClose={jest.fn()} match={doublesMatch} activeServerId="p1" onSelectServer={onSelectServer} />);
    fireEvent.click(screen.getByRole('button', { name: /R\. Federer/i }));
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /^Confirmar$/i })); });
    expect(onSelectServer).toHaveBeenCalledWith('p2p');
  });

  it('não fecha o modal quando onSelectServer retorna { success: false }', async () => {
    const onSelectServer = jest.fn().mockResolvedValue({ success: false });
    const onClose = jest.fn();
    render(<ChangeServerModal isOpen={true} onClose={onClose} match={doublesMatch} activeServerId="p1" onSelectServer={onSelectServer} />);
    fireEvent.click(screen.getByRole('button', { name: /R\. Nadal/i }));
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /^Confirmar$/i })); });
    expect(onSelectServer).toHaveBeenCalledWith('p1p');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('fecha o modal ao pressionar Escape quando não está submetendo', () => {
    const onClose = jest.fn();
    render(<ChangeServerModal isOpen={true} onClose={onClose} match={doublesMatch} activeServerId="p1" onSelectServer={jest.fn()} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });
});
