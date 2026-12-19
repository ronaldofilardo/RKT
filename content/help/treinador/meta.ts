import type { HelpPerfilMeta } from '../types';

/** Metadados puros do perfil Treinador (cobre variantes avulso e clube). */
export const TREINADOR_META: HelpPerfilMeta = {
  slug: 'treinador',
  title: 'Treinador',
  roadmap: [
    { step: 1, title: 'Entender a área ativa', slug: 'inicio' },
    { step: 2, title: 'Gerenciar atletas e vínculos', slug: 'meus-atletas' },
    { step: 3, title: 'Criar nova partida', slug: 'nova-partida' },
    { step: 4, title: 'Acompanhar jogos ao vivo', slug: 'ao-vivo' },
    { step: 5, title: 'Analisar relatórios técnicos', slug: 'relatorios' },
  ],
  articles: [
    { slug: 'inicio', menuKey: 'treinador-inicio', title: 'Início', description: 'Comece por aqui: diferença entre treinador particular e treinador de clube.' },
    { slug: 'historico', menuKey: 'treinador-historico', title: 'Histórico', description: 'Partidas finalizadas dos atletas acompanhados.' },
    { slug: 'partidas-anotadas', menuKey: 'treinador-partidas-anotadas', title: 'Partidas Anotadas', description: 'Jogos em que você marcou os pontos no celular.' },
    { slug: 'ao-vivo', menuKey: 'treinador-ao-vivo', title: 'Ao Vivo', description: 'Acompanhar o placar na hora e entender as siglas do ponto a ponto.' },
    { slug: 'meus-atletas', menuKey: 'treinador-atletas', title: 'Meus Atletas', description: 'Como ver seus alunos (aparece como "Atletas" dentro de clubes).' },
    { slug: 'solicitacoes', menuKey: 'treinador-solicitacoes', title: 'Solicitações', description: 'Aceitar ou recusar pedidos de alunos (só para treinador particular).' },
    { slug: 'relatorios', menuKey: 'treinador-relatorios', title: 'Relatórios', description: 'Ler o resumo do jogo para planejar o próximo treino.' },
    { slug: 'partidas-publicas', menuKey: 'partidas-publicas', title: 'Partidas Públicas', description: 'Jogos públicos abertos na plataforma.' },
    { slug: 'nova-partida', menuKey: 'nova-partida', title: 'Nova Partida', description: 'Criar um jogo, escolher quem anota e mandar o link pelo WhatsApp.' },
    { slug: 'financeiro', menuKey: 'financeiro', soon: true, title: 'Financeiro', description: 'Em breve: planos e cobranças da área técnica.' },
  ],
};
