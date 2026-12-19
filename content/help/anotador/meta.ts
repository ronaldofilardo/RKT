import type { HelpPerfilMeta } from '../types';

/** Metadados puros do perfil Anotador (espelha `OPERACAO` em `buildMenu`). */
export const ANOTADOR_META: HelpPerfilMeta = {
  slug: 'anotador',
  title: 'Anotador',
  roadmap: [
    { step: 1, title: 'Conferir fila de espera', slug: 'aguardando' },
    { step: 2, title: 'Criar partida e abrir /scoring', slug: 'nova-partida' },
    { step: 3, title: 'Acompanhar partidas ao vivo', slug: 'ao-vivo' },
    { step: 4, title: 'Revisar partidas anotadas', slug: 'partidas-anotadas' },
  ],
  articles: [
    { slug: 'inicio', menuKey: 'inicio', title: 'Início', description: 'Visão geral da operação e atalhos principais.' },
    { slug: 'historico', menuKey: 'historico', title: 'Histórico', description: 'Partidas finalizadas e acesso a relatórios.' },
    { slug: 'partidas-anotadas', menuKey: 'partidas-anotadas', title: 'Partidas Anotadas', description: 'Jogos assumidos e registrados por você.' },
    { slug: 'ao-vivo', menuKey: 'ao-vivo', title: 'Ao Vivo', description: 'Partidas em andamento na quadra.' },
    { slug: 'aguardando', menuKey: 'aguardando', title: 'Aguardando', description: 'Fila de partidas esperando anotador.' },
    { slug: 'partidas-publicas', menuKey: 'partidas-publicas', title: 'Partidas Públicas', description: 'Jogos abertos visíveis na plataforma.' },
    { slug: 'atletas', menuKey: 'atletas', title: 'Atletas', description: 'Consulta ao cadastro de jogadores.' },
    { slug: 'nova-partida', menuKey: 'nova-partida', title: 'Nova Partida', description: 'Configuração de partida e operação do placar /scoring.' },
  ],
};
