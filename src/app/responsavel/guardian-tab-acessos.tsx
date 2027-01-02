'use client';

import { useGuardianAccessLogs } from './use-guardian-access-logs';
import { NavIcon } from '@/components/ui/nav-icons';
import { GuardianAccountStatusCard } from './guardian-account-status-card';

interface TabAcessosProps {
  playerId?: string;
  isAdultBeneficiary?: boolean;
}

export function GuardianTabAcessos({ playerId, isAdultBeneficiary }: TabAcessosProps) {
  const { data, loading, refetch } = useGuardianAccessLogs(playerId);

  if (loading) {
    return <div className="py-8 text-center text-xs text-telemetry-text-muted">Carregando histórico de acessos...</div>;
  }

  const hideLogsForAdult = Boolean(isAdultBeneficiary || data?.adultPrivacyRestricted);

  return (
    <div className="space-y-6">
      <GuardianAccountStatusCard playerId={playerId} account={data?.account} onReload={refetch} />

      {hideLogsForAdult ? (
        <div className="bg-telemetry-card border border-telemetry-border/20 rounded-xl p-5 text-xs text-telemetry-text-muted leading-relaxed">
          Histórico de logins e logouts é exclusivo para menores sob tutela ECA. Beneficiários maiores de 18 anos gerenciam sua própria conta e privacidade (LGPD).
        </div>
      ) : (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-telemetry-text-primary flex items-center gap-2">
            <NavIcon itemKey="doc" className="h-4 w-4 shrink-0 text-telemetry-text-muted" /> Log de Acessos Recentes ({data?.logs.length ?? 0})
          </h3>
          <span className="text-xs text-telemetry-text-muted">Últimos logins e logouts</span>
        </div>

        {(!data?.logs || data.logs.length === 0) ? (
          <div className="bg-telemetry-card border border-telemetry-border/20 rounded-xl p-6 text-center text-telemetry-text-muted text-xs">
            Nenhum evento de login ou logout registrado para este dependente.
          </div>
        ) : (
          <div className="bg-telemetry-card border border-telemetry-border/20 rounded-xl divide-y divide-telemetry-border/20 overflow-hidden">
            {data.logs.map((log) => {
              const isLogin = log.action === 'USER_LOGIN';
              return (
                <div key={log.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
                    <span className={`w-2 h-2 mt-1.5 sm:mt-0 rounded-full shrink-0 ${isLogin ? 'bg-telemetry-volt' : 'bg-telemetry-text-muted'}`} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-telemetry-text-primary">
                        {isLogin ? 'Login no aplicativo' : log.action === 'USER_LOGOUT' ? 'Logout / Encerramento de sessão' : log.action}
                      </p>
                      <p className="text-xs text-telemetry-text-muted truncate">{log.userAgent}</p>
                    </div>
                  </div>
                  <span className="text-xs text-telemetry-text-muted whitespace-nowrap shrink-0 pl-4.5 sm:pl-0 tabular-nums">
                    {new Date(log.createdAt).toLocaleString('pt-BR')}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
      )}
    </div>
  );
}
