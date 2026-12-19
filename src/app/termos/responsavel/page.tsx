import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalBackButton, LegalNavBar } from '@/components/legal/legal-nav-bar';
import { TermosIntroSections } from './sections-intro';
import { TermosAuthorizationsSections } from './sections-authorizations';
import { TermosLegalSections } from './sections-legal';

export const metadata: Metadata = {
  title: 'Termo de Consentimento do Responsável Legal (v2.0) | RKT',
  description: 'Descritivo completo das autorizações de tutela, proteção de dados esportivos, transmissão com nome anonimizado e pool estatístico (ECA Digital e LGPD).',
};

export default function TermosResponsavelPage() {
  return (
    <main className="min-h-screen bg-telemetry-base text-telemetry-text-primary p-4 sm:p-8">
      <div className="max-w-3xl mx-auto">
        <LegalNavBar current="responsavel" badge="Versão 2.0 • Nov/2026" />

        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">Termo de Consentimento do Responsável Legal</h1>
          <p className="text-xs text-telemetry-text-muted mt-1">
            Governança, Tutela e Privacidade de Atletas Menores de Idade · LGPD (Art. 14) e ECA Digital (Lei 15.211/2025).
          </p>
        </div>

        <article className="space-y-4">
          <TermosIntroSections />
          <TermosAuthorizationsSections />
          <TermosLegalSections />
        </article>

        <footer className="mt-8 pt-6 border-t border-telemetry-border/20 flex flex-wrap justify-between items-center gap-3">
          <div className="flex flex-wrap gap-4">
            <Link href="/termos" className="text-sm text-telemetry-blue hover:text-telemetry-blue-light hover:underline font-medium">Termos de Uso</Link>
            <Link href="/privacidade" className="text-sm text-telemetry-blue hover:text-telemetry-blue-light hover:underline font-medium">Política de Privacidade</Link>
          </div>
          <LegalBackButton />
        </footer>
      </div>
    </main>
  );
}
