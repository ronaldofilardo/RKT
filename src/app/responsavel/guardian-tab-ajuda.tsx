'use client';

import Link from 'next/link';
import { RESPONSAVEL_FLOWCHART } from '@content/help/flowcharts/responsavel';
import { RESPONSAVEL_META } from '@content/help/responsavel/meta';
import { FlowchartModal } from '@/components/help/flowchart';
import { HelpSearch } from '@/components/help/help-search';
import { TourReplayButton } from '@/components/tour/tour-replay-button';
import { BookOpenIcon, HelpCircleIcon, LockIcon } from '@/components/ui/status-icons';
import { GuardianPrivacyHighlight } from './guardian-privacy-highlight';

export function GuardianTabAjuda() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="rounded-xl border border-telemetry-border/30 bg-telemetry-surface/40 p-5">
          <h2 className="text-lg font-semibold text-telemetry-text-primary mb-1">Central de Ajuda do Responsável</h2>
          <p className="text-xs text-telemetry-text-muted mb-4">
            Pesquise dúvidas sobre autorizações, privacidade (ECA/LGPD), partidas compartilhadas e beneficiários do Plano Família.
          </p>
          <HelpSearch />
        </div>
        <section
          aria-labelledby="mapa-visual-responsavel-titulo"
          className="flex flex-col justify-between gap-4 rounded-xl border border-telemetry-border/30 bg-telemetry-surface/40 p-5"
        >
          <div>
            <h2 id="mapa-visual-responsavel-titulo" className="text-base font-semibold text-telemetry-text-primary mb-1">
              Mapa visual do Responsável
            </h2>
            <p className="text-xs text-telemetry-text-muted leading-relaxed">
              Veja em um desenho simples como funcionam autorizações, avisos e acessos da família.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <FlowchartModal perfilSlug="responsavel" flowchart={RESPONSAVEL_FLOWCHART} />
            <TourReplayButton area="RESPONSAVEL" next="/responsavel" />
          </div>
        </section>
      </div>

      <GuardianPrivacyHighlight />

      <div>
        <h3 className="text-base font-semibold text-telemetry-text-primary mb-3">Guias do Responsável</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {RESPONSAVEL_META.articles.map((art) => (
            <Link
              key={art.slug}
              href={`/help/responsavel/${art.slug}`}
              className="flex flex-col justify-between rounded-lg border border-telemetry-border/20 bg-telemetry-surface/20 p-4 hover:border-telemetry-blue/50 transition-colors"
            >
              <div>
                <span className="font-semibold text-sm text-telemetry-text-primary block mb-1">{art.title}</span>
                <span className="text-xs text-telemetry-text-muted leading-relaxed">{art.description}</span>
              </div>
              <span className="text-xs font-medium text-telemetry-blue-light hover:underline mt-3 block">Ler artigo</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-telemetry-border/10">
        <h3 className="text-base font-semibold text-telemetry-text-primary mb-3">Documentos e Referências</h3>
        <div className="flex flex-wrap gap-2.5 text-xs sm:text-sm">
          <Link href="/termos/responsavel" className="inline-flex items-center gap-1.5 rounded-lg border border-telemetry-border/20 px-3.5 py-2 font-medium hover:border-telemetry-blue/40 text-telemetry-text-muted hover:text-telemetry-text-primary transition-colors"><BookOpenIcon className="w-4 h-4 shrink-0" /> Termo do Responsável</Link>
          <Link href="/privacidade" className="inline-flex items-center gap-1.5 rounded-lg border border-telemetry-border/20 px-3.5 py-2 font-medium hover:border-telemetry-blue/40 text-telemetry-text-muted hover:text-telemetry-text-primary transition-colors"><LockIcon className="w-4 h-4 shrink-0" /> Política de Privacidade</Link>
          <Link href="/help/glosario" className="inline-flex items-center gap-1.5 rounded-lg border border-telemetry-border/20 px-3.5 py-2 font-medium hover:border-telemetry-blue/40 text-telemetry-text-muted hover:text-telemetry-text-primary transition-colors"><BookOpenIcon className="w-4 h-4 shrink-0" /> Glossário do RKT</Link>
          <Link href="/help/faq" className="inline-flex items-center gap-1.5 rounded-lg border border-telemetry-border/20 px-3.5 py-2 font-medium hover:border-telemetry-blue/40 text-telemetry-text-muted hover:text-telemetry-text-primary transition-colors"><HelpCircleIcon className="w-4 h-4 shrink-0" /> Perguntas Frequentes</Link>
        </div>
      </div>
    </div>
  );
}
