import type { AthleteTableRowActions, AthleteTableRowData } from './athlete-table.types';
import { AthleteRankingsCell } from './athlete-rankings-cell';
import { AthleteRowActions } from './athlete-row-actions';
import { AthleteStatusBadge } from './athlete-status-badge';
import { computeAthleteAge, formatAthleteCpf, formatBirthDate, genderShortLabel } from '@/lib/athlete-labels.logic';

interface AthleteTableRowProps {
  athlete: AthleteTableRowData;
  actions: AthleteTableRowActions;
  selectable?: boolean;
  showOrigin?: boolean;
  selected?: boolean;
  onSelect?: (checked: boolean) => void;
}

export function AthleteTableRow({
  athlete: a, actions, selectable, showOrigin, selected, onSelect,
}: AthleteTableRowProps) {
  const birthDateLabel = formatBirthDate(a.birthDate);
  const createdDateLabel = formatBirthDate(a.createdAt);
  const age = computeAthleteAge(a.birthDate, a.age);
  const genderText = genderShortLabel(a.gender);
  const profileParts = [genderText !== '-' ? genderText : null, age != null ? `${age} anos` : null].filter(Boolean);

  return (
    <tr className="border-b border-telemetry-border/10 hover:bg-telemetry-elevated/30 transition-colors">
      {selectable && (
        <td className="px-3 py-3 text-sm">
          <input
            id={`atleta-select-${a.id}`} type="checkbox" aria-label={`Selecionar ${a.name}`}
            checked={Boolean(selected)} onChange={(e) => onSelect?.(e.target.checked)}
            className="w-4 h-4 text-telemetry-blue border-telemetry-border/30 rounded"
          />
        </td>
      )}
      <td className="px-3 py-3 text-sm font-medium">
        <div className="flex flex-col items-start gap-0.5 min-w-0">
          {actions.onView ? (
            <button
              type="button" onClick={actions.onView} title={`Visualizar ficha de ${a.name}`}
              className="text-left font-medium text-telemetry-text-primary hover:text-telemetry-volt hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue rounded cursor-pointer transition-colors"
            >
              {a.name}
            </button>
          ) : (
            <span className="text-telemetry-text-primary">{a.name}</span>
          )}
          {a.nickname && <span className="text-xs text-telemetry-volt font-medium">@{a.nickname}</span>}
          {showOrigin && a.origin && <span className="text-xs text-telemetry-text-muted">{a.origin}</span>}
        </div>
      </td>
      <td className="px-3 py-3 text-xs text-telemetry-text-primary font-sans tabular-nums">{formatAthleteCpf(a.cpf, a.cpfLast2)}</td>
      <td className="px-3 py-3 text-xs">
        <div className="flex flex-col items-start gap-1">
          <span className="text-telemetry-text-primary">{profileParts.length > 0 ? profileParts.join(' · ') : '-'}</span>
          {a.isMinor && (
            <span title="Atleta menor de 18 anos sob regime de tutela legal" className="px-1.5 py-0.5 rounded text-xs font-semibold bg-telemetry-alert/15 text-telemetry-alert border border-telemetry-alert/35 whitespace-nowrap">
              Menor (Tutela)
            </span>
          )}
        </div>
      </td>
      <td className="px-3 py-3 text-xs">
        <div className="grid grid-cols-[auto_auto] gap-x-2 gap-y-1 text-xs items-center">
          <span className="text-xs text-telemetry-text-muted">Nasc.</span>
          {birthDateLabel ? (
            <span className="text-telemetry-text-primary font-sans tabular-nums">{birthDateLabel}</span>
          ) : (
            <span title="Data de nascimento não informada" className="px-1.5 py-0.5 rounded text-xs font-bold bg-telemetry-alert/20 text-telemetry-alert border border-telemetry-alert/40">
              Informar data
            </span>
          )}
          <span className="text-xs text-telemetry-text-muted">Cad.</span>
          <span className="text-telemetry-text-primary font-sans tabular-nums">{createdDateLabel || '-'}</span>
        </div>
      </td>
      <td className="px-3 py-3 text-sm"><AthleteRankingsCell rankings={a.rankings} /></td>
      <td className="px-3 py-3 text-sm"><AthleteStatusBadge status={a.status} clubStatus={a.clubStatus} isMinor={a.isMinor} guardianStatus={a.guardianStatus} /></td>
      <td className="px-3 py-3 text-sm w-[164px] text-right">
        <AthleteRowActions
          athlete={a} canDelete={Boolean(actions.canDelete)} isClubCoach={actions.isClubCoach}
          isUnder18={actions.isUnder18} isMinorConsented={actions.isMinorConsented}
          editLabel={actions.editLabel} editDisabledReason={actions.editDisabledReason}
          hasAccount={actions.hasAccount} onEdit={actions.onEdit} onDelete={actions.onDelete}
          onToggleActive={actions.onToggleActive} clubStatus={actions.clubStatus ?? a.clubStatus}
          togglingActive={actions.togglingActive}
          onGenerateLink={actions.onGenerateLink ? () => actions.onGenerateLink?.() : undefined}
          onEcaConsent={actions.onEcaConsent ? () => actions.onEcaConsent?.() : undefined}
          loadingLink={actions.loadingLink} layout="grid"
        />
      </td>
    </tr>
  );
}
