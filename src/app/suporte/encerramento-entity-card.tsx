'use client';

import { useState } from 'react';
import type { ClosureAuditItem } from './encerramentos-types';

const ORIGIN_BADGES = {
  REQUESTED: { label: 'Encerrado por solicitação', cls: 'bg-telemetry-error/20 text-telemetry-error border-telemetry-error/30' },
  NON_PAYMENT_CLOSED: { label: 'Encerrado por falta de pagamento', cls: 'bg-telemetry-error/40 text-telemetry-error border-telemetry-error/40' },
  NON_PAYMENT_PAST_DUE: { label: 'Em atraso (Modo Consulta D+6–29)', cls: 'bg-telemetry-alert/20 text-telemetry-alert-light border-telemetry-alert/30' },
};

const EFFECT_BADGES = {
  ACCESS_BLOCKED: { label: 'Acesso bloqueado', cls: 'bg-telemetry-error/20 text-telemetry-error' },
  PERSONAL_ACCOUNT_KEPT: { label: 'Conta pessoal mantida', cls: 'bg-telemetry-blue/20 text-telemetry-blue-light' },
  READ_ONLY_MODE: { label: 'Modo consulta', cls: 'bg-telemetry-alert/20 text-telemetry-alert-light' },
};

export function EncerramentoEntityCard({ item }: { item: ClosureAuditItem }) {
  const [expanded, setExpanded] = useState(false);
  const badge = ORIGIN_BADGES[item.origin];

  return (
    <div className="bg-telemetry-card rounded-xl border border-telemetry-border/20 overflow-hidden">
      <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded text-xs font-semibold uppercase bg-telemetry-elevated text-telemetry-text-muted">
              {item.entityKind === 'CLUB' ? 'Clube / Academia' : 'Treinador Particular'}
            </span>
            <h3 className="text-sm font-semibold text-telemetry-text-primary">{item.entityName}</h3>
            <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${badge.cls}`}>{badge.label}</span>
          </div>
          <p className="text-xs text-telemetry-text-muted">
            {item.entityIdentifier ? `${item.entityIdentifier} · ` : ''}
            {item.reason ?? 'Sem detalhe'} · {new Date(item.eventDate).toLocaleDateString('pt-BR')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-telemetry-elevated text-telemetry-text-primary hover:bg-telemetry-blue/20 transition-colors shrink-0 cursor-pointer"
        >
          {expanded ? 'Ocultar usuários' : `Ver ${item.impactedUsers.length} usuário(s) impactado(s)`}
        </button>
      </div>

      {expanded && (
        <div className="border-t border-telemetry-border/20 overflow-x-auto bg-telemetry-elevated/30">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-telemetry-border/20 text-telemetry-text-muted">
                <th className="px-4 py-2 font-medium">Usuário</th>
                <th className="px-4 py-2 font-medium">E-mail</th>
                <th className="px-4 py-2 font-medium">Papel</th>
                <th className="px-4 py-2 font-medium">Situação do Acesso</th>
              </tr>
            </thead>
            <tbody>
              {item.impactedUsers.map((u) => {
                const eff = EFFECT_BADGES[u.effect];
                return (
                  <tr key={`${u.userId}:${u.roleLabel}`} className="border-b border-telemetry-border/10">
                    <td className="px-4 py-2 font-medium text-telemetry-text-primary">{u.name}</td>
                    <td className="px-4 py-2 text-telemetry-text-muted">{u.email}</td>
                    <td className="px-4 py-2 text-telemetry-text-secondary">{u.roleLabel}</td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${eff.cls}`}>{eff.label}</span>
                    </td>
                  </tr>
                );
              })}
              {item.impactedUsers.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-3 text-center text-telemetry-text-muted">Nenhum usuário vinculado ativo encontrado.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
