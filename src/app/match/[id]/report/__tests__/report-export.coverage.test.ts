import type { TimelinePoint } from '@/core/scoring/types';
import { buildReportCsv } from '../report-export';
import type { ReportData } from '../report.types';

const point: TimelinePoint = {
  pointNumber: 1,
  winner: 'PLAYER_1',
  type: 'WINNER',
  server: 'player1',
  isFirstServe: true,
  isSecondServe: false,
  gameScore: { player1: 40, player2: 30 },
  gamesScore: { player1: 5, player2: 4 },
  setNumber: 1,
  isBreakPoint: true,
  isGameBall: false,
  isSetBall: false,
  rallyLength: 9,
  rallyDetails: null,
  note: 'observação do scout',
  zone: 'aberto',
  stroke: 'forehand',
  rawAnnotations: {
    sequenceNumber: 1,
    winnerId: 'player-1',
    serverId: 'player-1',
    type: 'WINNER',
    isFirstServe: true,
    isSecondServe: false,
    firstFaultDetail: { errorType: 'rede', serveEffect: 'slice', direction: 'aberto' },
    golpe: 'forehand',
    efeito: 'topspin',
    direcao: 'paralela',
    zone: 'aberto',
    duracao: 'longa',
    rallyLength: 9,
    note: 'observação do scout',
    audioNoteDuration: 12,
  },
  hasAudioNote: true,
  audioNoteDuration: 12,
  audioNoteMime: 'audio/webm',
  pointId: 'point-1',
  isTiebreak: false,
  gameIsDeuce: false,
  gameAdvantage: null,
  serveEffect: 'slice',
  serveDirection: 'aberto',
  firstFault: { errorType: 'rede', serveEffect: 'slice', direction: 'aberto' },
  pointDetails: {
    winnerId: 'player-1',
    type: 'WINNER',
    isFirstServe: true,
    isSecondServe: false,
    isLet: false,
    serverId: 'player-1',
    timestamp: 1000,
    rallyDetails: null,
    rallyLength: 9,
    firstFaultDetail: { errorType: 'rede', serveEffect: 'slice', direction: 'aberto' },
  },
};

const report = { matchId: 'match-1', timelinePoints: [point] } as ReportData;

describe('cobertura dos campos do relatório e exportação', () => {
  it('mantém todos os campos brutos da anotação no ponto exportável', () => {
    const csv = buildReportCsv(report);
    const expectedHeaders = ['no', 'ponto_para', 'sacador', 'games', 'pontos', '1s_ace', '1s_out', '1s_net', '1s_efeito', '1s_direcao', '2s_ace', '2s_out', '2s_net', '2s_efeito', '2s_direcao', 'tipo', 'situacao', 'golpe', 'efeito', 'direcao', 'especial', 'rally', 'lado_saque', 'quique_x', 'quique_y', 'quique_lado', 'nota', 'audio', 'anotacoes_json'];
    expectedHeaders.forEach((header) => expect(csv).toContain(header));
    ['observação do scout', 'slice', '9', 'sim', 'audioNoteDuration'].forEach((value) => expect(csv).toContain(value));
    expect(csv).toContain('sequenceNumber');
    expect(csv).toContain('winnerId');
    expect(csv).toContain('serverId');
    expect(csv).toContain('firstFaultDetail');
  });

  it('exporta colunas de quique/lado_saque e não vaza 2º saque em 1s_efeito/1s_direcao', () => {
    const secondServePoint: TimelinePoint = {
      ...point,
      courtSide: 'deuce',
      isFirstServe: false,
      isSecondServe: true,
      firstFault: { errorType: 'out' },
      secondServeOutcome: 'ace',
      serveEffect: 'kick',
      serveDirection: 'fechado',
      rallyDetails: { courtZone: { x: 42.5, y: 71, side: 'receiver' } } as unknown as TimelinePoint['rallyDetails'],
    };
    const [headerLine, rowLine] = buildReportCsv({ ...report, timelinePoints: [secondServePoint] }).split('\n');
    const cols = headerLine.split(';').map((c) => c.replaceAll('"', ''));
    const vals = rowLine.split(';').map((c) => c.replaceAll('"', ''));
    expect(vals[cols.indexOf('1s_efeito')]).toBe('');
    expect(vals[cols.indexOf('1s_direcao')]).toBe('');
    expect(vals[cols.indexOf('2s_efeito')]).toBe('kick');
    expect(vals[cols.indexOf('lado_saque')]).toBe('deuce');
    expect(vals[cols.indexOf('quique_x')]).toBe('42.5');
    expect(vals[cols.indexOf('quique_y')]).toBe('71');
    expect(vals[cols.indexOf('quique_lado')]).toBe('receiver');
    expect(vals[cols.indexOf('quique_escopo')]).toBe('target');
  });

  it('exporta áudio, duração e JSON bruto sem perder aspas', () => {
    const escapedPoint = { ...point, note: 'nota com "aspas"' };
    const csv = buildReportCsv({ ...report, timelinePoints: [escapedPoint] });
    expect(csv).toContain('"nota com ""aspas"""');
    expect(csv).toContain('12');
    expect(csv).toContain('audio/webm');
  });
});
