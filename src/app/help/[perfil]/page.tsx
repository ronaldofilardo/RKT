import type { Route } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { HELP_PERFIL_META, findHelpPerfilMeta } from '@content/help/meta';
import { HELP_REFERENCIA_META } from '@content/help/referencia-meta';
import { findHelpFlowchart } from '@content/help/flowcharts';
import { AcademyRoadmap } from '@/components/help/academy-roadmap';
import { FlowchartModal } from '@/components/help/flowchart';
import { Pill } from '@/components/help/mdx';

interface HelpPerfilPageProps {
  params: Promise<{ perfil: string }>;
}

export function generateStaticParams() {
  return HELP_PERFIL_META.map((perfil) => ({ perfil: perfil.slug }));
}

export default async function HelpPerfilPage({ params }: HelpPerfilPageProps) {
  const { perfil: perfilSlug } = await params;
  const perfil = findHelpPerfilMeta(perfilSlug);
  if (!perfil) notFound();
  const flowchart = findHelpFlowchart(perfil.slug);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold min-w-0 break-words">{perfil.title}</h1>
        {flowchart && <FlowchartModal perfilSlug={perfil.slug} flowchart={flowchart} />}
      </div>

      <AcademyRoadmap perfilSlug={perfil.slug} steps={perfil.roadmap} />

      <ul className="space-y-4">
        {perfil.articles.map((article) => (
          <li key={article.slug}>
            <Link
              href={`/help/${perfil.slug}/${article.slug}`}
              className="block rounded-lg border border-telemetry-border/20 p-4 hover:border-telemetry-blue/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue focus-visible:border-telemetry-blue"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">{article.title}</span>
                {article.soon && <Pill tone="soon">Em breve</Pill>}
              </div>
              <span className="block text-sm text-telemetry-text-muted mt-1">{article.description}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="referencia-titulo" className="mt-10 pt-6 border-t border-telemetry-border/10">
        <h2 id="referencia-titulo" className="text-lg font-semibold mb-4">Referência</h2>
        <ul className="space-y-4">
          {HELP_REFERENCIA_META.map((item) => (
            <li key={item.slug}>
              <Link
                href={item.href as Route}
                className="block rounded-lg border border-telemetry-border/20 p-4 hover:border-telemetry-blue/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue focus-visible:border-telemetry-blue"
              >
                <span className="font-semibold">{item.title}</span>
                <span className="block text-sm text-telemetry-text-muted mt-1">{item.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
