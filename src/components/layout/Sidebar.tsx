import React from 'react';
import { NavLink } from 'react-router-dom';
import { X, TrendingUp, Smartphone } from 'lucide-react';
import { PRIMARY_NAV_MODULES, SECONDARY_NAV_MODULES } from './navigation';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const navContent = (
    <div className="flex h-full flex-col bg-white/85 dark:bg-[#0D1322]/82 backdrop-blur-md border-r border-slate-200/80 dark:border-white/[0.08]">
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200/80 dark:border-white/[0.08] shrink-0">
        <NavLink
          to="/"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/10 dark:bg-blue-600/20 border border-blue-500/25 dark:border-blue-500/30 text-blue-600 dark:text-blue-400">
            <TrendingUp className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
            B3 Opções Pro
          </span>
        </NavLink>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
          aria-label="Fechar menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5" aria-label="Navegação principal">
        {PRIMARY_NAV_MODULES.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.path === '/'}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-all duration-150 whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-50/90 dark:bg-blue-600/18 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 shadow-[0_2px_12px_-3px_rgba(37,99,235,0.28)]'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-white/[0.05] hover:translate-x-0.5 border border-transparent'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}

        <div className="pt-3 mt-2 border-t border-slate-200/80 dark:border-white/[0.08] space-y-0.5">
          <div className="px-3 pb-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
            Ferramentas Complementares
          </div>
          {SECONDARY_NAV_MODULES.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.id}
                to={item.path}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap ${
                    isActive
                      ? 'bg-blue-50/90 dark:bg-blue-600/18 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-white/[0.05] hover:translate-x-0.5 border border-transparent'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      <div className="p-3.5 border-t border-slate-200/80 dark:border-white/[0.08] space-y-2.5 text-[11px] text-slate-500 dark:text-slate-500 leading-relaxed">
        <NavLink
          to="/lite"
          onClick={onCloseMobile}
          className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 dark:border-white/[0.1] bg-slate-50/80 dark:bg-[#111827]/75 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-blue-400 dark:hover:border-blue-500/40 hover:text-blue-600 dark:hover:text-blue-300 transition-all duration-150 hover:translate-x-0.5"
        >
          <span className="inline-flex items-center gap-2">
            <Smartphone className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>Versão PWA Enxuta</span>
          </span>
          <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">/lite</span>
        </NavLink>
        <div>
          <div className="font-medium text-slate-700 dark:text-slate-400">Plataforma Analítica B3</div>
          <div>Análise e simulação · Sem envio de ordens</div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-dvh sticky top-0 no-print">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
