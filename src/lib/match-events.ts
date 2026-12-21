import { EventEmitter } from 'events';

type MatchEventType = 'point_scored' | 'state_changed' | 'session_updated' | 'comment_created' | 'comment_updated' | 'comment_deleted' | 'arrangement_updated';

export interface MatchEvent {
  id: string;
  type: MatchEventType;
  matchId: string;
  data: unknown;
  timestamp: number;
}

const emitter = new EventEmitter();
emitter.setMaxListeners(200);

const MAX_BUFFERED_EVENTS = 50;
const MAX_BUFFERED_MATCHES = 500;
const BUFFER_TTL_MS = 15 * 60 * 1000;

const eventBuffers = new Map<string, MatchEvent[]>();
const bufferLastTouch = new Map<string, number>();
let eventSeq = 0;

/** Remove buffers expirados por TTL e impõe teto de chaves (LRU simples) para evitar vazamento em lambdas quentes. */
export function pruneStaleBuffers(now: number = Date.now()): void {
  for (const [matchId, lastTouch] of bufferLastTouch.entries()) {
    if (now - lastTouch > BUFFER_TTL_MS) {
      bufferLastTouch.delete(matchId);
      eventBuffers.delete(matchId);
    }
  }
  if (eventBuffers.size <= MAX_BUFFERED_MATCHES) return;
  const oldestFirst = [...bufferLastTouch.entries()].sort((a, b) => a[1] - b[1]);
  const overflow = eventBuffers.size - MAX_BUFFERED_MATCHES;
  for (let i = 0; i < overflow; i += 1) {
    const id = oldestFirst[i]?.[0];
    if (!id) break;
    bufferLastTouch.delete(id);
    eventBuffers.delete(id);
  }
}

export function emitMatchEvent(matchId: string, type: MatchEventType, data: unknown) {
  const now = Date.now();
  eventSeq += 1;
  const event: MatchEvent = {
    id: `${now}-${eventSeq}`,
    type,
    matchId,
    data,
    timestamp: now,
  };

  let buffer = eventBuffers.get(matchId);
  if (!buffer) {
    if (eventBuffers.size >= MAX_BUFFERED_MATCHES) pruneStaleBuffers(now);
    buffer = [];
    eventBuffers.set(matchId, buffer);
  }
  bufferLastTouch.set(matchId, now);
  buffer.push(event);
  if (buffer.length > MAX_BUFFERED_EVENTS) {
    buffer.shift();
  }

  emitter.emit(matchId, event);
}

export function getMissedEvents(matchId: string, lastEventId?: string | null): MatchEvent[] {
  if (!lastEventId) return [];
  const buffer = eventBuffers.get(matchId);
  if (!buffer || buffer.length === 0) return [];
  bufferLastTouch.set(matchId, Date.now());
  const idx = buffer.findIndex((e) => e.id === lastEventId);
  if (idx === -1) return [...buffer];
  return buffer.slice(idx + 1);
}

export function subscribeMatch(matchId: string, handler: (event: MatchEvent) => void): () => void {
  emitter.on(matchId, handler);
  return () => { emitter.off(matchId, handler); };
}

export function getMatchEventBufferSize(): number {
  return eventBuffers.size;
}
