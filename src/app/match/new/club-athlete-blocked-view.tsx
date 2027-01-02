'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { TennisBallIcon } from '@/components/ui/tennis-ball-icon';

export function ClubAthleteBlockedView() {
  return (
    <div className="bg-telemetry-card border border-telemetry-border/30 rounded-2xl p-6 sm:p-8 text-center space-y-4">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-telemetry-volt/15 text-telemetry-volt"><TennisBallIcon className="w-6 h-6" /></div>
      <h2 className="text-lg font-bold text-telemetry-text-primary">
        Criação de partidas indisponível para atleta de clube
      </h2>
      <p className="text-sm text-telemetry-text-muted max-w-md mx-auto">
        Como você está vinculado a um clube, as novas partidas são criadas pelo seu treinador ou gestor. Você ainda pode acompanhar e anotar partidas públicas do pool.
      </p>
      <div className="flex flex-col sm:flex-row justify-center gap-2 pt-2">
        <Link
          href={'/atleta/dashboard' as Route}
          className="px-4 py-2 rounded-lg bg-telemetry-blue hover:opacity-90 text-white text-sm font-semibold transition-colors"
        >
          Voltar ao Início
        </Link>
        <Link
          href={'/atleta/partidas-publicas' as Route}
          className="px-4 py-2 rounded-lg border border-telemetry-border/30 hover:bg-telemetry-elevated text-telemetry-text-primary text-sm font-semibold transition-colors"
        >
          Ver Partidas Públicas
        </Link>
      </div>
    </div>
  );
}
