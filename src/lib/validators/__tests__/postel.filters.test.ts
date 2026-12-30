import { describe, expect, it } from '@jest/globals';
import { filterAndSortAdminUsers } from '@/app/admin/admin-users-table.logic';
import { filterAffiliateAthletes, INITIAL_AFFILIATES_FILTERS } from '@/app/gestor/affiliates-filter.logic';
import { filterMatches } from '@/app/matches/locate/locate-matches.logic';
import type { AdminUser } from '@/services/adminClient';

describe('Postel client-side filters', () => {
  const adminUsers = [
    { id: '1', name: 'João São Paulo', email: 'joao@rkt.com', cpf: '12345678901', role: 'USER', club: 'Tênis Club' },
  ] as AdminUser[];

  it('filtra AdminUsers ignorando acentos e pontuação de CPF', () => {
    expect(filterAndSortAdminUsers(adminUsers, 'joao sao', 'ALL', 'ALL', { field: null, direction: 'asc' })).toHaveLength(1);
    expect(filterAndSortAdminUsers(adminUsers, '123.456.789-01', 'ALL', 'ALL', { field: null, direction: 'asc' })).toHaveLength(1);
  });

  it('filtra AffiliateAthletes tolerando @nickname e acentos', () => {
    const athletes = [{ name: 'André Gonçalves', nickname: 'andre.g', clubName: 'São José' }];
    expect(filterAffiliateAthletes(athletes, { ...INITIAL_AFFILIATES_FILTERS, search: '@andre.g' })).toHaveLength(1);
    expect(filterAffiliateAthletes(athletes, { ...INITIAL_AFFILIATES_FILTERS, search: 'goncalves' })).toHaveLength(1);
    expect(filterAffiliateAthletes(athletes, { ...INITIAL_AFFILIATES_FILTERS, search: 'sao jose' })).toHaveLength(1);
  });

  it('filtra Matches ignorando acentos e espaços finais', () => {
    const matches = [{ id: 'm1', player1: { name: 'Fábio' }, player2: { name: 'Lúcia' }, tournamentName: 'Copa Verão', state: 'SCHEDULED' as const }];
    expect(filterMatches(matches, '  verao  ', 'ALL', '')).toHaveLength(1);
    expect(filterMatches(matches, 'fabio ', 'ALL', '')).toHaveLength(1);
  });
});
