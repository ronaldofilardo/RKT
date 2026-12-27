import React from 'react';
import { render } from '@testing-library/react';
import { SectionRenderer } from '../SectionRenderer';
import type { PointDetailsForm, Vencedor } from '../point-details-logic';

export const emptyForm: PointDetailsForm = {
  situacao: null,
  tipo: null,
  golpe: null,
  subtipo1: null,
  subtipo2: null,
  efeito: null,
  duracao: null,
  direcao: null,
  golpeEsp: null,
};

export function makeRefs() {
  return {
    tipoRef: React.createRef<HTMLDivElement>(),
    golpeRef: React.createRef<HTMLDivElement>(),
    duracaoRef: React.createRef<HTMLDivElement>(),
    subtipo1Ref: React.createRef<HTMLDivElement>(),
    efeitoRef: React.createRef<HTMLDivElement>(),
  };
}

export function renderSectionRenderer(
  form: Partial<PointDetailsForm> = {},
  vencedor: Vencedor = 'sacador',
  dispatch = jest.fn(),
) {
  const refs = makeRefs();
  const result = render(
    <SectionRenderer
      form={{ ...emptyForm, ...form }}
      vencedor={vencedor}
      dispatch={dispatch}
      refs={refs}
    />,
  );
  return { ...result, dispatch, refs };
}
