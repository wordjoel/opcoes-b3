import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { getAllUniverseAssetsSnapshot } from '../../services/universeService';
import { formatBRL, formatPercent } from '../../utils/formatters';

export const GlobalAssetSearch: React.FC = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const assets = useMemo(() => getAllUniverseAssetsSnapshot(), []);

  const results = useMemo(() => {
    const q = query.trim().toUpperCase();
    if (!q) return assets.slice(0, 6);
    return assets
      .filter(
        (a) =>
          a.ticker.includes(q) ||
          a.companyName.toUpperCase().includes(q) ||
          a.sector.toUpperCase().includes(q)
      )
      .slice(0, 7);
  }, [assets, query]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleSelectTicker = (ticker: string) => {
    setOpen(false);
    setQuery('');
    navigate(`/ativos/${ticker}`);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-xs md:max-w-sm">
      <div className="relative flex items-center">
        <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 pointer-events-none" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Buscar ativo B3 (PETR4, VALE3...)"
          aria-label="Pesquisa global de ativos B3"
          className="w-full rounded-lg border border-slate-200/90 dark:border-white/[0.1] bg-slate-50/85 dark:bg-[#111827]/85 pl-8 pr-14 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            aria-label="Limpar busca global"
            className="absolute right-2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <span className="hidden lg:inline-block absolute right-2.5 text-[10px] font-mono text-slate-400 dark:text-slate-500 pointer-events-none">
            Ctrl+K
          </span>
        )}
      </div>

      {open && (
        <div
          role="listbox"
          aria-label="Resultados da pesquisa de ativos"
          className="absolute left-0 right-0 mt-1.5 z-50 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white/95 dark:bg-[#0D1322]/95 backdrop-blur-md shadow-xl overflow-hidden"
        >
          <div className="px-3 py-2 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Pesquisa Global · Universo B3</span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate(`/rastreador${query ? `?q=${encodeURIComponent(query)}` : ''}`);
              }}
              className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Abrir Rastreador
            </button>
          </div>

          {results.length === 0 ? (
            <div className="px-4 py-5 text-center text-xs text-slate-500 dark:text-slate-400">
              Nenhum ativo encontrado para &ldquo;{query}&rdquo; na base demonstrativa.
            </div>
          ) : (
            <div className="divide-y divide-slate-200/70 dark:divide-white/[0.06] max-h-72 overflow-y-auto">
              {results.map((asset) => (
                <button
                  key={asset.ticker}
                  type="button"
                  onClick={() => handleSelectTicker(asset.ticker)}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {asset.ticker}
                      </span>
                      <span className="text-xs text-slate-600 dark:text-slate-400 truncate">
                        {asset.companyName}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {asset.sector} · {asset.hasOptions ? `${asset.optionsCount} séries` : 'Sem opções líquidas'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums text-xs">
                    <div className="text-right">
                      <div className="text-slate-900 dark:text-slate-100 font-semibold">
                        {formatBRL(asset.spotPrice)}
                      </div>
                      <div
                        className={`text-[11px] ${
                          asset.changePercent >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {formatPercent(asset.changePercent)}
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
