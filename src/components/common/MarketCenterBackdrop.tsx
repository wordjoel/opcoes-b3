import React, { useEffect, useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';

interface MarketCenterBackdropProps {
  variant?: 'workspace' | 'lite';
}

const DARK_BACKDROP_SRC = '/src/assets/images/stock_market_dark_backdrop_1796044851594.jpg';
const LIGHT_BACKDROP_SRC = '/src/assets/images/stock_market_light_backdrop_1796044852555.jpg';

export const MarketCenterBackdrop: React.FC<MarketCenterBackdropProps> = ({
  variant = 'workspace',
}) => {
  const { isDark } = useTheme();
  const [imgError, setImgError] = useState(false);

  const src = isDark ? DARK_BACKDROP_SRC : LIGHT_BACKDROP_SRC;

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const containerPosition =
    variant === 'workspace'
      ? 'fixed inset-0 lg:left-64 z-0 pointer-events-none overflow-hidden select-none no-print'
      : 'fixed inset-0 z-0 pointer-events-none overflow-hidden select-none no-print';

  return (
    <div className={containerPosition} aria-hidden="true">
      <div className="relative w-full h-full flex items-center justify-center">
        {!imgError ? (
          <img
            src={src}
            alt="Cenário arquitetônico da bolsa de valores e mercado de ações"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full max-w-[1440px] object-cover object-center opacity-[0.26] dark:opacity-[0.34] scale-[1.02] transition-opacity duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-500/10 via-transparent to-emerald-500/10" />
        )}

        {/* Measured radial & vertical scrim keeping center artwork visible while preserving text legibility */}
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(248,250,252,0.14)_0%,rgba(248,250,252,0.68)_65%,rgba(248,250,252,0.92)_100%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(10,14,23,0.12)_0%,rgba(10,14,23,0.64)_65%,rgba(10,14,23,0.90)_100%)]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-slate-50/60 via-transparent to-slate-50/75 dark:from-[#0A0E17]/65 dark:via-transparent dark:to-[#0A0E17]/80"
        />
      </div>
    </div>
  );
};
