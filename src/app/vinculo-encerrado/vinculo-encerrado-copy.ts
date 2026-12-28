import type { ClubExitNoticeKind, ClubExitRole } from '@/services/club-removal-notice.logic';

export interface NoticeHeaderCopy {
  title: string;
  subtitle: (ctName: string) => string;
}

export const NOTICE_HEADER_COPY: Record<ClubExitNoticeKind, NoticeHeaderCopy> = {
  REMOVED_BY_GESTOR: {
    title: 'Vínculo encerrado pelo gestor',
    subtitle: (ctName) => `O gestor da academia ${ctName} encerrou o seu vínculo com o clube.`,
  },
  UNLINKED_APPROVED: {
    title: 'Desvinculação aprovada',
    subtitle: (ctName) => `Sua solicitação de desvinculação da academia ${ctName} foi aprovada.`,
  },
  UNLINKED_AUTO_APPROVED: {
    title: 'Desvinculação concluída automaticamente',
    subtitle: (ctName) => `Após o prazo de 5 dias úteis, seu vínculo com ${ctName} foi encerrado automaticamente.`,
  },
};

export const ROLE_PLAN_COPY: Record<ClubExitRole, { planLabel: string; description: string; planHref: string; continueHref: string }> = {
  ATHLETE: {
    planLabel: 'Assinar Plano Atleta Independente',
    description: 'Você pode continuar no teste gratuito, assinar o plano individual de atleta ou vincular-se a outro clube.',
    planHref: '/atleta?abrirPlanos=1',
    continueHref: '/atleta',
  },
  COACH: {
    planLabel: 'Assinar Plano Treinador Particular',
    description: 'Você pode continuar no teste gratuito, assinar o plano de Treinador Particular ou aguardar convite de outro clube.',
    planHref: '/treinador?abrirPlanos=1',
    continueHref: '/treinador',
  },
  GUARDIAN: {
    planLabel: 'Ver Planos para Responsável',
    description: 'Você pode manter o acompanhamento básico, assinar Responsável Pro / Família ou vincular o atleta a outra academia.',
    planHref: '/responsavel?abrirPlanos=1',
    continueHref: '/responsavel',
  },
};
