import type { HelpPerfilMeta } from '../types';

/** Metadados puros do perfil Espectador (sem imports de MDX — seguro em Client/Jest). */
export const ESPECTADOR_META: HelpPerfilMeta = {
  slug: 'espectador',
  title: 'Espectador',
  roadmap: [
    { step: 1, title: 'Explorar partidas públicas', slug: 'partidas-publicas' },
    { step: 2, title: 'Acompanhar um jogo ao vivo', slug: 'ao-vivo' },
    { step: 3, title: 'Rever minhas anotações', slug: 'minhas-anotacoes' },
  ],
  articles: [
    {
      slug: 'partidas-publicas',
      menuKey: 'espectador-publicas',
      title: 'Partidas Públicas',
      description: 'Lista de partidas abertas para acompanhamento na plataforma.',
    },
    {
      slug: 'ao-vivo',
      menuKey: 'espectador-aovivo',
      title: 'Ao Vivo',
      description: 'Acompanhamento em tempo real, convite por link e leitura do placar.',
    },
    {
      slug: 'minhas-anotacoes',
      menuKey: 'espectador-anotadas',
      title: 'Minhas Anotações',
      description: 'Consulta às partidas que você acompanhou ou anotou.',
    },
  ],
};
