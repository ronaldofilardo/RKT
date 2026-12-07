/** @jest-environment jsdom */
import React from 'react';
import { render, screen, renderHook } from '@testing-library/react';
import { PointDetailsModal } from '../PointDetailsModal';
import { formReducer, initialForm } from '../point-details-reducer';
import { useDoublesHitterDefault, useHitterCandidates } from '../point-details-doubles-candidates.logic';
import { SectionRenderer } from '../SectionRenderer';

const doublesInfo = {
  player1: { id: 'p1', name: 'Carlos Silva' },
  player1Partner: { id: 'p1b', name: 'Pedro Lima' },
  player2: { id: 'p2', name: 'Rafael Souza' },
  player2Partner: { id: 'p2b', name: 'Bruno Alves' },
  activeServerId: 'p1',
  activeReceiverId: 'p2b',
  isDecidingPoint: false,
};

describe('Onda 2 Fatia 1 — Modal de Duplas', () => {
  it('exibe os nomes corretos da Dupla 2 como vencedora e Dupla 1 como perdedora quando winnerPlayerSide=player2', () => {
    render(
      <PointDetailsModal
        winnerPlayerSide="player2"
        currentServer="player1"
        player1Name="Carlos Silva"
        player2Name="Rafael Souza"
        fontScale={1}
        doubles={doublesInfo}
        howEnded="winner"
        whereWinner="sacando"
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />,
    );
    expect(screen.getByText(/Dupla 2 \(R\. Souza\/B\. Alves\)/)).toBeInTheDocument();
  });

  it('formReducer limpa hitterId em SET_TIPO e SET_SITUACAO mantendo receiverId', () => {
    const withHitter = { ...initialForm, situacao: 'saque' as const, tipo: 'winner' as const, hitterId: 'p1', receiverId: 'p2b' };
    const afterTipo = formReducer(withHitter, { type: 'SET_TIPO', value: 'erro_nao_forcado' });
    const afterSit = formReducer(withHitter, { type: 'SET_SITUACAO', value: 'devolucao' });

    expect(afterTipo.hitterId).toBeNull();
    expect(afterTipo.receiverId).toBe('p2b');
    expect(afterSit.hitterId).toBeNull();
    expect(afterSit.receiverId).toBe('p2b');
  });

  it('erro na devolução (situacao=saque + erro) preenche activeReceiverId e exibe Quem errou?', () => {
    const dispatch = jest.fn();
    const form = { ...initialForm, situacao: 'saque' as const, tipo: 'erro_nao_forcado' as const };
    const { result } = renderHook(() => {
      const candidates = useHitterCandidates(doublesInfo, form, 'player1');
      useDoublesHitterDefault(doublesInfo, form, candidates, dispatch);
      return candidates;
    });

    expect(result.current.map((c) => c.id)).toEqual(['p2', 'p2b']);
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_HITTER', value: 'p2b' });

    render(
      <SectionRenderer
        form={form}
        vencedor="sacador"
        dispatch={dispatch}
        refs={{ containerRef: { current: null }, tipoRef: { current: null }, golpeRef: { current: null }, subtipo1Ref: { current: null }, subtipo2Ref: { current: null }, efeitoRef: { current: null }, duracaoRef: { current: null }, direcaoRef: { current: null }, golpeEspRef: { current: null } }}
        hitterCandidates={result.current}
        isDoubles
        collapseErrorTypes
      />,
    );
    expect(screen.getByText('Quem errou?')).toBeInTheDocument();
  });
});
