'use client';

/** Tela de carregamento da área de administração. */
export function AdminLoadingScreen() {
  return (
    <div className="min-h-screen bg-telemetry-base flex items-center justify-center">
      <div className="text-telemetry-text-muted font-medium">Carregando...</div>
    </div>
  );
}

interface AdminBackLinkProps {
  onBack: () => void;
}

/** Link de retorno ao dashboard. */
export function AdminBackLink({ onBack }: AdminBackLinkProps) {
  return (
    <div className="mt-6 sm:mt-8">
      <button onClick={onBack} className="text-telemetry-blue-light hover:opacity-90 font-medium">
        ← Voltar para Dashboard
      </button>
    </div>
  );
}
