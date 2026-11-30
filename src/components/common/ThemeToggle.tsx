import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ compact = false }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
      title={isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro'}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E293B] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        compact ? 'p-2' : 'px-3 py-2 text-xs font-medium'
      }`}
    >
      {isDark ? (
        <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
      ) : (
        <Moon className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
      )}
      {!compact && <span>{isDark ? 'Claro' : 'Escuro'}</span>}
    </button>
  );
};
