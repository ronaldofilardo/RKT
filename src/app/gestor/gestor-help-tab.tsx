'use client';

import Link from 'next/link';
import { GESTOR_FLOWCHART } from '@content/help/flowcharts/gestor';
import { GESTOR_META } from '@content/help/gestor/meta';
import { FlowchartModal } from '@/components/help/flowchart';
import { HelpSearch } from '@/components/help/help-search';

export function GestorHelpTab() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="rounded-lg border border-telemetry-border/30 bg-telemetry-surface/40 p-5">
          <h2 className="text-lg font-semibold text-telemetry-text-primary mb-2">Central de Ajuda do Gestor</h2>
          <p className="text-sm text-telemetry-text-muted mb-4">
            Consulte os guias operacionais do clube, tire dúvidas sobre partidas, membros e privacidade.
          </p>
          <HelpSearch />
        </div>
        <section
          aria-labelledby="mapa-visual-gestor-titulo"
          className="flex flex-col justify-between gap-4 rounded-lg border border-telemetry-border/30 bg-telemetry-surface/40 p-5"
        >
          <div>
            <h2 id="mapa-visual-gestor-titulo" className="text-base font-semibold text-telemetry-text-primary mb-1">
              Mapa visual do Gestor
            </h2>
            <p className="text-xs text-telemetry-text-muted leading-relaxed">
              Veja em um desenho simples como todas as telas do clube se conectam.
            </p>
          </div>
          <FlowchartModal perfilSlug="gestor" flowchart={GESTOR_FLOWCHART} />
        </section>
      </div>

      <div>
        <h3 className="text-base font-semibold text-telemetry-text-primary mb-3">Tópicos para Gestores</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GESTOR_META.articles.map((art) => (
            <Link
              key={art.slug}
              href={`/help/gestor/${art.slug}`}
              className="flex flex-col justify-between rounded-lg border border-telemetry-border/20 bg-telemetry-surface/20 p-4 hover:border-telemetry-blue/50 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-telemetry-text-primary">{art.title}</span>
                  {art.soon && (
                    <span className="rounded-full border border-telemetry-border/30 bg-telemetry-elevated px-2 py-0.5 text-[10px] font-medium text-telemetry-text-muted whitespace-nowrap">
                      Em breve
                    </span>
                  )}
                </div>
                <span className="text-xs text-telemetry-text-muted leading-relaxed line-clamp-3">
                  {art.description}
                </span>
              </div>
              <span className="text-xs font-medium text-telemetry-blue hover:underline mt-3 block">
                Ler artigo
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-telemetry-border/10">
        <h3 className="text-base font-semibold text-telemetry-text-primary mb-3">Referências Rápidas</h3>
        <div className="flex flex-wrap gap-3">
          <Link href="/onboarding?replay=1&perfil=GESTOR&next=/clube/gestor" className="rounded-lg border border-telemetry-blue/40 bg-telemetry-blue/10 px-4 py-2.5 text-sm font-medium text-telemetry-blue-light hover:bg-telemetry-blue/20 transition-colors">
            Rever tour guiado
          </Link>
          <Link href="/help/glosario" className="rounded-lg border border-telemetry-border/20 px-4 py-2.5 text-sm font-medium hover:border-telemetry-blue/40 text-telemetry-text-muted hover:text-telemetry-text-primary transition-colors">
            Glossário do RKT
          </Link>
          <Link href="/help/faq" className="rounded-lg border border-telemetry-border/20 px-4 py-2.5 text-sm font-medium hover:border-telemetry-blue/40 text-telemetry-text-muted hover:text-telemetry-text-primary transition-colors">
            Perguntas Frequentes (FAQ)
          </Link>
          <Link href="/help" className="rounded-lg border border-telemetry-border/20 px-4 py-2.5 text-sm font-medium hover:border-telemetry-blue/40 text-telemetry-text-muted hover:text-telemetry-text-primary transition-colors">
            Ver Central Completa
          </Link>
        </div>
      </div>
    </div>
  );
}
