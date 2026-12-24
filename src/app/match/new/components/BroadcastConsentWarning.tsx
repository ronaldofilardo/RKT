'use client';

interface BroadcastConsentWarningProps {
  blockedNames: readonly string[];
}

export function BroadcastConsentWarning({ blockedNames }: BroadcastConsentWarningProps) {
  if (blockedNames.length === 0) return null;

  const list = blockedNames.join(', ');

  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200 space-y-1"
    >
      <p className="font-semibold text-amber-100">
        Autorização do responsável pendente (ECA Digital)
      </p>
      <p>
        {blockedNames.length === 1 ? 'O atleta' : 'Os atletas'}{' '}
        <strong>{list}</strong>{' '}
        {blockedNames.length === 1 ? 'é menor de idade' : 'são menores de idade'} (ou não possui data de
        nascimento cadastrada) sem autorização ativa para transmissão de jogos.
      </p>
      <p>
        Você pode criar e anotar esta partida como <strong>Privada</strong>, mas{' '}
        <strong>Compartilhada no círculo</strong> e <strong>Pública</strong> ficam desabilitadas até
        que o responsável legal autorize. Quando autorizado, em partidas no círculo o nome do menor
        é exibido normalmente para gestor, treinadores, atletas e responsáveis.
      </p>
    </div>
  );
}
