'use client';

import { use, useState, useEffect } from 'react';
import { isValidCpf } from '@/lib/validators/cpf.validator';
import { NavIcon } from '@/components/ui/nav-icons';
import { useConviteInvite } from './use-convite-invite';
import { ConviteMinorCard } from './convite-minor-card';
import { ConviteGuardianFields } from './convite-guardian-fields';
import { ConviteConsentBoxes } from './convite-consent-boxes';
import { ConviteSuccessCard } from './convite-success-card';
import { acceptGuardianInvite } from '../../guardian-invites.api';

export default function ResponsavelConvitePage({ params: paramsPromise }: { params: Promise<{ token: string }> }) {
  const { token } = use(paramsPromise);
  const { loading, inviteData, error: fetchError } = useConviteInvite(token);
  const [guardianName, setGuardianName] = useState('');
  const [guardianCpf, setGuardianCpf] = useState('');
  const [relationship, setRelationship] = useState('PAI');
  const [dataConsent, setDataConsent] = useState(false);
  const [broadcastConsent, setBroadcastConsent] = useState(false);
  const [statsConsent, setStatsConsent] = useState(false);
  const [declaration, setDeclaration] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [alreadyHasActiveAccount, setAlreadyHasActiveAccount] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (inviteData?.preGuardianName) setGuardianName(inviteData.preGuardianName);
  }, [inviteData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guardianName.trim() || guardianName.trim().length < 3) return setError('Informe seu nome completo (mínimo 3 caracteres).');
    if (!isValidCpf(guardianCpf)) return setError('Informe um CPF válido com 11 dígitos.');
    if (!dataConsent) return setError('O consentimento de dados esportivos é obrigatório.');
    if (!declaration) return setError('A declaração de responsabilidade legal é obrigatória.');
    setSubmitting(true); setError(null);
    try {
      const purposes = ['DATA', broadcastConsent && 'BROADCAST', statsConsent && 'STATS'].filter(Boolean) as string[];
      const data = await acceptGuardianInvite(token, { guardianName, guardianCpf, relationship, purposes, declaration: true });
      setAlreadyHasActiveAccount(data.alreadyHasActiveAccount);
      setSuccess(true);
    } catch (err: any) { setError(err.message || 'Erro inesperado.'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <main className="min-h-dvh bg-telemetry-base text-telemetry-text-primary flex items-center justify-center p-4"><div className="text-xs text-telemetry-text-muted">Carregando dados do convite...</div></main>;
  if (fetchError || !inviteData) return <main className="min-h-dvh bg-telemetry-base text-telemetry-text-primary flex items-center justify-center p-4"><div className="bg-telemetry-card border border-telemetry-border/20 rounded-2xl max-w-md w-full p-6 text-center space-y-3"><div className="flex justify-center"><NavIcon itemKey="alert" className="h-8 w-8 text-telemetry-alert" /></div><h1 className="text-base font-bold">Convite Indisponível</h1><p className="text-xs text-telemetry-text-muted">{fetchError || 'Convite não encontrado.'}</p></div></main>;
  if (success) return <ConviteSuccessCard minorName={inviteData.minorName} token={token} alreadyHasActiveAccount={alreadyHasActiveAccount} />;

  return (
    <main className="min-h-dvh bg-telemetry-base text-telemetry-text-primary flex items-center justify-center p-4 sm:p-6">
      <div className="bg-telemetry-card border border-telemetry-border/20 rounded-2xl max-w-lg w-full p-5 sm:p-8 space-y-5">
        <div className="border-b border-telemetry-border/20 pb-3 space-y-1">
          <span className="text-xs font-semibold text-telemetry-blue bg-telemetry-blue/10 px-2 py-0.5 rounded">ECA Digital · LGPD</span>
          <h1 className="text-xl font-bold">Autorização de Responsável Legal</h1>
          <p className="text-xs text-telemetry-text-muted">Gestor e treinador da partida terão acesso aos dados. <a href="/termos/responsavel" target="_blank" rel="noopener noreferrer" className="text-telemetry-blue underline">Ler termo completo (v2.0)</a></p>
        </div>
        <ConviteMinorCard minorName={inviteData.minorName} trainingCenterName={inviteData.trainingCenterName} />
        {error && <div className="p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-xs rounded-lg">{error}</div>}
        <form method="post" onSubmit={handleSubmit} className="space-y-4">
          <ConviteGuardianFields guardianName={guardianName} setGuardianName={setGuardianName} guardianCpf={guardianCpf} setGuardianCpf={setGuardianCpf} relationship={relationship} setRelationship={setRelationship} preGuardianCpfMasked={inviteData.preGuardianCpfMasked} />
          <ConviteConsentBoxes dataConsent={dataConsent} setDataConsent={setDataConsent} broadcastConsent={broadcastConsent} setBroadcastConsent={setBroadcastConsent} statsConsent={statsConsent} setStatsConsent={setStatsConsent} declaration={declaration} setDeclaration={setDeclaration} />
          <div className="bg-telemetry-alert/10 border border-telemetry-alert/30 rounded-lg p-2.5 text-xs text-telemetry-alert flex items-start gap-2"><NavIcon itemKey="alert" className="h-4 w-4 shrink-0 mt-0.5" /><span>Apenas 1 responsável legal é registrado para cada atleta menor (Monotutela Estrita). Os dados são cruzados com o cadastro do clube.</span></div>
          <button type="submit" disabled={submitting || !dataConsent || !declaration || !guardianName || !guardianCpf} className="w-full min-h-[44px] bg-telemetry-blue text-white font-semibold py-2.5 rounded-lg text-sm hover:bg-telemetry-blue/90 disabled:opacity-40 cursor-pointer">
            {submitting ? 'Confirmando...' : 'Confirmar e Assumir Tutela'}
          </button>
        </form>
      </div>
    </main>
  );
}
