'use client';

interface CadastrarMembroLinkPromptProps {
  name: string;
  type?: 'TREINADOR' | 'ATLETA';
  submitting: boolean;
  accountKind?: string;
  guardianName?: string;
  message?: string;
  canLink?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

const copy = {
  TREINADOR: { action: 'Quer adicioná-lo como treinador?', detail: 'Ele mantém a senha atual e ganha acesso a este clube.' },
  ATLETA: { action: 'Quer adicioná-lo ao elenco?', detail: 'Ele mantém a senha atual e ganha acesso a este clube.' },
};

function resolvePromptPresentation(params: {
  name: string; accountKind?: string; guardianName?: string; message?: string; type: 'TREINADOR' | 'ATLETA';
}) {
  const isMinor = params.accountKind === 'MINOR_WITH_GUARDIAN' || params.accountKind === 'DEPENDENT_PLAYER_WITHOUT_USER';
  const isGuardian = params.accountKind === 'GUARDIAN_USER';
  if (isGuardian) {
    return {
      isMinor: false, boxClass: 'bg-telemetry-error/10 border-telemetry-error/30 text-telemetry-error dark:text-red-300',
      title: 'CPF de Responsável Legal',
      body: params.message || 'Este CPF pertence a um responsável legal e não pode ser vinculado como atleta.',
      detail: null as string | null,
    };
  }
  if (isMinor) {
    return {
      isMinor: true, boxClass: 'bg-telemetry-alert/15 border-telemetry-alert/35 text-telemetry-text-primary',
      title: 'Atleta Menor Sob Tutela Legal',
      body: params.message || `Atleta menor sob tutela de ${params.guardianName || 'responsável legal'}. O vínculo com seu clube ficará pendente de aprovação do responsável.`,
      detail: null as string | null,
    };
  }
  const texts = copy[params.type] ?? copy.ATLETA;
  return {
    isMinor: false, boxClass: 'bg-telemetry-elevated/40 border-telemetry-border/20',
    title: `${params.name} já tem uma conta no RKT`,
    body: null as string | null, action: texts.action, detail: texts.detail,
  };
}

export function CadastrarMembroLinkPrompt({
  name, type = 'TREINADOR', submitting, accountKind, guardianName, message, canLink = true, onCancel, onConfirm,
}: CadastrarMembroLinkPromptProps) {
  const p = resolvePromptPresentation({ name, accountKind, guardianName, message, type });
  const confirmLabel = submitting ? 'Processando...' : (p.isMinor ? 'Solicitar Vínculo' : 'Sim, vincular');

  return (
    <div className="flex flex-col gap-4 text-center">
      <div className={`p-4 rounded-xl border text-left ${p.boxClass}`}>
        <h3 className="text-sm font-semibold text-telemetry-text-primary mb-1">{p.title}</h3>
        <p className="text-xs text-telemetry-text-muted leading-relaxed">
          {p.body ?? (<><strong className="text-telemetry-text-primary">{name}</strong> já tem conta no RKT. {p.action}</>)}
        </p>
        {p.detail && <p className="text-[11px] text-telemetry-text-muted/80 mt-2">{p.detail}</p>}
      </div>
      <div className="flex gap-2 justify-end pt-2">
        <button type="button" onClick={onCancel} disabled={submitting} className="px-3.5 py-2 text-xs font-medium text-telemetry-text-muted hover:text-telemetry-text-primary cursor-pointer">
          {canLink ? 'Cancelar' : 'Fechar'}
        </button>
        {canLink && (
          <button type="button" disabled={submitting} onClick={onConfirm} className="px-4 py-2 text-xs bg-telemetry-blue hover:opacity-90 text-white font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50">
            {confirmLabel}
          </button>
        )}
      </div>
    </div>
  );
}
