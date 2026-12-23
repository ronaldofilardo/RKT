import type { HelpPerfilMeta } from '../types';

/** Metadados puros do perfil Gestor (sem imports de MDX — seguro em Client/Jest). */
export const GESTOR_META: HelpPerfilMeta = {
  slug: 'gestor',
  title: 'Gestor',
  roadmap: [
    { step: 1, title: 'Visão Geral do painel', slug: 'visao-geral' },
    { step: 2, title: 'Cadastrar e convidar treinadores', slug: 'treinadores' },
    { step: 3, title: 'Organizar atletas e solicitações', slug: 'atletas', anchor: 'solicitacoes' },
    { step: 4, title: 'Acompanhar partidas e anotadores', slug: 'partidas' },
    { step: 5, title: 'Revisar financeiro do clube', slug: 'financeiro' },
  ],
  articles: [
    {
      slug: 'visao-geral',
      menuKey: 'gestao-visao-geral',
      title: 'Visão Geral',
      description: 'Tela inicial do clube: as 5 abas do topo, primeiros passos e papel de cada pessoa.',
    },
    {
      slug: 'treinadores',
      menuKey: 'gestao-treinadores',
      title: 'Treinadores',
      description: 'Como cadastrar professores, copiar o link de convite e gerar um novo se precisar.',
    },
    {
      slug: 'atletas',
      menuKey: 'gestao-atletas',
      title: 'Atletas do Clube',
      description: 'Cadastrar alunos, ligar contas que já existem e responder pedidos de entrada.',
      anchors: [
        { id: 'menor-de-idade', label: 'Menor de idade' },
        { id: 'meus-atletas', label: 'Meus atletas' },
        { id: 'geral', label: 'Geral' },
        { id: 'solicitacoes', label: 'Solicitações' },
      ],
    },
    {
      slug: 'atletas-menor',
      menuKey: 'gestao-atletas',
      title: 'Menor de idade (ECA)',
      description: 'Passo a passo completo com prints para autorizar e liberar conta de atleta menor.',
    },
    {
      slug: 'atletas-whatsapp',
      menuKey: 'gestao-atletas',
      title: 'Modelos de WhatsApp',
      description: 'Mensagens prontas com botão copiar para enviar aos responsáveis legais.',
    },
    {
      slug: 'partidas',
      menuKey: 'gestao-partidas',
      title: 'Partidas do Clube',
      description: 'Ver jogos do clube (Meu clube e Outros), escolher anotador e abrir resultados.',
    },
    {
      slug: 'dados-do-clube',
      menuKey: 'gestao-clube',
      title: 'Dados do Clube',
      description: 'Editar informações da academia, baixar o contrato, autorizações e encerramento.',
      anchors: [
        { id: 'institucional', label: 'Institucional' },
        { id: 'autorizacoes', label: 'Autorizações' },
        { id: 'contrato', label: 'Contrato' },
        { id: 'encerramento', label: 'Encerramento' },
      ],
    },
    {
      slug: 'torneios',
      menuKey: 'torneios',
      soon: true,
      title: 'Torneios',
      description: 'Em breve: organização de competições e chaves do clube.',
    },
    {
      slug: 'financeiro',
      menuKey: 'financeiro',
      title: 'Financeiro',
      description: 'Conferir o Plano Atual e o Histórico de Faturas da academia.',
    },
  ],
};
