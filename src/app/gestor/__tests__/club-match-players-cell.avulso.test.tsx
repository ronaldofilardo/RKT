/** @jest-environment jsdom */
import { render, screen } from '@testing-library/react';
import { ClubMatchPlayersCell } from '../club-match-players-cell';
import { resolvePlayerAffiliation } from '../gestor-match-display.logic';
import type { ClubMatchItem } from '../types';

const baseMatch = {
  id: 'm-1',
  format: 'BEST_OF_3',
  state: 'FINISHED',
  createdAt: '2026-12-28T10:00:00Z',
  startedAt: null,
  finishedAt: null,
  createdByUserId: 'u-1',
  createdByUser: null,
  player1: { id: 'p-1', name: 'Ana Clube', isClubAthlete: true, userId: 'u-ana', identityStatus: 'CONFIRMED' },
  player2: { id: 'p-2', name: 'Carlos Adversário', isClubAthlete: false, userId: null, identityStatus: 'PROVISIONAL', birthDate: null },
} as ClubMatchItem;

describe('ClubMatchPlayersCell — badges de origem e Avulso', () => {
  it('exibe Meu clube e Avulso lado a lado no confronto', () => {
    const p1Aff = resolvePlayerAffiliation(baseMatch.player1, true);
    const p2Aff = resolvePlayerAffiliation(baseMatch.player2, false);

    render(
      <table>
        <tbody>
          <tr>
            <ClubMatchPlayersCell
              match={baseMatch}
              p1Aff={p1Aff}
              p2Aff={p2Aff}
              p1PartnerAff={null}
              p2PartnerAff={null}
            />
          </tr>
        </tbody>
      </table>,
    );

    expect(p1Aff).toEqual({ isOwn: true, isAvulso: false, originKind: 'OWN_CLUB', label: 'Meu clube' });
    expect(p2Aff).toEqual({ isOwn: false, isAvulso: true, originKind: 'AVULSO', label: 'Atleta avulso' });
    expect(screen.queryByText('Meu clube')).toBeNull();
    expect(screen.getByText('Avulso')).toBeTruthy();
  });

  it('exibe nome da academia do sistema (playerCts) para atleta de outro CT', () => {
    const academyMatch = {
      ...baseMatch,
      player2: {
        id: 'p-3',
        name: 'Bruno Externo',
        isClubAthlete: false,
        userId: 'u-bruno',
        identityStatus: 'CONFIRMED',
        playerCts: [{ status: 'ACTIVE', ct: { name: 'Academia Central' } }],
      },
    } as ClubMatchItem;
    const p1Aff = resolvePlayerAffiliation(academyMatch.player1, true);
    const p2Aff = resolvePlayerAffiliation(academyMatch.player2, false);

    render(
      <table>
        <tbody>
          <tr>
            <ClubMatchPlayersCell
              match={academyMatch}
              p1Aff={p1Aff}
              p2Aff={p2Aff}
              p1PartnerAff={null}
              p2PartnerAff={null}
            />
          </tr>
        </tbody>
      </table>,
    );

    expect(p2Aff).toEqual({ isOwn: false, isAvulso: false, originKind: 'ACADEMY', label: 'Academia Central' });
    expect(screen.getByText('Academia Central')).toBeTruthy();
  });
});
