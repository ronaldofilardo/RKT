import type {
  FinancialInvoiceItem,
  FinancialOverviewData,
  FinancialUserItem,
} from './financeiro-types';

export async function fetchFinancialInvoices(): Promise<FinancialInvoiceItem[]> {
  const res = await fetch('/api/suporte/financeiro/invoices');
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data?.items) ? data.items : [];
}

export async function fetchFinancialOverview(): Promise<FinancialOverviewData | null> {
  const res = await fetch('/api/suporte/financeiro/overview');
  if (!res.ok) return null;
  return (await res.json()) as FinancialOverviewData;
}

export async function fetchFinancialUsers(): Promise<FinancialUserItem[]> {
  const res = await fetch('/api/suporte/financeiro/users');
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data?.items) ? data.items : [];
}

export async function markSubscriptionReajusteNotified(
  subscriptionId: string,
): Promise<string | null> {
  const res = await fetch(
    `/api/suporte/financeiro/subscriptions/${encodeURIComponent(subscriptionId)}/notify-reajuste`,
    { method: 'POST' },
  );
  if (!res.ok) return null;
  const data = await res.json();
  return data.item?.reajusteNotifiedAt ?? new Date().toISOString();
}
