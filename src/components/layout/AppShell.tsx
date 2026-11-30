import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, ChevronRight } from 'lucide-react';
import { NAV_MODULES } from './navigation';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { PWAInstallButton } from '../common/PWAInstallButton';
import { OfflineIndicator } from '../common/OfflineIndicator';
import { ThemeToggle } from '../common/ThemeToggle';
import { MarketCenterBackdrop } from '../common/MarketCenterBackdrop';
import { GlobalAssetSearch } from '../common/GlobalAssetSearch';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const currentModule =
    NAV_MODULES.find((m) =>
      m.path === '/' ? location.pathname === '/' : location.pathname.startsWith(m.path)
    ) ?? NAV_MODULES[0];

  return (
    <div className="relative min-h-dvh flex bg-slate-50 dark:bg-[#0A0E17] text-slate-900 dark:text-slate-100 transition-colors duration-150">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="relative flex-1 min-w-0 flex flex-col">
        <MarketCenterBackdrop variant="workspace" />

        <header className="sticky top-0 z-30 min-h-14 sm:min-h-16 bg-white/80 dark:bg-[#0A0E17]/78 backdrop-blur-md border-b border-slate-200/80 dark:border-white/[0.08] px-4 sm:px-6 pt-[env(safe-area-inset-top)] flex items-center justify-between gap-4 no-print">
          {/* Zone 1: Mobile menu trigger + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
              aria-label="Abrir navegação"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1.5 text-sm min-w-0">
              <Link
                to="/"
                className="hidden sm:inline font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors whitespace-nowrap"
              >
                B3 Opções Pro
              </Link>
              <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-slate-400 dark:text-slate-600 shrink-0" aria-hidden="true" />
              <h1 className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {currentModule.label}
              </h1>
            </div>
          </div>

          {/* Zone 2: Global B3 Asset Search */}
          <div className="hidden md:flex flex-1 justify-center px-2">
            <GlobalAssetSearch />
          </div>

          {/* Zone 3: Theme switch + Install PWA / API Settings */}
          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <PWAInstallButton variant="header" />
            <Link
              to="/configuracoes"
              className="hidden sm:inline-flex rounded-lg border border-slate-200 dark:border-white/[0.1] bg-white/80 dark:bg-[#111827]/80 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E293B] transition-colors whitespace-nowrap shrink-0"
            >
              Conexão API
            </Link>
          </div>
        </header>

        {/* Mobile Global Search Bar */}
        <div className="md:hidden relative z-20 px-4 pt-3 no-print">
          <GlobalAssetSearch />
        </div>

        <main className="relative z-10 flex-1 px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-8 max-w-[1440px] w-full mx-auto">
          <div
            key={location.pathname}
            className="module-enter module-stage-glass rounded-2xl p-3.5 sm:p-5 lg:p-6"
          >
            {children}
          </div>
        </main>
      </div>

      <MobileNav onOpenMenu={() => setMobileOpen(true)} />
      <OfflineIndicator />
    </div>
  );
};
