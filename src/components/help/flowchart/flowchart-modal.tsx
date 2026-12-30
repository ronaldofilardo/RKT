'use client';

import { useCallback, useId, useRef, useState } from 'react';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import type { ProfileFlowchart } from '@content/help/flowchart-types';
import { FlowchartCanvas } from './flowchart-canvas';
import { FlowchartDetailBar } from './flowchart-detail-bar';
import { useFlowchartModalA11y } from './use-flowchart-modal-a11y';
import { CloseIcon, MapIcon } from '../help-icons';

/** Botão gatilho + modal acessível com fluxograma interativo em SVG. */
export function FlowchartModal({
  perfilSlug,
  flowchart,
}: {
  readonly perfilSlug: string;
  readonly flowchart: ProfileFlowchart;
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState(flowchart.nodes[0]?.id ?? '');
  const panelRef = useRef<HTMLDivElement>(null);
  const skipRestoreFocusRef = useRef(false);
  const titleId = useId();
  const closeModal = useCallback(() => setIsOpen(false), []);
  const openModal = useCallback(() => {
    skipRestoreFocusRef.current = false;
    setIsOpen(true);
  }, []);

  useFlowchartModalA11y({ isOpen, containerRef: panelRef, skipRestoreFocusRef, onEscape: closeModal });

  const openManual = useCallback(
    (slug: string, anchor?: string) => {
      skipRestoreFocusRef.current = true;
      setIsOpen(false);
      router.push(`/help/${perfilSlug}/${slug}${anchor ? `#${anchor}` : ''}` as Route);
    },
    [perfilSlug, router],
  );

  const selectedNode = flowchart.nodes.find((node) => node.id === selectedNodeId) ?? flowchart.nodes[0];

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-telemetry-blue px-4 py-2 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-telemetry-blue-light whitespace-nowrap"
      >
        <MapIcon />
        Ver fluxograma do perfil
      </button>

      {isOpen ? (
        <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Fechar ao clicar fora"
            onClick={closeModal}
            className="fixed inset-0 cursor-default bg-black/70"
          />
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-xl border border-telemetry-border/40 bg-telemetry-card text-telemetry-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue sm:rounded-xl"
          >
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-telemetry-border/20 px-5 py-4">
              <div className="min-w-0">
                <h2 id={titleId} className="text-lg font-semibold tracking-tight">{flowchart.title}</h2>
                <p className="mt-0.5 text-sm text-telemetry-text-muted">{flowchart.subtitle}</p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-telemetry-text-muted">
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-telemetry-blue-light bg-telemetry-blue/20" />Fluxo principal</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-dashed border-telemetry-text-muted bg-telemetry-elevated" />Outro ator</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rotate-45 border border-telemetry-alert bg-telemetry-card" />Decisão</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-telemetry-purple bg-telemetry-card" />Apoio</span>
                </div>
              </div>
              <button type="button" onClick={closeModal} aria-label="Fechar fluxograma" className="rounded-lg border border-telemetry-border/30 p-1.5 text-telemetry-text-primary hover:bg-telemetry-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue"><CloseIcon /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto overscroll-contain bg-telemetry-base p-4">
              <FlowchartCanvas flowchart={flowchart} selectedNodeId={selectedNodeId} onSelectNode={setSelectedNodeId} />
            </div>
            {selectedNode ? <FlowchartDetailBar node={selectedNode} onOpenManual={openManual} /> : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
