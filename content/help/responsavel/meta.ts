import type { HelpPerfilMeta } from '../types';

/** Metadados puros do perfil Responsável (sem imports de MDX — seguro em Client/Jest). */
export const RESPONSAVEL_META: HelpPerfilMeta = {
  slug: 'responsavel',
  title: 'Responsável',
  roadmap: [
    { step: 1, title: 'Confirmar vínculo e acessos', slug: 'meus-dependentes', anchor: 'acessos' },
    { step: 2, title: 'Conceder autorizações do menor', slug: 'meus-dependentes', anchor: 'autorizacoes' },
    { step: 3, title: 'Acompanhar partidas dos dependentes', slug: 'partidas-dos-dependentes' },
  ],
  articles: [
    {
      slug: 'meus-dependentes',
      menuKey: 'responsavel-dependentes',
      title: 'Meus Dependentes',
      description: 'Área da família: autorizações, partidas, avisos, acessos do menor e ajuda.',
      anchors: [
        { id: 'autorizacoes', label: 'Autorizações' },
        { id: 'partidas', label: 'Partidas' },
        { id: 'avisos', label: 'Avisos' },
        { id: 'acessos', label: 'Acessos' },
        { id: 'ajuda', label: 'Ajuda' },
      ],
    },
    {
      slug: 'partidas-dos-dependentes',
      menuKey: 'responsavel-historico',
      title: 'Partidas dos Dependentes',
      description: 'Lista de jogos dos dependentes, placares e como funciona a transmissão ao vivo.',
    },
    {
      slug: 'planos',
      menuKey: 'responsavel-planos',
      title: 'Planos',
      description: 'Comparativo de planos e opções de assinatura para responsáveis e dependentes.',
    },
  ],
};
