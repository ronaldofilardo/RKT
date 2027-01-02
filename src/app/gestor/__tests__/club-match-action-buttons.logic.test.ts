import { deriveClubMatchActionFlags } from '../club-match-action-buttons.logic';
import { resolveClubMatchFinishTarget } from '../club-match-row-view.logic';
import { makeMatch } from './clubMatchesTableTestKit';
import type { ClubMatchGroup } from '../group-club-matches.logic';

describe('Ações do Gestor em partidas externas de terceiros', () => {
  it('oculta Editar e Excluir quando isClubOwned=false', () => {
    const m = { ...makeMatch('m-ext', 'IN_PROGRESS'), createdByUserId: 'u-terceiro', isClubOwned: false };
    const flags = deriveClubMatchActionFlags({
      match: m,
      isManager: true,
      isCreator: false,
      isClubOwned: false,
      hasOnAssign: true,
      hasOnAnnotate: true,
      hasOnFinish: false,
      hasOnEditInfo: true,
      hasOnDelete: true,
      hasOnDeleteRequest: false,
    });

    expect(flags.showAssign).toBe(true);
    expect(flags.showAnnotate).toBe(true);
    expect(flags.showEdit).toBe(false);
    expect(flags.showDelete).toBe(false);
    expect(flags.showFinish).toBe(false);
  });

  it('resolveClubMatchFinishTarget retorna null em partida externa quando gestor não está anotando', () => {
    const thirdParty = { ...makeMatch('m-ext', 'IN_PROGRESS'), createdByUserId: 'u-terceiro', isClubOwned: false };
    const group: ClubMatchGroup = { key: 'k-1', template: null, matches: [thirdParty], source: null };

    const target = resolveClubMatchFinishTarget(group, thirdParty, 'u-gestor', true, false, false);
    expect(target).toBeNull();
  });

  it('resolveClubMatchFinishTarget retorna apenas a anotação do gestor em partida externa', () => {
    const thirdParty = { ...makeMatch('m-ext', 'IN_PROGRESS'), createdByUserId: 'u-terceiro', isClubOwned: false };
    const gestorNote = { ...makeMatch('m-gestor', 'IN_PROGRESS'), createdByUserId: 'u-gestor', isClubOwned: true };
    const group: ClubMatchGroup = { key: 'k-1', template: null, matches: [thirdParty, gestorNote], source: null };

    const target = resolveClubMatchFinishTarget(group, thirdParty, 'u-gestor', true, false, false);
    expect(target?.id).toBe('m-gestor');
  });

  it('D1.B: oculta Indicar em partida PRIVATE/CIRCLE quando gestor não é o criador', () => {
    const m = { ...makeMatch('m-circle', 'SCHEDULED'), createdByUserId: 'coach-1', visibility: 'CIRCLE', eventScope: 'PRIVATE_CLUB' };
    const blocked = deriveClubMatchActionFlags({
      match: m, isManager: true, isCreator: false, isClubOwned: true, isPrivateOrCircle: true,
      hasOnAssign: true, hasOnAnnotate: true, hasOnFinish: false, hasOnDelete: true, hasOnDeleteRequest: false,
    });
    const allowed = deriveClubMatchActionFlags({
      match: m, isManager: true, isCreator: true, isClubOwned: true, isPrivateOrCircle: true,
      hasOnAssign: true, hasOnAnnotate: true, hasOnFinish: false, hasOnDelete: true, hasOnDeleteRequest: false,
    });
    expect(blocked.showAssign).toBe(false);
    expect(allowed.showAssign).toBe(true);
  });
});
