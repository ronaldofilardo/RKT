import { prisma } from '@/lib/prisma';
import { fetchAllPlans } from '@/core/billing/plans-repository';
import { buscarOuCriarCustomer } from '@/lib/asaas/asaas-customer.service';
import {
  criarAssinaturaAsaas,
  obterPrimeiraCobrancaAssinatura,
  obterQrCodePixAsaas,
} from '@/lib/asaas/asaas-subscription.service';
import { resolveCheckoutPayer, type PayerInfo } from './checkout-payer.logic';
import type { CheckoutSessionInput } from '@/schemas/checkout';

async function cancelStaleTrialSubscriptions(userId: string, payer: PayerInfo) {
  if (typeof prisma.subscription?.updateMany !== 'function') return;
  const scope = payer.isCt
    ? { ctId: payer.ctId }
    : payer.playerId
      ? { playerId: payer.playerId }
      : { userId, ctId: null, playerId: null };
  await prisma.subscription.updateMany({
    where: { ...scope, status: 'TRIAL' },
    data: { status: 'CANCELED', rescissionReason: 'REPLACED_BY_NEW_CHECKOUT' },
  });
}

export async function processCheckoutSession(
  userId: string,
  input: CheckoutSessionInput,
  context?: { activeContextId?: string | null; activeArea?: string | null },
) {
  const plans = await fetchAllPlans();
  const plan = plans.find((p) => p.id === input.planTier && p.isActive !== false);
  if (!plan) throw new Error('Plano selecionado inválido.');

  const value = input.cycle === 'MONTHLY' ? plan.monthlyPrice : plan.yearlyPrice;
  const payer = await resolveCheckoutPayer(userId, input.dependentPlayerId, {
    planTarget: plan.target,
    activeContextId: context?.activeContextId,
    inputCpf: input.cpf,
  });

  const customer = await buscarOuCriarCustomer({
    name: payer.name, cpfCnpj: payer.cpfCnpj, email: payer.email,
    phone: payer.phone, externalReference: payer.externalReference,
  });

  const nextDueDate = new Date().toISOString().slice(0, 10);
  const asaasSub = await criarAssinaturaAsaas({
    customer: customer.id,
    billingType: input.billingType,
    value,
    nextDueDate,
    cycle: input.cycle,
    description: `RKT - ${plan.name} (${input.cycle === 'MONTHLY' ? 'Mensal' : 'Anual'})`,
    externalReference: payer.externalReference,
  });

  const cobranca = await obterPrimeiraCobrancaAssinatura(asaasSub.id);
  let pixData: { encodedImage: string; payload: string } | null = null;
  if (input.billingType === 'PIX' && cobranca?.id) {
    try { pixData = await obterQrCodePixAsaas(cobranca.id); } catch {}
  }

  await cancelStaleTrialSubscriptions(userId, payer);

  const invoiceCreate = cobranca
    ? {
        create: {
          asaasPaymentId: cobranca.id, value, dueDate: new Date(), status: 'PENDING',
          billingType: input.billingType, invoiceUrl: cobranca.invoiceUrl,
          bankSlipUrl: cobranca.bankSlipUrl, pixCopiaECola: pixData?.payload,
          pixQrCodeBase64: pixData?.encodedImage,
        },
      }
    : undefined;

  const subscription = await prisma.subscription.create({
    data: {
      userId: payer.isCt ? null : userId,
      ctId: payer.isCt ? payer.ctId : null,
      playerId: payer.playerId ?? null,
      planTier: plan.id,
      cycle: input.cycle,
      status: 'TRIAL',
      asaasCustomerId: customer.id,
      asaasSubscriptionId: asaasSub.id,
      invoices: invoiceCreate,
    },
    include: { invoices: true },
  });

  return {
    subscriptionId: subscription.id,
    asaasSubscriptionId: asaasSub.id,
    value,
    billingType: input.billingType,
    pix: pixData ? { qrCodeBase64: pixData.encodedImage, copiaECola: pixData.payload } : null,
    invoiceUrl: cobranca?.invoiceUrl ?? null,
  };
}
