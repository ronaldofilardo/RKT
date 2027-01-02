import { AthleteRowEcaLinkButtons } from './athlete-row-eca-link-buttons';

interface AthleteRowActionsAthlete { id: string; name: string; }

interface AthleteRowActionsProps {
  athlete: AthleteRowActionsAthlete;
  canDelete: boolean;
  isClubCoach?: boolean;
  isUnder18?: boolean;
  isMinorConsented?: boolean;
  editLabel?: string;
  editDisabledReason?: string | null;
  hasAccount?: boolean;
  layout?: 'grid' | 'inline';
  clubStatus?: 'ACTIVE' | 'INACTIVE';
  togglingActive?: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive?: () => void;
  onGenerateLink?: (athlete: AthleteRowActionsAthlete) => void;
  onEcaConsent?: (athlete: AthleteRowActionsAthlete) => void;
  loadingLink?: boolean;
}

function EditActionButton({ label, disabledReason, athleteName, btnPad, onEdit }: {
  label: string; disabledReason: string | null; athleteName: string; btnPad: string; onEdit: () => void;
}) {
  if (disabledReason) {
    return (
      <button type="button" disabled aria-disabled="true" title={disabledReason} className={`inline-flex items-center gap-1 ${btnPad} bg-telemetry-elevated/50 border border-telemetry-border/5 text-telemetry-text-muted/40 font-medium rounded-lg cursor-not-allowed opacity-50 shadow-sm`}>
        {label}
      </button>
    );
  }
  return (
    <button type="button" onClick={onEdit} aria-label={label === 'Editar' ? undefined : `Ver ficha de ${athleteName}`} className={`inline-flex items-center gap-1 ${btnPad} bg-telemetry-blue text-white font-medium rounded-lg hover:opacity-90 transition-colors shadow-sm cursor-pointer`}>
      {label === 'Ver Ficha' && <span aria-hidden="true">👁️</span>}<span>{label}</span>
    </button>
  );
}

export function AthleteRowActions({
  athlete, canDelete, isClubCoach, isUnder18, isMinorConsented,
  editLabel, editDisabledReason, hasAccount, layout = 'inline',
  clubStatus = 'ACTIVE', togglingActive = false,
  onEdit, onDelete, onToggleActive, onGenerateLink, onEcaConsent, loadingLink,
}: AthleteRowActionsProps) {
  const label = editLabel ?? (isClubCoach && !isUnder18 ? 'Ver Ficha' : 'Editar');
  const disabledReason = editDisabledReason ?? (isClubCoach && isUnder18 ? 'Edição desabilitada para menores' : null);
  const containerClass = layout === 'grid' ? 'grid grid-cols-2 gap-1 w-[156px] ml-auto' : 'inline-flex flex-wrap items-center gap-1';
  const btnPad = layout === 'grid' ? 'justify-center px-2 py-1 text-xs' : 'px-2.5 py-1 text-xs sm:text-sm';
  const isInactive = clubStatus === 'INACTIVE';

  return (
    <div className={containerClass}>
      <AthleteRowEcaLinkButtons
        athlete={athlete} isUnder18={isUnder18} isMinorConsented={isMinorConsented}
        hasAccount={hasAccount} btnPad={btnPad} loadingLink={loadingLink}
        onGenerateLink={onGenerateLink} onEcaConsent={onEcaConsent}
      />
      <EditActionButton label={label} disabledReason={disabledReason} athleteName={athlete.name} btnPad={btnPad} onEdit={onEdit} />
      {onToggleActive && (
        <button
          type="button" onClick={onToggleActive} disabled={togglingActive} aria-busy={togglingActive}
          aria-label={isInactive ? `Reativar atleta ${athlete.name}` : `Inativar atleta ${athlete.name}`}
          className={`inline-flex items-center gap-1 ${btnPad} rounded-lg border font-medium transition-colors cursor-pointer disabled:opacity-50 ${
            isInactive
              ? 'bg-telemetry-volt/15 border-telemetry-volt/35 text-telemetry-volt hover:bg-telemetry-volt/25'
              : 'bg-telemetry-alert/15 border-telemetry-alert/35 text-telemetry-alert hover:bg-telemetry-alert/25'
          }`}
        >
          {togglingActive ? 'Salvando...' : (isInactive ? 'Reativar' : 'Inativar')}
        </button>
      )}
      {canDelete && (
        <button type="button" onClick={onDelete} aria-label={`Excluir atleta ${athlete.name}`} className={`inline-flex items-center gap-1 ${btnPad} bg-telemetry-alert/10 border border-telemetry-alert/30 text-telemetry-alert font-medium rounded-lg hover:bg-telemetry-alert/20 transition-colors cursor-pointer`}>
          Excluir
        </button>
      )}
    </div>
  );
}
