import Link from 'next/link';
import { notFound } from 'next/navigation';
import { HELP_PERFIL_CONTENT, findHelpPerfil } from '@content/help';
import { HelpArticleAnchors } from '@/components/help/help-article-anchors';
import { HelpArticlePager } from '@/components/help/help-article-pager';
import { ArrowLeftIcon } from '@/components/help/help-icons';

interface HelpArticlePageProps {
  params: Promise<{ perfil: string; slug: string }>;
}

export function generateStaticParams() {
  return HELP_PERFIL_CONTENT.flatMap((perfil) =>
    perfil.articles.map((article) => ({ perfil: perfil.slug, slug: article.slug })),
  );
}

export default async function HelpArticlePage({ params }: HelpArticlePageProps) {
  const { perfil: perfilSlug, slug } = await params;
  const perfil = findHelpPerfil(perfilSlug);
  const articleIndex = perfil?.articles.findIndex((item) => item.slug === slug) ?? -1;
  const article = articleIndex >= 0 ? perfil?.articles[articleIndex] : undefined;
  if (!perfil || !article) notFound();

  const previous = articleIndex > 0 ? perfil.articles[articleIndex - 1] : null;
  const next = articleIndex < perfil.articles.length - 1 ? perfil.articles[articleIndex + 1] : null;
  const Content = article.Component;

  return (
    <article>
      <nav aria-label="Trilha de navegação" className="mb-4 text-sm">
        <Link
          href={`/help/${perfil.slug}`}
          className="inline-flex items-center gap-1.5 rounded text-telemetry-blue hover:text-telemetry-blue-light hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue"
        >
          <ArrowLeftIcon />
          <span>{perfil.title}</span>
        </Link>
      </nav>
      <HelpArticleAnchors anchors={article.anchors} />
      <Content />
      <HelpArticlePager perfilSlug={perfil.slug} previous={previous} next={next} />
    </article>
  );
}
