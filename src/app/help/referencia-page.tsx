import Link from 'next/link';
import { notFound } from 'next/navigation';
import { findHelpReferencia } from '@content/help';
import { ArrowLeftIcon } from '@/components/help/help-icons';

interface HelpReferenciaPageProps {
  slug: string;
}

/**
 * Renderiza uma página de referência transversal (glossário, FAQ).
 * Rotas estáticas (`/help/glosario`, `/help/faq`) têm precedência
 * sobre o segmento dinâmico `/help/[perfil]`.
 */
export function HelpReferenciaPage({ slug }: HelpReferenciaPageProps) {
  const pagina = findHelpReferencia(slug);
  if (!pagina) notFound();

  const Content = pagina.Component;
  return (
    <article>
      <nav aria-label="Trilha de navegação" className="mb-6 text-sm">
        <Link
          href="/help"
          className="inline-flex items-center gap-1.5 rounded text-telemetry-blue hover:text-telemetry-blue-light hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue"
        >
          <ArrowLeftIcon />
          <span>Central de Ajuda</span>
        </Link>
      </nav>
      <Content />
    </article>
  );
}
