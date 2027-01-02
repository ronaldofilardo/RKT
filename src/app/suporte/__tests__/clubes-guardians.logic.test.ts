import { groupClubGuardians } from '../clubes.api';

describe('groupClubGuardians', () => {
  it('agrupa menores sob o mesmo responsável ordenados alfabeticamente', () => {
    const groups = groupClubGuardians([
      {
        id: 'p1', name: 'Maria Jordania',
        guardians: [{ guardianId: 'g1', name: 'Jordan Air', email: 'resp@gmail.com', relation: 'PAI' }],
      },
      {
        id: 'p2', name: 'João Jordania',
        guardians: [{ guardianId: 'g1', name: 'Jordan Air', email: 'resp@gmail.com', relation: 'PAI' }],
      },
      {
        id: 'p3', name: 'Ana Clara',
        guardians: [{ guardianId: 'g2', name: 'Bia Clara', email: 'bia@x.com', relation: 'MAE' }],
      },
    ]);

    expect(groups.map((g) => g.guardianId)).toEqual(['g2', 'g1']);
    expect(groups[1].minors.map((m) => m.name)).toEqual(['Maria Jordania', 'João Jordania']);
  });
});
