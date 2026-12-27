import { NextRequest } from 'next/server';
import { makeAuthHeadersSync } from '@/test-helpers/auth';

export const PLAYER_ID = 'player-123';

export const ANNOTATOR = makeAuthHeadersSync(PLAYER_ID, 'ANNOTATOR');
export const OTHER_ANNOTATOR = makeAuthHeadersSync('other-user', 'ANNOTATOR');
export const ADMIN = makeAuthHeadersSync('admin-1', 'ADMIN');
export const ANNOTATOR_2 = makeAuthHeadersSync('user-2', 'ANNOTATOR');
export const COACH = makeAuthHeadersSync('coach-user', 'ANNOTATOR', {
  'x-active-area': 'TREINADOR_CLUBE',
});

export function defaultActor() {
  return {
    userId: PLAYER_ID,
    isActive: true,
    canOperate: true,
    memberships: [],
    athletePlayerId: null,
    athleteCtIds: [],
    guardianOfPlayerIds: [],
    followedPlayerIds: [],
  };
}

export function getReq(headers: Record<string, string> = {}) {
  return new NextRequest(`http://localhost:3000/api/players/${PLAYER_ID}`, {
    method: 'GET',
    headers: { ...ANNOTATOR_2, ...headers },
  });
}

export function putReq(body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(`http://localhost:3000/api/players/${PLAYER_ID}`, {
    method: 'PUT',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...ANNOTATOR, ...headers },
  });
}

export function patchReq(body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(`http://localhost:3000/api/players/${PLAYER_ID}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...ANNOTATOR, ...headers },
  });
}

export function deleteReq(headers: Record<string, string> = {}) {
  return new NextRequest(`http://localhost:3000/api/players/${PLAYER_ID}`, {
    method: 'DELETE',
    headers: { ...ANNOTATOR, ...headers },
  });
}

export function playerParams(id = PLAYER_ID) {
  return { params: Promise.resolve({ id }) };
}
