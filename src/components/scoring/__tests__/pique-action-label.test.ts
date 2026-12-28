import {
  formatPiqueActionLabel,
  formatPiqueRegisterButtonLabel,
  type PiqueTriggerDescriptor,
} from '../pique-action-label.logic';

describe('pique-action-label.logic', () => {
  it.each<[PiqueTriggerDescriptor | null, string | undefined]>([
    [{ kind: 'how-ended', option: 'ACE' }, 'ACE'],
    [{ kind: 'how-ended', option: 'WINNER' }, 'Winner'],
    [{ kind: 'how-ended', option: 'ERRO_FORCADO' }, 'Erro Forçado'],
    [{ kind: 'how-ended', option: 'ERRO_NAO_FORCADO' }, 'Erro Não Forçado'],
    [{ kind: 'how-ended', option: 'SERVE_FAULT' }, undefined],
    [{ kind: 'fault', faultType: 'out' }, 'OUT'],
    [{ kind: 'fault', faultType: 'net' }, 'NET'],
    [null, undefined],
  ])('formatPiqueActionLabel(%j) -> %s', (trigger, expected) => {
    expect(formatPiqueActionLabel(trigger, 'second')).toBe(expected);
  });

  it.each<[string | null | undefined, string]>([
    ['ACE', 'Registrar ACE'],
    ['Winner', 'Registrar Winner'],
    ['Erro Forçado', 'Registrar Erro Forçado'],
    ['Erro Não Forçado', 'Registrar Erro Não Forçado'],
    ['OUT', 'Registrar OUT'],
    ['NET', 'Registrar NET'],
    ['   ', 'Registrar'],
    [null, 'Registrar'],
    [undefined, 'Registrar'],
  ])('formatPiqueRegisterButtonLabel(%s) -> %s', (label, expected) => {
    expect(formatPiqueRegisterButtonLabel(label)).toBe(expected);
  });
});
