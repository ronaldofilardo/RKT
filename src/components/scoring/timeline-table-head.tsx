const COL_WIDTHS_DEFAULT = [
  '3%', '3.5%', '3.5%', '3.5%', '4.5%',
  '3%', '3%', '3%', '4%', '4%',
  '3%', '3%', '3%', '4%', '4%',
  '5%', '5%', '4%', '4%', '4%', '4%', '4%', '4%', '5%', '7%',
];

const COL_WIDTHS_MATCH_TB = [
  '3%', '3.5%', '3.5%', '5.5%',
  '3%', '3%', '3%', '4%', '4%',
  '3%', '3%', '3%', '4%', '4%',
  '5%', '5%', '4%', '4%', '4%', '4%', '4%', '4%', '6%', '8.5%',
];

export function TimelineTableHead({ isMatchTb }: { isMatchTb?: boolean }) {
  const colWidths = isMatchTb ? COL_WIDTHS_MATCH_TB : COL_WIDTHS_DEFAULT;
  return (
    <>
      <colgroup>
        {colWidths.map((width, i) => (
          <col key={i} style={{ width }} />
        ))}
      </colgroup>
      <thead className="sticky top-0 z-20 shadow-sm">
        <tr className="bg-telemetry-elevated border-b border-telemetry-border/10">
          <th colSpan={3} className="px-1.5 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-0 left-0 bg-telemetry-elevated z-30 border-r border-telemetry-border/10">Set</th>
          <th colSpan={isMatchTb ? 1 : 2} className="px-1.5 py-1 text-center text-xs font-semibold text-telemetry-text-muted border-r border-telemetry-border/10 sticky top-0 bg-telemetry-elevated z-20">Placar</th>
          <th colSpan={5} className="px-1.5 py-1 text-center text-xs font-semibold text-telemetry-text-muted border-r border-telemetry-border/10 sticky top-0 bg-telemetry-elevated z-20">1º Saque</th>
          <th colSpan={5} className="px-1.5 py-1 text-center text-xs font-semibold text-telemetry-text-muted border-r border-telemetry-border/10 sticky top-0 bg-telemetry-elevated z-20">2º Saque</th>
          <th rowSpan={2} className="px-1.5 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-0 bg-telemetry-elevated z-20">Situação</th>
          <th rowSpan={2} aria-label="TIPO (ENF, EF, W)" className="px-1.5 py-1 text-center text-xs font-semibold text-telemetry-text-muted border-l border-telemetry-border/10 sticky top-0 bg-telemetry-elevated z-20">
            <div className="flex flex-col leading-tight">
              <span>Tipo</span>
              <span className="text-xs font-normal text-telemetry-text-muted/70">ENF, EF, W</span>
            </div>
          </th>
          <th rowSpan={2} className="px-1.5 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-0 bg-telemetry-elevated z-20">Erro</th>
          <th rowSpan={2} className="px-1.5 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-0 bg-telemetry-elevated z-20">Onde</th>
          <th rowSpan={2} className="px-1.5 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-0 bg-telemetry-elevated z-20">Golpe</th>
          <th rowSpan={2} className="px-1.5 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-0 bg-telemetry-elevated z-20">Efeito</th>
          <th rowSpan={2} className="px-1.5 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-0 bg-telemetry-elevated z-20">Direção</th>
          <th rowSpan={2} className="px-1.5 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-0 bg-telemetry-elevated z-20">Especial</th>
          <th rowSpan={2} className="px-1.5 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-0 bg-telemetry-elevated z-20">Rally</th>
          <th rowSpan={2} title="Observações, áudio e quique" aria-label="Observações, áudio e quique" className="px-1.5 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-0 bg-telemetry-elevated z-20">Obs</th>
        </tr>
        <tr className="bg-telemetry-card border-b border-telemetry-border/5">
          <th className="px-1 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-[24px] left-0 bg-telemetry-card z-30">no.</th>
          <th className="px-1 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-[24px] left-[3%] bg-telemetry-card z-30">Sac</th>
          <th className="px-1 py-1 text-center text-xs font-semibold text-telemetry-text-muted border-r border-telemetry-border/10 sticky top-[24px] left-[6.5%] bg-telemetry-card z-30">Venc</th>
          {!isMatchTb && (
            <th className="px-1 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-[24px] bg-telemetry-card z-20">Games</th>
          )}
          <th className="px-1 py-1 text-center text-xs font-semibold text-telemetry-text-muted border-r border-telemetry-border/10 sticky top-[24px] bg-telemetry-card z-20">Pontos</th>
          <th className="px-1 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-[24px] bg-telemetry-card z-20">Ace</th>
          <th className="px-1 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-[24px] bg-telemetry-card z-20">Out</th>
          <th className="px-1 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-[24px] bg-telemetry-card z-20">Net</th>
          <th className="px-1 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-[24px] bg-telemetry-card z-20">Efe</th>
          <th className="px-1 py-1 text-center text-xs font-semibold text-telemetry-text-muted border-r border-telemetry-border/10 sticky top-[24px] bg-telemetry-card z-20">Dir</th>
          <th className="px-1 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-[24px] bg-telemetry-card z-20">Ace</th>
          <th className="px-1 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-[24px] bg-telemetry-card z-20">Out</th>
          <th className="px-1 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-[24px] bg-telemetry-card z-20">Net</th>
          <th className="px-1 py-1 text-center text-xs font-semibold text-telemetry-text-muted sticky top-[24px] bg-telemetry-card z-20">Efe</th>
          <th className="px-1 py-1 text-center text-xs font-semibold text-telemetry-text-muted border-r border-telemetry-border/10 sticky top-[24px] bg-telemetry-card z-20">Dir</th>
        </tr>
      </thead>
    </>
  );
}
