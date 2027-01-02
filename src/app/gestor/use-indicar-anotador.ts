import { useState, useEffect } from 'react';
import { extractErrorMessage } from '@/lib/error-parser';
import type { AssignableGuardianCandidate } from '@/app/api/gestor/matches/[id]/assign/match-assign-guardians.logic';
import type { ClubMatchItem, CoachItem } from './types';

function getRawAssignedIds(match: ClubMatchItem): string[] {
  if (match.assignedCoaches && match.assignedCoaches.length > 0) {
    return match.assignedCoaches.map((ac) => ac.coach.id).filter(Boolean);
  }
  return match.assignedCoachId ? [match.assignedCoachId] : [];
}

export function useIndicarAnotador(
  open: boolean,
  match: ClubMatchItem | null,
  coaches: CoachItem[],
  onOpenChange: (open: boolean) => void,
  onSuccess: () => void,
) {
  const [selectedCoachIds, setSelectedCoachIds] = useState<string[]>([]);
  const [guardians, setGuardians] = useState<AssignableGuardianCandidate[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !match) return;
    const activeIds = new Set(coaches.map((c) => c.user.id));
    const rawAssigned = getRawAssignedIds(match);
    const activeAssigned = rawAssigned.filter((id) => activeIds.has(id));
    const initial = activeAssigned.length > 0
      ? activeAssigned
      : rawAssigned.length === 0 && coaches[0]?.user.id ? [coaches[0].user.id] : [];
    setSelectedCoachIds(initial);
    setGuardians([]);
    setError(null);

    if (typeof globalThis.fetch !== 'function') return;
    let cancelled = false;
    Promise.resolve(globalThis.fetch(`/api/gestor/matches/${match.id}/assign`))
      .then((res) => (res?.ok && typeof res.json === 'function' ? res.json() : null))
      .then((data: { guardians?: AssignableGuardianCandidate[] } | null) => {
        if (cancelled || !Array.isArray(data?.guardians)) return;
        const list = data.guardians;
        setGuardians(list);
        const assignedGuardians = list
          .filter((g) => g.eligible && rawAssigned.includes(g.userId))
          .map((g) => g.userId);
        if (assignedGuardians.length > 0) {
          setSelectedCoachIds((prev) => Array.from(new Set([...prev, ...assignedGuardians])));
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [open, match, coaches]);

  function toggleCoach(coachId: string) {
    setSelectedCoachIds((prev) =>
      prev.includes(coachId) ? prev.filter((id) => id !== coachId) : [...prev, coachId],
    );
  }

  async function handleConfirm() {
    if (selectedCoachIds.length === 0) {
      setError('Selecione ao menos um treinador ou responsável.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const payload = selectedCoachIds.length === 1
        ? { coachUserId: selectedCoachIds[0] }
        : { coachUserId: selectedCoachIds[0], coachUserIds: selectedCoachIds };
      const res = await fetch(`/api/gestor/matches/${match!.id}/assign`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(extractErrorMessage(data, 'Não foi possível indicar o anotador. Tente novamente.'));
      }
      onOpenChange(false);
      onSuccess();
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Não foi possível indicar o anotador. Tente novamente.'));
    } finally {
      setSubmitting(false);
    }
  }

  return { selectedCoachIds, guardians, submitting, error, toggleCoach, handleConfirm };
}
