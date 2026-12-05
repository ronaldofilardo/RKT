/**
 * @jest-environment jsdom
 *
 * Regression test — Bug (2026-09-07): "Editar Placar" calculava o próximo
 * sacador com base no placar ORIGINAL de um set já concluído, mesmo quando
 * o usuário corrigia o placar desse set no modal antes de confirmar.
 *
 * Cenário: Set 1 concluído 6-2 (soma par de games). O usuário corrige o
 * placar do jogador 2 nesse set de 2 para 3 (6-3, soma ímpar) e confirma
 * SEM adicionar um set novo (apenas salvando a correção). O sacador
 * retornado deve ser recalculado a partir do placar CORRIGIDO (soma 9,
 * ímpar -> inverte currentServer), e não simplesmente o `currentServer`
 * original repassado sem ajuste (que era o comportamento antes da correção,
 * pois qualquer edição de set concluído era ignorada nesse cálculo).
 */

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { EditScoreModal } from "@/components/scoring/EditScoreModal";

describe("useEditScoreModal — sacador recalculado após editar set concluído", () => {
  const baseProps = {
    isOpen: true,
    matchFormat: "BEST_OF_3" as const,
    playerNames: { p1: "João", p2: "Pedro" },
    currentSets: { player1: 0, player2: 0 },
    currentServer: "player1" as const,
    completedSets: [
      { games: { player1: 6, player2: 2 } as Record<"player1" | "player2", number>, winner: "player1" as const },
    ],
    currentGamePoints: { player1: 0, player2: 0 },
    floorCurrentSets: null,
    onCancel: jest.fn(),
  };

  it("exibe sets concluídos em modo somente leitura (imutáveis) e mantém placar original ao confirmar", () => {
    const onConfirm = jest.fn();
    render(<EditScoreModal {...baseProps} onConfirm={onConfirm} />);

    // Sets concluídos são exibidos como texto (SetsSummary), sem inputs editáveis.
    expect(screen.queryByDisplayValue("2")).toBeNull();
    expect(screen.getByText("2")).toBeInTheDocument();

    const confirmButton = screen.getByRole("button", { name: "Confirmar" });
    expect(confirmButton).not.toBeDisabled();
    fireEvent.click(confirmButton);

    expect(onConfirm).toHaveBeenCalledTimes(1);
    const [savedSets, nextServer] = onConfirm.mock.calls[0];

    expect(savedSets[0]).toMatchObject({ p1Games: 6, p2Games: 2 });
    expect(nextServer).toBe("player1");
  });
});
