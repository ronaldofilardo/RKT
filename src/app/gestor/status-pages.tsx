'use client';

export function SuspendedStatus() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-telemetry-base">
      <div className="bg-telemetry-card rounded-2xl shadow-lg border border-telemetry-border/20 p-8 w-full max-w-md text-center">
        <h2 className="text-xl font-bold text-telemetry-text-primary mb-2">Acesso suspenso</h2>
        <p className="text-sm text-telemetry-text-muted mb-6">
          Seu acesso foi suspenso. Fale com o suporte para saber mais.
        </p>
      </div>
    </div>
  );
}

export function ClosedAccountStatus() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-telemetry-base">
      <div className="bg-telemetry-card rounded-2xl shadow-lg border border-telemetry-border/20 p-8 w-full max-w-md text-center">
        <h2 className="text-xl font-bold text-telemetry-text-primary mb-2">Conta encerrada</h2>
        <p className="text-sm text-telemetry-text-muted mb-6">
          O encerramento desta academia foi confirmado pelo suporte. Treinadores e atletas vinculados perderam o acesso.
          Para solicitar a exportação dos dados, entre em contato com o suporte dentro de 30 dias.
        </p>
      </div>
    </div>
  );
}
