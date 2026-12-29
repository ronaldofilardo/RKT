import type { AthleteStatus } from './athlete-table.types';

const STATUS_STYLE: Record<AthleteStatus, { label: string; className: string }> = {
  ACTIVE: { label: 'Ativo', className: 'bg-telemetry-volt/20 text-telemetry-volt' },
  PASSWORD_PENDING: { label: 'Senha pendente', className: 'bg-telemetry-alert/20 text-telemetry-alert' },
  NO_ACCOUNT: { label: 'Sem conta', className: 'bg-telemetry-text-muted/20 text-telemetry-text-muted' },
  AVULSO: { label: 'Avulso', className: 'bg-telemetry-blue/15 text-telemetry-blue border border-telemetry-blue/30' },
};

export function AthleteStatusBadge({
  status,
  clubStatus,
  isMinor,
  guardianStatus,
}: {
  status: AthleteStatus;
  clubStatus?: 'ACTIVE' | 'INACTIVE';
  isMinor?: boolean;
  guardianStatus?: AthleteStatus;
}) {
  if (clubStatus === 'INACTIVE') {
    return (
      <span className="inline-block whitespace-nowrap px-2 py-0.5 rounded text-xs font-semibold bg-telemetry-text-muted/20 text-telemetry-text-muted">
        Inativo
      </span>
    );
  }
  if (isMinor) {
    const aStyle = STATUS_STYLE[status] ?? STATUS_STYLE.NO_ACCOUNT;
    const gStyle = STATUS_STYLE[guardianStatus ?? 'NO_ACCOUNT'] ?? STATUS_STYLE.NO_ACCOUNT;
    return (
      <div className="flex flex-col items-start gap-1">
        <span className={`inline-block whitespace-nowrap px-2 py-0.5 rounded text-[11px] font-semibold ${aStyle.className}`}>
          Atleta: {aStyle.label}
        </span>
        <span className={`inline-block whitespace-nowrap px-2 py-0.5 rounded text-[11px] font-semibold ${gStyle.className}`}>
          Resp.: {gStyle.label}
        </span>
      </div>
    );
  }
  const style = STATUS_STYLE[status] ?? STATUS_STYLE.NO_ACCOUNT;
  return (
    <span className={`inline-block whitespace-nowrap px-2 py-0.5 rounded text-xs font-semibold ${style.className}`}>
      {style.label}
    </span>
  );
}
