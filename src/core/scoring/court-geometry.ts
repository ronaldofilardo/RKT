/**
 * Geometria canônica da meia-quadra com recuo externo clicável ("fora")
 * nas laterais e atrás da linha de fundo — compartilhada entre core, CourtClickPicker e CourtHeatmap.
 */
export const COURT_GEOMETRY = {
  viewW: 260,
  viewH: 440,
  courtX: 35,
  courtW: 190,
  courtRight: 225,
  netY: 12,
  baselineY: 365,
  singlesL: 59,
  singlesR: 201,
  serviceY: 202,
  centerX: 130,
  centerMarkLen: 10,
} as const;
