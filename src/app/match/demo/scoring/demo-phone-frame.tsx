import type { ReactNode } from 'react';

interface DemoPhoneFrameProps {
  notice?: string | null;
  children: ReactNode;
}

export function DemoPhoneFrame({ notice, children }: DemoPhoneFrameProps) {
  return (
    <div className="min-h-[100dvh] w-full bg-telemetry-base sm:bg-neutral-950/90 flex items-center justify-center sm:p-4">
      <div className="w-full h-[100dvh] sm:w-[390px] sm:h-[min(780px,calc(100dvh-2rem))] sm:rounded-[2.25rem] sm:border-[8px] sm:border-neutral-800 sm:shadow-2xl overflow-hidden bg-telemetry-base flex flex-col relative">
        <div className="hidden sm:flex items-center justify-center h-5 bg-neutral-900 flex-shrink-0">
          <span className="w-20 h-3 rounded-full bg-black/80" aria-hidden="true" />
        </div>
        <div className="bg-telemetry-alert/15 border-b border-telemetry-alert/35 px-2.5 py-1 text-center text-[10px] font-semibold text-telemetry-alert flex-shrink-0 truncate">
          {notice ?? 'Modo demonstração — nada é gravado.'}
        </div>
        {children}
      </div>
    </div>
  );
}
