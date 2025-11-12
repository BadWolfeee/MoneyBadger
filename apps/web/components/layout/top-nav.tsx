"use client";

import Link from 'next/link';
import { ModeToggle } from '../mode-toggle';

export function TopNav() {
  return (
    <header className="border-b bg-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between">
        <Link href="/dashboard" className="font-semibold tracking-tight">
          <span className="text-primary">Fin</span>360°
        </Link>
        <div className="flex items-center gap-3">
          <ModeToggle />
        </div>
      </div>
    </header>
  );
}
