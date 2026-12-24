import type { TrainingCenter } from '../suporte/types';
import type { AutorizacaoItem } from './club-autorizacoes-table';

export async function fetchGestorAutorizacoes(): Promise<AutorizacaoItem[]> {
  const res = await fetch('/api/gestor/autorizacoes');
  if (!res.ok) throw new Error('Falha ao carregar autorizações');
  const data = await res.json();
  return Array.isArray(data.items) ? data.items : [];
}

export async function fetchGestorBilling<T>(): Promise<T> {
  const res = await fetch('/api/gestor/billing');
  if (!res.ok) throw new Error('Falha ao carregar dados financeiros');
  return (await res.json()) as T;
}

export async function fetchGestorClub(): Promise<TrainingCenter> {
  const res = await fetch('/api/gestor/club');
  if (!res.ok) throw new Error('Falha ao carregar dados do clube');
  const data = await res.json();
  return (data.data || data) as TrainingCenter;
}
