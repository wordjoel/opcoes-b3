import React from 'react';
import { NavLink } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { NAV_MODULES, PRIMARY_MOBILE_PATHS } from './navigation';

interface MobileNavProps {
  onOpenMenu: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ onOpenMenu }) => {
  const quickItems = NAV_MODULES.filter((item) => PRIMARY_MOBILE_PATHS.includes(item.path));

  return (
    <nav
      aria-label="Navegação rápida mobile"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 min-h-14 pb-[env(safe-area-inset-bottom)] bg-white/82 dark:bg-[#0D1322]/80 backdrop-blur-md border-t border-slate-200/80 dark:border-white/[0.08] px-2 flex items-center justify-around no-print"
    >
      {quickItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.id}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] px-2 rounded-lg text-[11px] font-medium transition-colors ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[64px]">{item.shortLabel}</span>
          </NavLink>
        );
      })}
      <button
        type="button"
        onClick={onOpenMenu}
        className="flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] px-2 rounded-lg text-[11px] font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
        aria-label="Abrir todos os módulos"
      >
        <Menu className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Módulos</span>
      </button>
    </nav>
  );
};
