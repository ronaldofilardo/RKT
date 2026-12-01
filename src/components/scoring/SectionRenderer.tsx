'use client';

import {
  getTipoOptions, getGolpeOptions, SITUACAO_OPTIONS, TIPO_LABELS, TIPO_DESCRIPTIONS, GOLPE_LABELS,
  type PointDetailsForm, type Vencedor, type Action,
} from './point-details-logic';
import { Section } from './point-details-section';
import { Pills, toLabelMap } from './pills-component';
import { computeSectionRenderer, type SectionRendererRefs } from './section-renderer.logic';
import { PointDetailsCascadeSections } from './point-details-cascade-sections';
import { TIPO_LABELS_COLLAPSED, TIPO_DESCRIPTIONS_COLLAPSED, collapseTipoOptions } from './section-renderer-collapse';

interface SectionRendererProps {
  form: PointDetailsForm;
  vencedor: Vencedor;
  dispatch: React.Dispatch<Action>;
  refs: SectionRendererRefs;
  hitterCandidates?: { id: string; name: string }[];
  receiverCandidates?: { id: string; name: string }[];
  startSection?: number;
  isDoubles?: boolean;
  /** S3 fix: colapsa erro_forcado/erro_nao_forcado em "Erro" (ver section-renderer-collapse.ts). */
  collapseErrorTypes?: boolean;
}

export function SectionRenderer({ form, vencedor, dispatch, refs, hitterCandidates, receiverCandidates, startSection = 1, isDoubles = false, collapseErrorTypes = false }: SectionRendererProps) {
  const computed = computeSectionRenderer(form, vencedor);
  const tipoLabels = collapseErrorTypes ? TIPO_LABELS_COLLAPSED : TIPO_LABELS;
  const tipoDescriptions = collapseErrorTypes ? TIPO_DESCRIPTIONS_COLLAPSED : TIPO_DESCRIPTIONS;

  return (
    <div ref={refs.containerRef} className="flex-1 overflow-y-auto px-4 py-3 sm:px-5 sm:py-4 space-y-3 sm:space-y-4" data-testid="modal-content">
      {receiverCandidates && receiverCandidates.length > 0 && (
        <Section num="⚡" label="Lado de Devolução (Ponto Decisivo)">
          <Pills
            options={receiverCandidates.map(c => c.id)}
            selected={form.receiverId}
            onChange={v => dispatch({ type: 'SET_RECEIVER', value: v })}
            labelMap={Object.fromEntries(receiverCandidates.map(c => [c.id, c.name]))}
          />
        </Section>
      )}

      {startSection <= 1 && (
        <Section num="1" label="Situação do Ponto">
          <Pills
            options={SITUACAO_OPTIONS.map(o => o.value)}
            selected={form.situacao}
            onChange={v => dispatch({ type: 'SET_SITUACAO', value: v })}
            labelMap={toLabelMap(SITUACAO_OPTIONS)}
          />
        </Section>
      )}

      {form.situacao && startSection <= 2 && (
        <Section num="2" label="Resultado do Ponto" ref={refs.tipoRef}>
          <Pills
            options={collapseTipoOptions(getTipoOptions(vencedor, form.situacao), collapseErrorTypes)}
            selected={form.tipo}
            onChange={v => dispatch({ type: 'SET_TIPO', value: v })}
            labelMap={tipoLabels}
          />
          <p className="text-[11px] text-telemetry-text-muted mt-1.5 leading-relaxed">
            {form.tipo ? tipoDescriptions[form.tipo] : 'Selecione como o ponto terminou'}
          </p>
        </Section>
      )}

      {hitterCandidates &&
        hitterCandidates.length > 0 &&
        form.tipo &&
        !(form.situacao === 'saque' && (form.tipo === 'erro_forcado' || form.tipo === 'erro_nao_forcado')) && (
        <Section num="" label={form.tipo === 'winner' ? 'Quem fez o Winner?' : 'Quem errou?'}>
          <Pills
            options={hitterCandidates.map(c => c.id)}
            selected={form.hitterId}
            onChange={v => dispatch({ type: 'SET_HITTER', value: form.hitterId === v ? null : v })}
            labelMap={Object.fromEntries(hitterCandidates.map(c => [c.id, c.name]))}
          />
        </Section>
      )}

      {form.situacao && form.tipo && (
        <Section num="3" label="Golpe" ref={refs.golpeRef}>
          <Pills
            options={getGolpeOptions(vencedor, form.situacao, form.tipo, isDoubles)}
            selected={form.golpe}
            onChange={v => dispatch({ type: 'SET_GOLPE', value: v })}
            labelMap={GOLPE_LABELS}
          />
        </Section>
      )}

      <PointDetailsCascadeSections form={form} dispatch={dispatch} refs={refs} computed={computed} />
    </div>
  );
}
