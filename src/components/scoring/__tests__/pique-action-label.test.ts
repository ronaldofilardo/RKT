import {
  formatPiqueActionLabel,
  formatPiqueRegisterButtonLabel,
  type PiqueServeStep,
  type PiqueTriggerDescriptor,
} from '../pique-action-label.logic';

describe('pique-action-label.logic', () => {
  it.each<[PiqueTriggerDescriptor | null, PiqueServeStep, string | undefined]>([
    [{ kind: 'how-ended', option: 'ACE' }, 'none', 'ACE'],
    [{ kind: 'how-ended', option: 'WINNER' }, 'none', 'Winner'],
    [{ kind: 'how-ended', option: 'ERRO_FORCADO' }, 'none', 'Erro Forçado'],
    [{ kind: 'how-ended', option: 'ERRO_NAO_FORCADO' }, 'none', 'Erro Não Forçado'],
    [{ kind: 'how-ended', option: 'SERVE_FAULT' }, 'none', undefined],
    [{ kind: 'fault', faultType: 'out' }, 'none', 'OUT 1º'],
    [{ kind: 'fault', faultType: 'net' }, 'first', 'NET 1º'],
    [{ kind: 'fault', faultType: 'out' }, 'second', 'DF OUT'],
    [{ kind: 'fault', faultType: 'net' }, 'second', 'DF NET'],
    [null, 'second', undefined],
  ])('formatPiqueActionLabel(%j, %s) -> %s', (trigger, step, expected) => {
    expect(formatPiqueActionLabel(trigger, step)).toBe(expected);
  });

  it.each<[string | null | undefined, string]>([
    ['ACE', 'Registrar ACE'],
    ['Winner', 'Registrar Winner'],
    ['OUT 1º', 'Registrar OUT 1º'],
    ['DF NET', 'Registrar DF NET'],
    ['   ', 'Registrar'],
    [null, 'Registrar'],
    [undefined, 'Registrar'],
  ])('formatPiqueRegisterButtonLabel(%s) -> %s', (label, expected) => {
    expect(formatPiqueRegisterButtonLabel(label)).toBe(expected);
  });
});
