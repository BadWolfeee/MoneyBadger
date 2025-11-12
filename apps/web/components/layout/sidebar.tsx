"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '../../lib/utils';

const items = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/budget', label: 'Budżet' },
  { href: '/transactions', label: 'Transakcje' },
  { href: '/portfolio', label: 'Portfel' },
  { href: '/goals', label: 'Cele' },
  { href: '/settings', label: 'Ustawienia' },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="border-r bg-card/30">
      <nav className="p-4 space-y-1">
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className={cn(
              'block rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground',
              pathname === it.href ? 'bg-accent text-accent-foreground' : 'text-muted-foreground',
            )}
          >
            {it.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
