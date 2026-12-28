'use client';

interface BroadcastConsentWarningProps {
  blockedNames: readonly string[];
  avulsoNames?: readonly string[];
}

export function BroadcastConsentWarning({
  blockedNames,
  avulsoNames = [],
}: BroadcastConsentWarningProps) {
  if (blockedNames.length === 0 && avulsoNames.length === 0) return null;

  if (blockedNames.length === 0) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mt-2 rounded-lg border border-telemetry-blue/40 bg-telemetry-blue/10 p-3 text-xs text-telemetry-text-primary space-y-1"
      >
        <p className="font-semibold text-telemetry-text-primary">
          Partida restrita ao círculo (atleta avulso)
        </p>
        <p>
          {avulsoNames.length === 1 ? 'O atleta avulso' : 'Os atletas avulsos'}{' '}
          <strong>{avulsoNames.join(', ')}</strong> não possui data de nascimento verificada.
          A opção <strong>Pública</strong> fica desabilitada e o nome será exibido{' '}
          <strong>anonimizado</strong> para todos os espectadores no círculo (limite de 5).
        </p>
      </div>
    );
  }

  const list = blockedNames.join(', ');

  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-2 rounded-lg border border-telemetry-alert/40 bg-telemetry-alert/10 p-3 text-xs text-telemetry-text-primary space-y-1"
    >
      <p className="font-semibold text-telemetry-alert">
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
