/** @jest-environment jsdom */
import { renderHook } from '@testing-library/react';
import { usePointDetailsSubtipo2Default } from '../use-point-details-subtipo2-default';
import { initialForm } from '../point-details-reducer';
import type { PointDetailsForm } from '../point-details.types';

describe('usePointDetailsSubtipo2Default', () => {
  it('despacha SET_SUBTIPO2 assim que golpe é escolhido e respeita override manual posterior', () => {
    const dispatch = jest.fn();
    const formNoGolpe: PointDetailsForm = { ...initialForm, situacao: 'fundo', tipo: 'erro_nao_forcado' };
    const { rerender } = renderHook(
      ({ form }) => usePointDetailsSubtipo2Default('net', form, dispatch),
      { initialProps: { form: formNoGolpe } },
    );
    expect(dispatch).not.toHaveBeenCalled();

    const formWithGolpe: PointDetailsForm = { ...formNoGolpe, golpe: 'fh' };
    rerender({ form: formWithGolpe });
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_SUBTIPO2', value: 'net' });

    // Simula o usuário trocando manualmente para 'out' e depois limpando para null
    dispatch.mockClear();
    rerender({ form: { ...formWithGolpe, subtipo2: 'out' } });
    rerender({ form: { ...formWithGolpe, subtipo2: null } });
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('não despacha nada quando initialSubtipo2 é undefined', () => {
    const dispatch = jest.fn();
    const form: PointDetailsForm = { ...initialForm, situacao: 'fundo', tipo: 'erro_nao_forcado', golpe: 'bh' };
    renderHook(() => usePointDetailsSubtipo2Default(undefined, form, dispatch));
    expect(dispatch).not.toHaveBeenCalled();
  });
});
