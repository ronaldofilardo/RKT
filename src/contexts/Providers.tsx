'use client';

import { SessionProvider } from './SessionContext';
import { ThemeProvider } from './ThemeContext';
import { FloatingSpectatorProvider } from './FloatingSpectatorContext';
import { FloatingSpectatorHost } from '@/components/spectate/FloatingSpectatorHost';
import { AuthMeProvider } from './AuthMeContext';
import { GlobalBillingBannerHost } from '@/components/billing/global-billing-banner-host';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthMeProvider>
        <SessionProvider>
          <FloatingSpectatorProvider>
            <GlobalBillingBannerHost />
            {children}
            <FloatingSpectatorHost />
          </FloatingSpectatorProvider>
        </SessionProvider>
      </AuthMeProvider>
    </ThemeProvider>
  );
}
