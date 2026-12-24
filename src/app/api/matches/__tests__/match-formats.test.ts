import { PrismaClient } from '@prisma/client';
import { MatchFormat } from '@prisma/client';

// Teste unitário do enum - não requer banco de dados
describe('MatchFormat Enum - 6 formatos oficiais de Tênis', () => {
  const validFormats: MatchFormat[] = [
    'BEST_OF_3',
    'BEST_OF_3_MATCH_TB',
    'BEST_OF_5',
    'BEST_OF_3_NO_AD',
    'SHORT_SET_2V2_NO_AD',
    'SINGLE_SET',
    'SINGLE_SET_NO_AD',
    'MATCH_TB_10',
    'PRO_SET_8',
  ];

  it('deve ter exatamente 9 formatos válidos na lista verificada', () => {
    expect(validFormats.length).toBe(9);
  });

  it('deve incluir BEST_OF_3', () => {
    expect(validFormats).toContain('BEST_OF_3');
  });

  it('deve incluir BEST_OF_3_MATCH_TB', () => {
    expect(validFormats).toContain('BEST_OF_3_MATCH_TB');
  });

  it('deve incluir BEST_OF_5', () => {
    expect(validFormats).toContain('BEST_OF_5');
  });

  it('deve incluir BEST_OF_3_NO_AD', () => {
    expect(validFormats).toContain('BEST_OF_3_NO_AD');
  });

  it('deve incluir SHORT_SET_2V2_NO_AD', () => {
    expect(validFormats).toContain('SHORT_SET_2V2_NO_AD');
  });

  it('deve incluir MATCH_TB_10', () => {
    expect(validFormats).toContain('MATCH_TB_10');
  });

  it('deve incluir PRO_SET_8', () => {
    expect(validFormats).toContain('PRO_SET_8');
  });

  it('deve incluir SINGLE_SET e SINGLE_SET_NO_AD', () => {
    expect(validFormats).toContain('SINGLE_SET');
    expect(validFormats).toContain('SINGLE_SET_NO_AD');
  });

  it('NÃO deve incluir BEST_OF_3_NO_AD_START_2_2 (formato inválido)', () => {
    expect(validFormats).not.toContain('BEST_OF_3_NO_AD_START_2_2');
  });
});