'use client';

export function GestorLoading() {
  return (
    <div className="min-h-dvh flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-telemetry-blue"></div>
    </div>
  );
}

export default GestorLoading;
