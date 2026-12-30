'use client';

import { useState } from 'react';
import type { Route } from 'next';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HELP_REFERENCIA_META, HELP_DYNAMIC_LINKS } from '@content/help/referencia-meta';
import { Pill } from './mdx';
import { AcademyReplayTourLink } from './academy-replay-tour-link';
import { CloseIcon, MenuIcon } from './help-icons';

export interface AcademySidebarItem {
  slug: string;
  title: string;
  soon?: boolean;
}

export interface AcademySidebarProps {
  perfilSlug: string;
  perfilTitle: string;
  articles: readonly AcademySidebarItem[];
}

function linkClass(active: boolean): string {
  const base = 'flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue';
  return active
    ? `${base} bg-telemetry-surface font-semibold text-telemetry-blue-light`
    : `${base} text-telemetry-text-muted hover:bg-telemetry-surface/50 hover:text-telemetry-text-primary`;
}

/** Sidebar responsiva da Academy com navegação derivada do manifesto do perfil. */
export function AcademySidebar({ perfilSlug, perfilTitle, articles }: AcademySidebarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const perfilHref = `/help/${perfilSlug}`;
  const close = () => setOpen(false);
  const navCls = `${open ? 'block' : 'hidden'} mt-3 space-y-5 rounded-lg border border-telemetry-border/20 bg-telemetry-surface/30 p-3 lg:block lg:mt-0`;

  return (
    <aside aria-label="Navegação da Academy" className="mb-6 lg:mb-0">
      <div className="flex items-center justify-between rounded-lg border border-telemetry-border/20 bg-telemetry-surface/40 px-3 py-2 lg:hidden">
        <span className="text-sm font-semibold text-telemetry-text-primary">{perfilTitle}</span>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="academy-nav"
          aria-label={open ? 'Fechar menu da Academy' : 'Abrir menu da Academy'}
          onClick={() => setOpen((prev) => !prev)}
          className="rounded-md border border-telemetry-border/30 p-1.5 text-telemetry-text-primary hover:bg-telemetry-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue"
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>
      <nav id="academy-nav" className={navCls}>
        <div>
          <p className="mb-2 px-3 text-xs font-semibold text-telemetry-text-muted">{perfilTitle}</p>
          <ul className="space-y-1">
            <li>
              <Link href={perfilHref as Route} aria-current={pathname === perfilHref ? 'page' : undefined} onClick={close} className={linkClass(pathname === perfilHref)}>
                Início
              </Link>
            </li>
            {articles.map((item) => {
              const href = `${perfilHref}/${item.slug}`;
              const active = pathname === href;
              return (
                <li key={item.slug}>
                  <Link href={href as Route} aria-current={active ? 'page' : undefined} onClick={close} className={linkClass(active)}>
                    <span className="truncate">{item.title}</span>
                    {item.soon && <Pill tone="soon">Em breve</Pill>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="border-t border-telemetry-border/20 pt-4">
          <p className="mb-2 px-3 text-xs font-semibold text-telemetry-text-muted">Referência</p>
          <ul className="space-y-1">
            {HELP_REFERENCIA_META.map((ref) => (
              <li key={ref.slug}>
                <Link href={ref.href as Route} aria-current={pathname === ref.href ? 'page' : undefined} onClick={close} className={linkClass(pathname === ref.href)}>
                  {ref.shortLabel}
                </Link>
              </li>
            ))}
            {HELP_DYNAMIC_LINKS.map((item) => (
              <li key={item.slug}>
                <Link href={item.href as Route} aria-current={pathname === item.href ? 'page' : undefined} onClick={close} className={linkClass(pathname === item.href)}>
                  {item.shortLabel}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <AcademyReplayTourLink onNavigate={close} />
      </nav>
    </aside>
  );
}
