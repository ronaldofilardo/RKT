import Link from 'next/link';
import { TennisBallIcon } from '@/components/ui/tennis-ball-icon';

export function ResponsavelMajorityClosedCard() {
  return (
    <div className="text-center py-12 bg-telemetry-card border border-telemetry-border/30 rounded-2xl p-8 space-y-3 shadow-md">
      <h2 className="text-base font-semibold">Conta encerrada por maioridade (B.3 cl. 7.1a)</h2>
      <p className="text-xs text-telemetry-text-muted max-w-md mx-auto">
        Todos os atletas vinculados completaram 18 anos e assumiram plena capacidade civil. Você pode adicionar outro dependente menor ou um beneficiário 18+ (Plano Família) clicando em &quot;+ Adicionar dependente&quot;.
      </p>
      <Link href="/dados-pessoais" className="inline-block text-xs font-semibold text-telemetry-blue hover:underline">
        Meus Dados
      </Link>
    </div>
  );
}

export function GuardianAvisosAdultNotice() {
  return (
    <div className="bg-telemetry-card border border-telemetry-border/20 rounded-xl p-6 text-center text-telemetry-text-muted text-xs space-y-1.5">
      <p className="text-sm font-medium text-telemetry-text-primary">Gestão direta pelo beneficiário (18+)</p>
      <p>Beneficiários maiores de 18 anos gerenciam diretamente seus vínculos com clubes e treinadores na própria conta.</p>
    </div>
  );
}

export function ResponsavelNoDependentsCard() {
  return (
    <div className="text-center py-12 bg-telemetry-card border border-telemetry-border/30 rounded-2xl p-8 space-y-4 shadow-md">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-telemetry-volt/15 text-telemetry-volt"><TennisBallIcon className="w-6 h-6" /></div>
      <h2 className="text-base font-semibold">Nenhum dependente vinculado ativo</h2>
      <p className="text-xs text-telemetry-text-muted max-w-md mx-auto">
        Adicione um dependente acima ou aceite o convite enviado pelo clube.
      </p>
    </div>
  );
}
