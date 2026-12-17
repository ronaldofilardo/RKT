'use client';

import { useId } from 'react';
import { COURT_GEOMETRY } from './court-geometry';

const { viewW, singlesL, singlesR } = COURT_GEOMETRY;

/** Faixa decorativa da rede na base da meia-quadra rotacionada 180°. */
export function CourtNetBand({ bg }: { bg: string }) {
  const rawId = useId();
  const meshId = `net-mesh-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <svg
      viewBox={`0 0 ${viewW} 44`}
      aria-hidden="true"
      className="block w-full h-auto pointer-events-none -mt-[4.62%] relative z-10"
    >
      <defs>
        <pattern id={meshId} width={8} height={7} patternUnits="userSpaceOnUse">
          <rect width={8} height={7} fill="rgba(15,15,15,0.22)" />
          <path d="M 8 0 L 0 0 0 7" fill="none" stroke="rgba(15,15,15,0.78)" strokeWidth={1.1} />
        </pattern>
      </defs>
      <rect x={0} y={12} width={viewW} height={32} fill={bg} />
      <rect x={0} y={12} width={viewW} height={32} fill="rgba(0,0,0,0.28)" />
      <rect x={20} y={5} width={220} height={27} fill={`url(#${meshId})`} stroke="rgba(15,15,15,0.65)" strokeWidth={1} />
      <line x1={singlesL} y1={5} x2={singlesL} y2={32} stroke="rgba(255,255,255,0.9)" strokeWidth={2.5} />
      <line x1={singlesR} y1={5} x2={singlesR} y2={32} stroke="rgba(255,255,255,0.9)" strokeWidth={2.5} />
      <rect x={18} y={0} width={224} height={5} fill="rgba(255,255,255,0.95)" />
      <rect x={13} y={0} width={7} height={33} rx={2} fill="#b91c1c" stroke="rgba(0,0,0,0.45)" strokeWidth={0.8} />
      <rect x={240} y={0} width={7} height={33} rx={2} fill="#b91c1c" stroke="rgba(0,0,0,0.45)" strokeWidth={0.8} />
    </svg>
  );
}
