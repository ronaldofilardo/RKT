export async function markNotificationsReadByType(
  type: 'POOL_MATCH_WITH_MY_ATHLETE' | 'POOL_MATCH_AVAILABLE',
): Promise<boolean> {
  const res = await fetch('/api/notifications/read-all', {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ type }),
  });
  return res.ok;
}
