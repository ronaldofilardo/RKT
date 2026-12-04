'use client';

import { SessionProvider } from './SessionContext';
import { ThemeProvider } from './ThemeContext';
import { FloatingSpectatorProvider } from './FloatingSpectatorContext';
import { FloatingSpectatorHost } from '@/components/spectate/FloatingSpectatorHost';
import { AuthMeProvider } from './AuthMeContext';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthMeProvider>
        <SessionProvider>
          <FloatingSpectatorProvider>
            {children}
            <FloatingSpectatorHost />
          </FloatingSpectatorProvider>
        </SessionProvider>
      </AuthMeProvider>
    </ThemeProvider>
  );
}
