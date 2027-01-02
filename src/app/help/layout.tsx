import type { Metadata, Route } from 'next';
import type { ReactNode } from 'react';
import { headers } from 'next/headers';
import Link from 'next/link';
import { findHelpPerfilMeta } from '@content/help/meta';
import { homeForProfileString } from '@/core/access/home';
import { perfilSlugForArea } from '@/core/help/help-perfil.logic';
import { BrandLogo } from '@/components/ui/brand-logo';
import { HelpSearch } from '@/components/help/help-search';
import { AcademySidebar } from '@/components/help/academy-sidebar';
import { ArrowLeftIcon } from '@/components/help/help-icons';

export const metadata: Metadata = {
  title: { default: 'Central de Ajuda | RKT', template: '%s | Central de Ajuda | RKT' },
  description:
    'Central de Ajuda do RKT: guias por perfil, glossário de tênis e perguntas frequentes da plataforma.',
  robots: { index: false, follow: false },
};

export default async function HelpLayout({ children }: { children: ReactNode }) {
  const requestHeaders = await headers();
  const area = requestHeaders.get('x-active-area');
  const returnHref = homeForProfileString(area);
  const perfilSlug = perfilSlugForArea(area);
  const perfil = perfilSlug ? findHelpPerfilMeta(perfilSlug) : null;
  const sidebarItems = perfil?.articles.map(({ slug, title, soon }) => ({ slug, title, soon })) ?? [];

  return (
    <main className="min-h-dvh bg-telemetry-base text-telemetry-text-primary p-4 sm:p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-6">
          <BrandLogo size="md" priority />
          <Link
            href={returnHref as Route}
            className="inline-flex items-center gap-1.5 rounded-lg border border-telemetry-border/30 bg-telemetry-surface/50 px-3.5 py-2 text-sm font-medium text-telemetry-text-primary hover:border-telemetry-blue/60 hover:text-telemetry-blue-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue transition-colors whitespace-nowrap"
          >
            <ArrowLeftIcon />
            <span>Voltar ao sistema</span>
          </Link>
        </div>

        <HelpSearch />

        <div className={perfil ? 'lg:grid lg:grid-cols-[240px_1fr] lg:gap-8' : undefined}>
          {perfil && (
            <AcademySidebar
              perfilSlug={perfil.slug}
              perfilTitle={perfil.title}
              articles={sidebarItems}
            />
          )}
          <div className="min-w-0">{children}</div>
        </div>

        <div className="mt-10 pt-6 border-t border-telemetry-border/10">
          <Link
            href={returnHref as Route}
            className="rounded text-telemetry-blue hover:text-telemetry-blue-light hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue text-sm font-medium"
          >
            Voltar ao sistema
          </Link>
        </div>
      </div>
    </main>
  );
}
