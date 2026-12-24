import type { TimelinePoint } from '@/core/scoring/types';

const DIRECT_ESP_MAP: Record<string, string> = {
  drop_shot: 'drop',
  lob: 'lob',
  bate_pronto: 'bate_pronto',
  approach: 'approach_fh',
};

const DIRECT_GOLPE_MAP: Record<string, string> = {
  deixadinha: 'drop',
  drop: 'drop',
  lob: 'lob',
  bate_pronto: 'bate_pronto',
  smash: 'sm',
  approach_fh: 'approach_fh',
  approach_bh: 'approach_bh',
  backhand: 'bh',
  bh: 'bh',
  forehand: 'fh',
  fh: 'fh',
};

function isBackhand(lado: string, golpe: string): boolean {
  return lado === 'backhand' || golpe === 'backhand' || golpe === 'vbh';
}

function classifyByEsp(esp: string, lado: string, golpe: string): string | null {
  if (esp === 'swing_volley') return isBackhand(lado, golpe) ? 'svbh' : 'svfh';
  return DIRECT_ESP_MAP[esp] ?? null;
}

export function classifyStrokeCategory(p: TimelinePoint): string | null {
  const r = p.rallyDetails;
  if (!r) return null;

  const esp = r.golpe_esp?.toLowerCase() ?? '';
  const golpe = r.golpe?.toLowerCase() ?? '';
  const lado = ((r as { lado?: string }).lado ?? '').toLowerCase();

  const byEsp = classifyByEsp(esp, lado, golpe);
  if (byEsp) return byEsp;
  if (golpe === 'voleio' || golpe === 'vfh' || golpe === 'vbh') {
    return isBackhand(lado, golpe) ? 'vbh' : 'vfh';
  }
  return DIRECT_GOLPE_MAP[golpe] ?? (lado === 'backhand' ? 'bh' : lado === 'forehand' ? 'fh' : null);
}
