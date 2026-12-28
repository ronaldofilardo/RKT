'use client';

export function GestorError({ error }: { error: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error dark:text-red-300 p-6 rounded-xl max-w-md">
        <h2 className="font-bold mb-2">Erro</h2>
        <p>{error}</p>
      </div>
    </div>
  );
}
