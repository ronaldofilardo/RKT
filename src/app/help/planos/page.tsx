import Link from 'next/link';
import { fetchAllPlans } from '@/core/billing/plans-repository';
import { PlansDirectory } from '@/components/help/plans-directory';
import { ArrowLeftIcon } from '@/components/help/help-icons';

export const dynamic = 'force-dynamic';

export default async function HelpPlansPage() {
  const plans = await fetchAllPlans();

  return (
    <article className="space-y-6">
      <nav aria-label="Trilha de navegação" className="text-sm">
        <Link
          href="/help"
          className="inline-flex items-center gap-1.5 rounded text-telemetry-blue hover:text-telemetry-blue-light hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue"
        >
          <ArrowLeftIcon />
          <span>Central de Ajuda</span>
        </Link>
      </nav>

      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-telemetry-text-primary">Planos por perfil</h1>
        <p className="text-sm text-telemetry-text-muted">
          Valores, franquias, adicionais e recursos exibidos diretamente a partir do catálogo ativo configurado pela administração.
        </p>
      </header>

      <PlansDirectory plans={plans} />
    </article>
  );
}
