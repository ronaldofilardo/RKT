import type { BillingAccountState } from '@/types/billing';

export interface MyBillingCoverage {
  kind: 'PERSONAL' | 'CLUB' | 'FAMILY' | 'BASIC_GUARDIAN' | 'STAFF';
  label: string;
  clubName?: string | null;
}

export interface MyBillingInvoiceDto {
  id: string;
  dueDate: string;
  value: string;
  status: string;
  billingType: string | null;
  invoiceUrl: string | null;
  bankSlipUrl: string | null;
  pixCopiaECola: string | null;
  paidAt: string | null;
}

export interface MyBillingSubscriptionDto {
  id: string;
  planTier: string;
  planLabel: string;
  cycle: 'MONTHLY' | 'YEARLY';
  status: string;
  effectiveValue: string | null;
  paymentMethod: string | null;
  currentPeriodEnd: string | null;
  pastDueSince: string | null;
}

export interface MyBillingPayload {
  billingState: BillingAccountState;
  coverage: MyBillingCoverage;
  subscription: MyBillingSubscriptionDto | null;
  invoices: MyBillingInvoiceDto[];
}
