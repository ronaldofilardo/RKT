'use client';

import { useState, type ReactNode } from 'react';

export interface CopyBlockProps {
  title?: string;
  text?: string;
  children?: ReactNode;
}

export function CopyBlock({ title, text = '', children }: CopyBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="my-4 rounded-xl border border-telemetry-blue/30 bg-telemetry-blue/5 p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {title && <p className="text-sm font-semibold text-telemetry-text-primary">{title}</p>}
        <button
          type="button"
          onClick={() => { void handleCopy(); }}
          className="rounded-lg border border-telemetry-blue/40 bg-telemetry-blue/15 px-3 py-1.5 text-xs font-semibold text-telemetry-blue-light hover:bg-telemetry-blue/25 transition-colors cursor-pointer"
        >
          {copied ? '✓ Copiado' : 'Copiar mensagem'}
        </button>
      </div>
      <div className="text-sm leading-relaxed text-telemetry-text-primary/90 whitespace-pre-line">
        {children ?? text}
      </div>
    </div>
  );
}
