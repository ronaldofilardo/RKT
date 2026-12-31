'use client';

import Link from 'next/link';
import { appPath } from '@/core/access/app-path.logic';
import { NotifBadge } from '@/components/ui/notif-badge';
import { NavIcon } from '@/components/ui/nav-icons';
import type { Shortcut } from './dashboard-shortcuts.logic';
import type { DashboardView } from '../dashboard.types';

function resolveCardStyle(shortcut: Shortcut) {
  const accentTextClass = shortcut.highlight ? 'text-telemetry-blue-light' : 'text-telemetry-text-primary';
  if (shortcut.soon) return { containerClass: 'border-telemetry-border/10 bg-telemetry-elevated opacity-50 cursor-default', accentTextClass };
  if (shortcut.highlight) return { containerClass: 'border-telemetry-blue/50 bg-telemetry-blue/10 hover:bg-telemetry-blue/20 cursor-pointer', accentTextClass };
  return { containerClass: 'border-telemetry-border/15 bg-telemetry-card hover:bg-telemetry-elevated hover:border-telemetry-border/30 cursor-pointer', accentTextClass };
}

export function ShortcutCard({
  shortcut,
  activeArea,
  badgeCount,
  onClick,
  onCardClick,
}: {
  shortcut: Shortcut;
  activeArea?: string | null;
  badgeCount?: number;
  onClick: (view: DashboardView) => void;
  onCardClick?: () => void;
}) {
  const isAction = !shortcut.soon && !shortcut.href;
  const { containerClass, accentTextClass } = resolveCardStyle(shortcut);

  const content = (
    <div
      className={`relative flex flex-col items-center gap-2 p-4 rounded-lg border transition-colors duration-150 select-none ${containerClass}`}
      role={isAction ? 'button' : undefined}
      tabIndex={isAction ? 0 : shortcut.soon ? -1 : undefined}
      aria-label={shortcut.label}
      onClick={isAction ? () => {
        onCardClick?.();
        if (shortcut.view) onClick(shortcut.view as DashboardView);
      } : undefined}
      onKeyDown={
        isAction
          ? (e) => {
              if ((e.key === 'Enter' || e.key === ' ') && shortcut.view) {
                e.preventDefault();
                onCardClick?.();
                onClick(shortcut.view as DashboardView);
              }
            }
          : undefined
      }
    >
      {badgeCount !== undefined && badgeCount > 0 && (
        <NotifBadge count={badgeCount} />
      )}
      {shortcut.soon && (
        <span className="absolute top-2 right-2 text-xs font-medium text-telemetry-text-muted/70 bg-telemetry-elevated px-1.5 py-0.5 rounded">
          Em breve
        </span>
      )}
      <NavIcon itemKey={shortcut.key} className={`h-6 w-6 shrink-0 ${accentTextClass}`} />
      <span className={`text-[13px] font-semibold text-center leading-tight ${accentTextClass}`}>
        {shortcut.label}
      </span>
      <span className="text-xs text-telemetry-text-muted text-center leading-tight">
        {shortcut.sublabel}
      </span>
    </div>
  );

  if (shortcut.href && !shortcut.soon) {
    const resolved = appPath(activeArea, shortcut.href);
    return <Link href={resolved as any} className="block" onClick={onCardClick}>{content}</Link>;
  }

  return content;
}
