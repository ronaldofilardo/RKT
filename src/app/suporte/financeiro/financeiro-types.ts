export type FinanceiroSubtab = 'visao-geral' | 'usuarios' | 'isencoes' | 'cobrancas';

export interface FinancialUserItem {
  id: string;
  subscriptionId: string | null;
  name: string;
  email: string;
  cpf: string | null;
  role: string;
  profiles?: string[];
  createdAt: string;
  clubName: string | null;
  status: string;
  planTier: string | null;
  planName: string;
  cycle: 'MONTHLY' | 'YEARLY' | null;
  billingType: string | null;
  monthlyFee: number;
  dueDate: string | null;
  nextAdjustmentAt: string | null;
  daysUntilAdjustment: number | null;
  adjustmentUrgency: 'NONE' | 'SCHEDULED' | 'SOON_45D' | 'URGENT_30D' | 'NOTIFIED';
  reajusteNotifiedAt: string | null;
  matchesUsed: number;
  matchesLimit: number | null;
  daysRemaining: number | null;
  canCreateMatch: boolean;
  message: string;
  isClubOnlyMember?: boolean;
  coveredByLabel?: string | null;
  exemptionTargetType?: 'CT' | 'USER' | null;
  exemptionTargetId?: string | null;
  exemptionSummary?: string | null;
  feeDiscountSummary?: string | null;
}

export interface FinancialOverviewData {
  inTrial: number;
  active: number;
  pastDue: number;
  suspended: number;
  estimatedMrr: number;
  totalPaidRevenue: number;
  exemptions?: {
    totalActive: number;
    accessGrantCount: number;
    feeDiscountCount: number;
    longRunningRenewingCount: number;
    expiredCount?: number;
  };
}

export interface FinancialInvoiceItem {
  id: string;
  subscriptionId: string;
  asaasPaymentId: string | null;
  value: number;
  dueDate: string;
  status: string;
  billingType: string;
  invoiceUrl: string | null;
  bankSlipUrl: string | null;
  pixCopiaECola: string | null;
  paidAt: string | null;
  createdAt: string;
  planTier: string;
  payerName: string;
  payerEmail: string | null;
}
