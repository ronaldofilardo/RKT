import { createHash } from 'crypto';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { NavIcon } from '@/components/ui/nav-icons';
import { validateInviteActivation } from '@/app/api/guardians/invites/[token]/activate/activate-validation.logic';
import { fetchAllPlans } from '@/core/billing/plans-repository';
import { GUARDIAN_BILLING_PLANS } from '@/core/billing/billing-plans-guardian';
import { AvisoAtivacaoForm } from './aviso-ativacao-form';

export default async function AvisoAtivacaoPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const tokenHash = createHash('sha256').update(token).digest('hex');

  const invite = await prisma.guardianInvite.findUnique({
    where: { tokenHash },
    include: {
      player: { select: { id: true, name: true } },
      ct: { select: { id: true, name: true } },
      guardianUser: { select: { id: true, passwordHash: true } },
    },
  });

  let guardianUser = invite?.guardianUser ?? null;
  if (invite && !guardianUser && invite.preGuardianCpf) {
    guardianUser = await prisma.user.findUnique({
      where: { cpf: invite.preGuardianCpf.replace(/\D/g, '') },
      select: { id: true, passwordHash: true },
    });
  }

  const check = validateInviteActivation(invite, guardianUser);
  if (!check.ok) {
    const isAlreadyActive = check.error === 'ACCOUNT_ALREADY_ACTIVE';
    return (
      <main className="min-h-dvh bg-telemetry-base text-telemetry-text-primary flex items-center justify-center p-4">
        <div className="bg-telemetry-card border border-telemetry-border/20 rounded-2xl max-w-md w-full p-6 text-center space-y-4">
          <div className="flex justify-center"><NavIcon itemKey={isAlreadyActive ? 'lock' : 'alert'} className="h-8 w-8 text-telemetry-blue" /></div>
          <h1 className="text-lg font-bold">
            {isAlreadyActive ? 'Conta Já Ativa' : 'Link Expirado ou Inválido'}
          </h1>
          <p className="text-sm text-telemetry-text-muted">{check.message}</p>
          {isAlreadyActive && (
            <Link
              href="/login"
              className="inline-flex items-center justify-center min-h-[44px] bg-telemetry-blue hover:bg-telemetry-blue/90 text-white font-semibold py-2 px-5 rounded-lg text-sm"
            >
              Fazer Login
            </Link>
          )}
        </div>
      </main>
    );
  }

  const activeInvite = invite!;
  const minorName = activeInvite.player?.name ?? 'Atleta';
  const guardianName = activeInvite.preGuardianName ?? 'Responsável Legal';
  const ctName = activeInvite.ct?.name ?? 'Clube de Treinamento';

  const allPlans = await fetchAllPlans().catch(() => GUARDIAN_BILLING_PLANS);
  const guardianPlans = allPlans.filter((p) => p.target === 'RESPONSAVEL' && p.isActive !== false);
  const plansForForm = guardianPlans.length > 0 ? guardianPlans : GUARDIAN_BILLING_PLANS;

  return (
    <main className="min-h-dvh bg-telemetry-base text-telemetry-text-primary flex items-center justify-center p-4 sm:p-6">
      <div className="bg-telemetry-card border border-telemetry-border/20 rounded-2xl max-w-lg w-full p-5 sm:p-8 space-y-5">
        <div className="space-y-1.5 border-b border-telemetry-border/20 pb-3">
          <span className="text-xs font-semibold text-telemetry-blue bg-telemetry-blue/10 px-2.5 py-0.5 rounded-full">
            ECA Digital · Ativação de Responsável
          </span>
          <h1 className="text-xl font-bold text-telemetry-text-primary">
            Ativação de Conta do Responsável Legal
          </h1>
          <p className="text-xs text-telemetry-text-muted">
            Olá, <strong>{guardianName}</strong>! Sua autorização para <strong>{minorName}</strong> no <strong>{ctName}</strong> foi confirmada.
          </p>
        </div>

        <AvisoAtivacaoForm token={token} minorName={minorName} guardianName={guardianName} plans={plansForForm} />

        <div className="pt-2 border-t border-telemetry-border/20 text-xs text-telemetry-text-muted text-center">
          RKT Gestão Esportiva — Tutela e Proteção de Dados (ECA Digital e LGPD)
        </div>
      </div>
    </main>
  );
}
