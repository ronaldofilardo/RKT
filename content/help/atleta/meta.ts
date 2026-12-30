import type { HelpPerfilMeta } from '../types';

/** Metadados puros do perfil Atleta (cobre variantes independente/clube × maior/menor). */
export const ATLETA_META: HelpPerfilMeta = {
  slug: 'atleta',
  title: 'Atleta',
  roadmap: [
    { step: 1, title: 'Conhecer o painel inicial', slug: 'inicio' },
    { step: 2, title: 'Consultar minhas partidas', slug: 'minhas-partidas' },
    { step: 3, title: 'Criar partida (atleta independente)', slug: 'nova-partida' },
    { step: 4, title: 'Analisar relatórios pós-jogo', slug: 'relatorios' },
    { step: 5, title: 'Gerenciar vínculo com clubes', slug: 'clubes' },
  ],
  articles: [
    { slug: 'inicio', menuKey: 'atleta-inicio', title: 'Início', description: 'Painel do atleta e diferenças entre perfil independente e de clube.' },
    { slug: 'minhas-partidas', menuKey: 'atleta-partidas', title: 'Minhas Partidas', description: 'Histórico, status, placar e compartilhamento de jogos.' },
    { slug: 'nova-partida', menuKey: 'atleta-nova-partida', title: 'Nova Partida', description: 'Criação de partidas e links (apenas atleta independente).' },
    { slug: 'meus-avulsos', menuKey: 'atleta-avulsos', title: 'Meus Avulsos', description: 'Carteira privada de adversários sem conta e vínculo pós-cadastro.' },
    { slug: 'partidas-publicas', menuKey: 'atleta-publicas', title: 'Partidas Públicas', description: 'Acompanhamento de jogos abertos da comunidade.' },
    { slug: 'relatorios', menuKey: 'atleta-relatorios', title: 'Relatórios', description: 'Análise técnica e estatísticas das partidas concluídas.' },
    { slug: 'estatisticas', menuKey: 'atleta-estatisticas', soon: true, title: 'Minhas Estatísticas', description: 'Em breve: evolução consolidada ao longo da temporada.' },
    { slug: 'meu-treinador', menuKey: 'atleta-treinador', soon: true, title: 'Meu Treinador', description: 'Em breve: área de acompanhamento com o treinador.' },
    { slug: 'clubes', menuKey: 'atleta-clubes', title: 'Meus Clubes', description: 'Vínculo institucional (visível para maiores de 18 anos).' },
    { slug: 'responsaveis', menuKey: 'atleta-responsaveis', soon: true, title: 'Responsáveis', description: 'Em breve: proteção LGPD e ECA Digital para menores de 18 anos.' },
  ],
};
