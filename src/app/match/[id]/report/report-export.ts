import type { ReportData } from './report.types';
import { mapTimelinePointToCsvRow } from './report-export-row.logic';

const columns = [
  'no', 'ponto_para', 'sacador', 'games', 'pontos',
  '1s_ace', '1s_out', '1s_net', '1s_efeito', '1s_direcao',
  '2s_ace', '2s_out', '2s_net', '2s_efeito', '2s_direcao',
  'tipo', 'erro', 'onde_errou', 'situacao', 'golpe', 'efeito', 'direcao',
  'especial', 'rally', 'lado_saque', 'quique_x', 'quique_y', 'quique_lado', 'quique_escopo', 'nota', 'audio', 'audio_duration', 'audio_mime', 'anotacoes_json',
];

function csvValue(value: unknown): string {
  const text = value === null || value === undefined ? '' : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export function buildReportCsv(report: ReportData): string {
  const rows = report.timelinePoints.map(mapTimelinePointToCsvRow);
  return [columns, ...rows].map((row) => row.map(csvValue).join(';')).join('\n');
}

export function downloadReportCsv(report: ReportData): void {
  const blob = new Blob([`\ufeff${buildReportCsv(report)}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `relatorio-${report.matchId}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
