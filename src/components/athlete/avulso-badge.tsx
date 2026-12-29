interface AvulsoBadgeProps {
  label?: string;
  className?: string;
}

/**
 * Marcador visual canônico para Atleta Avulso (adversário sem conta, PROVISIONAL).
 * Usa tokens semânticos Telemetry (`telemetry-blue`) para contraste em claro/escuro.
 */
export function AvulsoBadge({ label = 'Avulso', className = '' }: AvulsoBadgeProps) {
  return (
    <span
      title="Atleta avulso (sem conta na plataforma)"
      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold leading-none whitespace-nowrap bg-telemetry-blue/15 text-telemetry-blue border border-telemetry-blue/30 shrink-0 ${className}`.trim()}
    >
      {label}
    </span>
  );
}
