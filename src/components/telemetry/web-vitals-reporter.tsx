'use client';

import { useReportWebVitals } from 'next/web-vitals';

/** Mascara segmentos dinâmicos (CUID, UUID, tokens numéricos) para conformidade LGPD. */
export function sanitizeVitalPath(pathname: string): string {
  return pathname
    .split('/')
    .map((segment) => {
      if (!segment) return segment;
      if (/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(segment)) return ':id';
      if (/^c[a-z0-9]{20,}$/i.test(segment)) return ':id';
      if (/^\d+$/.test(segment)) return ':id';
      if (segment.length >= 28 && /^[A-Za-z0-9_-]+$/.test(segment)) return ':token';
      return segment;
    })
    .join('/');
}

/**
 * Coletor nativo de Core Web Vitals (zero dependência externa, CSP `connect-src 'self'`).
 * Sem envio automático em produção para preservar a cota do plano Vercel Hobby;
 * registra em `console.debug` fora de produção e expõe ponto único para telemetria futura.
 */
export function WebVitalsReporter() {
  useReportWebVitals((metric) => {
    if (process.env.NODE_ENV === 'production') return;
    const path = sanitizeVitalPath(window.location.pathname);
    console.debug('[web-vitals]', {
      name: metric.name,
      value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value) / (metric.name === 'CLS' ? 1000 : 1),
      rating: metric.rating,
      path,
    });
  });

  return null;
}
