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
          <span title="Consentimento do responsável legal confirmado (ECA)" className={`inline-flex items-center gap-1 ${btnPad} bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-medium rounded-lg select-none`}>
            <ShieldCheckIcon /><span>ECA ✓</span>
          </span>
        ) : onEcaConsent ? (
          <button
            type="button" onClick={() => onEcaConsent(athlete)}
            aria-label={`ECA - Consentimento do responsável de ${athlete.name}`}
            title="Gerenciar consentimento do responsável legal (ECA)"
            className={`inline-flex items-center gap-1 ${btnPad} border border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 font-semibold rounded-lg transition-colors shadow-sm cursor-pointer`}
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
            className={`inline-flex items-center gap-1 ${btnPad} bg-telemetry-elevated/40 border border-white/5 text-telemetry-text-muted/40 font-medium rounded-lg cursor-not-allowed opacity-40 shadow-sm`}
          >
            <LinkIcon /><span>Link</span>
          </button>
        ) : (
          <button
            type="button" onClick={() => onGenerateLink(athlete)} disabled={loadingLink}
            aria-label={`Link de acesso de ${athlete.name}`} title={linkTitle}
            className={`inline-flex items-center gap-1 ${btnPad} bg-telemetry-elevated border border-white/10 text-telemetry-text-primary font-medium rounded-lg hover:bg-white/10 transition-colors shadow-sm disabled:opacity-50`}
          >
            <LinkIcon /><span>Link</span>
          </button>
        )
      )}
    </>
  );
}
