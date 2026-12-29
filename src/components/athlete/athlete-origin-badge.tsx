import type { AthleteOriginKind } from '@/core/athlete/athlete-origin';
import { AvulsoBadge } from './avulso-badge';

interface AthleteOriginBadgeProps {
  kind: AthleteOriginKind;
  label: string;
  compact?: boolean;
  className?: string;
}

const ORIGIN_STYLES: Record<Exclude<AthleteOriginKind, 'AVULSO'>, string> = {
  OWN_CLUB: 'bg-telemetry-volt/15 text-telemetry-volt border-telemetry-volt/30',
  ACADEMY: 'bg-telemetry-elevated text-telemetry-text-primary border-telemetry-border/25',
  CLUB: 'bg-telemetry-elevated text-telemetry-text-primary border-telemetry-border/25',
  COACH: 'bg-telemetry-elevated/70 text-telemetry-text-secondary border-telemetry-border/20',
  INDEPENDENT: 'bg-telemetry-elevated/60 text-telemetry-text-muted border-telemetry-border/15',
};

/**
 * Badge visual canônico para origem do atleta (Meu clube, Academia/Clube,
 * Treinador, Independente ou Atleta Avulso).
 */
export function AthleteOriginBadge({
  kind,
  label,
  compact = false,
  className = '',
}: AthleteOriginBadgeProps) {
  if (kind === 'AVULSO') {
    return <AvulsoBadge label={compact ? 'Avulso' : label} className={className} />;
  }
  const maxWidth = compact ? 'max-w-[110px]' : 'max-w-[160px]';
  return (
    <span
      title={label}
      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium leading-none border shrink-0 ${ORIGIN_STYLES[kind]} ${className}`.trim()}
    >
      <span className={`truncate ${maxWidth}`}>{label}</span>
    </span>
  );
}
