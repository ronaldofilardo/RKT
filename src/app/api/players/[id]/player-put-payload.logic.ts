export interface PlayerUpdatePayloadInput {
  name?: string;
  gender?: string | null;
  dominance?: string | null;
  backhand?: string | null;
  rankings?: Record<string, { category?: string; points?: number }> | null;
  nickname?: string | null;
  club?: string;
  city?: string;
  state?: string;
}

export function buildPlayerUpdatePayload(
  data: PlayerUpdatePayloadInput,
  calculatedAge?: number,
  parsedBirthDate?: Date,
  identityData?: Record<string, unknown>,
) {
  const updateData: Record<string, unknown> = {};
  const setIf = (k: string, v: unknown) => {
    if (v !== undefined) updateData[k] = v;
  };

  setIf('name', data.name !== undefined ? data.name.trim() : undefined);
  setIf('gender', data.gender);
  setIf('age', calculatedAge);
  setIf('birthDate', parsedBirthDate);
  setIf('dominance', data.dominance);
  setIf('backhand', data.backhand);
  setIf('rankings', data.rankings);
  setIf('nickname', data.nickname);
  setIf('club', data.club);
  setIf('city', data.city);
  setIf('state', data.state);
  if (identityData) Object.assign(updateData, identityData);
  return updateData;
}
