'use client';

import { useEffect, useState } from 'react';
import type { Route } from 'next';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { showHelpEntry } from '@/core/help/help-perfil.logic';
import { resolveHelpHref } from '@/core/help/help-route-map.logic';
import { Tooltip } from '@/components/ui/tooltip';

interface HelpFloatButtonProps {
  variant?: 'floating' | 'inline';
  className?: string;
}

/**
 * Botão "Ajuda" contextual para telas sem menu (Fatia 4 da Academy).
 * Em `/scoring` usa `variant="inline"` dentro do footer para não sobrepor o placar.
 */
export function HelpFloatButton({ variant = 'floating', className }: HelpFloatButtonProps) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [href, setHref] = useState('/help');

  useEffect(() => {
    const area = sessionStorage.getItem('active_area');
    const role = sessionStorage.getItem('user_role');
    setVisible(showHelpEntry(area, role));
    setHref(resolveHelpHref(pathname, area));
  }, [pathname]);

  if (!visible) return null;

  const defaultCls =
    variant === 'inline'
      ? 'min-h-[36px] min-w-[30px] sm:min-h-[36px] sm:min-w-[34px] flex items-center justify-center bg-telemetry-elevated border border-telemetry-border/15 p-0.5 rounded-md hover:bg-telemetry-active active:scale-[0.97] transition-colors text-xs font-semibold text-telemetry-text-muted hover:text-telemetry-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue'
      : 'fixed right-2 top-10 z-[var(--z-floating)] flex h-9 w-9 items-center justify-center rounded-full border border-telemetry-border/15 bg-telemetry-card/90 text-sm font-semibold text-telemetry-text-muted shadow-lg hover:bg-telemetry-active hover:text-telemetry-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue';

  const link = (
    <Link
      href={href as Route}
      data-compact="true"
      aria-label="Abrir a Central de Ajuda"
      title={variant === 'floating' ? 'Central de Ajuda' : undefined}
      className={className ? `${defaultCls} ${className}` : defaultCls}
    >
      ?
    </Link>
  );

  if (variant === 'inline') {
    return (
      <Tooltip content="Central de Ajuda" align="end">
        {link}
      </Tooltip>
    );
  }
  return link;
}
