import { ShieldCheckIcon, LinkIcon } from './athlete-row-icons';

interface AthleteLite { id: string; name: string; }

interface AthleteRowEcaLinkButtonsProps {
  athlete: AthleteLite;
  isUnder18?: boolean;
  isMinorConsented?: boolean;
  hasAccount?: boolean;
  btnPad: string;
  loadingLink?: boolean;
  onGenerateLink?: (athlete: AthleteLite) => void;
  onEcaConsent?: (athlete: AthleteLite) => void;
}

export function AthleteRowEcaLinkButtons({
  athlete, isUnder18, isMinorConsented, hasAccount, btnPad, loadingLink, onGenerateLink, onEcaConsent,
}: AthleteRowEcaLinkButtonsProps) {
  const linkTitle = isUnder18
    ? 'Gerar link de ativação do menor e aviso ao responsável'
    : (hasAccount ? 'Gerar link de redefinição de senha' : 'Criar conta de acesso e gerar link de senha');

  return (
    <>
      {isUnder18 && (
        isMinorConsented ? (
          <span title="Consentimento do responsável legal confirmado (ECA)" className={`inline-flex items-center gap-1 ${btnPad} bg-telemetry-volt/15 border border-telemetry-volt/35 text-telemetry-volt font-medium rounded-lg select-none`}>
            <ShieldCheckIcon /><span>ECA ✓</span>
          </span>
        ) : onEcaConsent ? (
          <button
            type="button" onClick={() => onEcaConsent(athlete)}
            aria-label={`ECA - Consentimento do responsável de ${athlete.name}`}
            title="Gerenciar consentimento do responsável legal (ECA)"
            className={`inline-flex items-center gap-1 ${btnPad} border border-telemetry-alert/35 bg-telemetry-alert/15 text-telemetry-alert hover:bg-telemetry-alert/25 font-semibold rounded-lg transition-colors shadow-sm cursor-pointer`}
          >
            <span>ECA</span>
          </button>
        ) : null
      )}

      {onGenerateLink && (
        isUnder18 && !isMinorConsented ? (
          <button
            type="button" disabled aria-disabled="true"
            title="Aguardando autorização do responsável (ECA). Clique no botão ECA para enviar o link ao responsável."
            className={`inline-flex items-center gap-1 ${btnPad} bg-telemetry-elevated/60 border border-telemetry-border/15 text-telemetry-text-muted font-medium rounded-lg cursor-not-allowed opacity-60 shadow-sm`}
          >
            <LinkIcon /><span>Link</span>
          </button>
        ) : (
          <button
            type="button" onClick={() => onGenerateLink(athlete)} disabled={loadingLink}
            aria-label={`Link de acesso de ${athlete.name}`} title={linkTitle}
            className={`inline-flex items-center gap-1 ${btnPad} bg-telemetry-elevated border border-telemetry-border/10 text-telemetry-text-primary font-medium rounded-lg hover:bg-telemetry-elevated/70 transition-colors shadow-sm disabled:opacity-50`}
          >
            <LinkIcon /><span>Link</span>
          </button>
        )
      )}
    </>
  );
}
