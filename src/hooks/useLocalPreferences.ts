import { useEffect, useState } from 'react';
import { setApiClientConfig } from '../services/apiClient';
import { LocalUIPreferences } from '../types/api';

const PREFERENCES_STORAGE_KEY = 'b3_opcoes_pro_ui_prefs_v1';

const DEFAULT_PREFERENCES: LocalUIPreferences = {
  sidebarCollapsed: false,
  defaultRiskFreeRate: 11.75,
  defaultContractMultiplier: 100,
  backendBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
  preferredTimeframe: '1M',
  compactTables: false,
  visibleDashboardWidgets: [
    'market_summary',
    'risk_indicators',
    'followed_assets',
    'top_opportunities',
    'strategy_ranking',
    'upcoming_dividends',
    'alerts',
    'jarbas_activity',
  ],
};

/**
 * Persistência estrita de preferências visuais locais do usuário.
 * Nunca utilizada como banco definitivo de dados financeiros ou cotações.
 */
export function useLocalPreferences() {
  const [preferences, setPreferences] = useState<LocalUIPreferences>(() => {
    if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
    try {
      const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
      if (!raw) return DEFAULT_PREFERENCES;
      return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
    } catch {
      return DEFAULT_PREFERENCES;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota errors in private browsing
    }

    setApiClientConfig({
      baseUrl: preferences.backendBaseUrl,
      mode: preferences.backendBaseUrl.trim() ? 'api' : 'demonstrative',
    });
  }, [preferences]);

  const updatePreference = <K extends keyof LocalUIPreferences>(
    key: K,
    value: LocalUIPreferences[K]
  ) => {
    setPreferences((prev) => ({ ...prev, [key]: value }));
  };

  const resetPreferences = () => {
    setPreferences(DEFAULT_PREFERENCES);
  };

  return {
    preferences,
    updatePreference,
    resetPreferences,
  };
}
