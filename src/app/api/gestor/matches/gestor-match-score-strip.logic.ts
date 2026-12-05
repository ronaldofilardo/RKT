/** Remove `history` acumulado de `scoreState` antes de serializar listagens do Gestor. */
export function stripMatchScoreHistory(rawScoreState: unknown): unknown {
  if (!rawScoreState || typeof rawScoreState !== 'object' || Array.isArray(rawScoreState)) {
    return rawScoreState;
  }
  const record = rawScoreState as Record<string, unknown>;
  if ('state' in record && record.state && typeof record.state === 'object') {
    return { state: record.state, history: [] };
  }
  if ('history' in record) {
    const { history: _ignored, ...rest } = record;
    return rest;
  }
  return rawScoreState;
}
