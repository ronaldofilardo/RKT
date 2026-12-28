import type { initialForm } from './point-details-logic';
import type { UsePointDetailsModalOptions } from './use-point-details-modal.types';

export function hasPointDetailsDraft(
  form: typeof initialForm,
  whereWinner: UsePointDetailsModalOptions['whereWinner'],
  howEnded: UsePointDetailsModalOptions['howEnded'],
  noteText: string,
  noteAudio: unknown,
): boolean {
  const editedBase = form.situacao !== (whereWinner ?? null) || form.tipo !== (howEnded ?? null);
  const hasDetails = [form.golpe, form.subtipo1, form.subtipo2, form.efeito, form.duracao, form.direcao, form.golpeEsp].some(Boolean);
  return editedBase || hasDetails || noteText.trim().length > 0 || Boolean(noteAudio);
}
