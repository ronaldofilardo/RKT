import Link from 'next/link';

export function ResponsavelMajorityClosedCard() {
  return (
    <div className="text-center py-12 bg-telemetry-card border border-telemetry-border/30 rounded-2xl p-8 space-y-3 shadow-md">
      <h2 className="text-base font-semibold">Conta encerrada por maioridade (B.3 cl. 7.1a)</h2>
      <p className="text-xs text-telemetry-text-muted max-w-md mx-auto">
        Todos os atletas vinculados completaram 18 anos e assumiram plena capacidade civil. Caso possua outro dependente menor, clique em &quot;+ Adicionar dependente&quot;.
      </p>
      <Link href="/dados-pessoais" className="inline-block text-xs font-semibold text-telemetry-blue hover:underline">
        Meus Dados
      </Link>
    </div>
  );
}

export function ResponsavelNoDependentsCard() {
  return (
    <div className="text-center py-12 bg-telemetry-card border border-telemetry-border/30 rounded-2xl p-8 space-y-4 shadow-md">
      <div className="text-4xl">🎾</div>
      <h2 className="text-base font-semibold">Nenhum dependente vinculado ativo</h2>
      <p className="text-xs text-telemetry-text-muted max-w-md mx-auto">
        Adicione um dependente acima ou aceite o convite enviado pelo clube.
      </p>
    </div>
  );
}
