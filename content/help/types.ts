import type { ComponentType, PropsWithChildren } from 'react';

/** Componente MDX que renderiza o corpo de um artigo da Central de Ajuda. */
export type HelpMdxComponent = ComponentType<PropsWithChildren>;

/** Âncora interna de uma seção dentro de um artigo da Central/Academy. */
export interface HelpAnchor {
  id: string;
  label: string;
}

/** Passo do roadmap guiado exibido no topo da página do perfil. */
export interface HelpRoadmapStep {
  step: number;
  title: string;
  slug: string;
  anchor?: string;
}

/** Metadados puros de um artigo (sem import de React/MDX, seguro em Client/Jest). */
export interface HelpArticleMeta {
  slug: string;
  title: string;
  description: string;
  menuKey?: string;
  soon?: boolean;
  anchors?: readonly HelpAnchor[];
}

/** Artigo de ajuda dentro do conteúdo de um perfil. */
export interface HelpArticle extends HelpArticleMeta {
  Component: HelpMdxComponent;
}

/** Manifesto puro de um perfil (sem imports de MDX). */
export interface HelpPerfilMeta {
  slug: string;
  title: string;
  roadmap?: readonly HelpRoadmapStep[];
  articles: readonly HelpArticleMeta[];
}

/** Manifesto de conteúdo de um perfil (Atleta, Treinador, Gestor...). */
export interface HelpPerfilContent {
  slug: string;
  title: string;
  roadmap?: readonly HelpRoadmapStep[];
  articles: HelpArticle[];
}

/** Página de referência transversal (glossário, FAQ) válida para todos os perfis. */
export interface HelpReferencia {
  slug: string;
  title: string;
  description: string;
  Component: HelpMdxComponent;
}
