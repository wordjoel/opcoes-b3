import React, { createContext, useContext, useState } from 'react';
import {
  DataSourceMode,
  HermesProvider,
  PageId,
  ScannerOpportunity,
  StrategyType,
} from '../types/domain';
import { APP_ENV_CONFIG } from '../services/config';

interface StrategyDraft {
  strategyType: StrategyType;
  asset: string;
  opportunity?: ScannerOpportunity;
}

interface AppContextValue {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  dataSourceMode: DataSourceMode;
  setDataSourceMode: (mode: DataSourceMode) => void;
  selectedSymbol: string;
  setSelectedSymbol: (symbol: string) => void;
  strategyDraft: StrategyDraft | null;
  openStrategyWithOpportunity: (opp: ScannerOpportunity) => void;
  openMarketMonitorForSymbol: (symbol: string) => void;
  hermesProvider: HermesProvider;
  setHermesProvider: (provider: HermesProvider) => void;
  pushPermission: NotificationPermission | 'unsupported';
  requestPushPermission: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  // Se VITE_API_BASE_URL estiver configurado, inicia em 'production'; caso contrário, inicia em 'demo' isolado
  const [dataSourceMode, setDataSourceMode] = useState<DataSourceMode>(
    APP_ENV_CONFIG.apiBaseUrl ? 'production' : 'demo'
  );
  const [selectedSymbol, setSelectedSymbol] = useState<string>('PETR4');
  const [strategyDraft, setStrategyDraft] = useState<StrategyDraft | null>(null);
  const [hermesProvider, setHermesProvider] = useState<HermesProvider>('Backend Orchestrator');
  const [pushPermission, setPushPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  const openStrategyWithOpportunity = (opp: ScannerOpportunity) => {
    setSelectedSymbol(opp.asset);
    setStrategyDraft({
      strategyType: opp.strategyType,
      asset: opp.asset,
      opportunity: opp,
    });
    setActivePage('strategies');
  };

  const openMarketMonitorForSymbol = (symbol: string) => {
    setSelectedSymbol(symbol);
    setActivePage('market-monitor');
  };

  const requestPushPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPushPermission('unsupported');
      return;
    }
    const result = await Notification.requestPermission();
    setPushPermission(result);
  };

  return (
    <AppContext.Provider
      value={{
        activePage,
        setActivePage,
        dataSourceMode,
        setDataSourceMode,
        selectedSymbol,
        setSelectedSymbol,
        strategyDraft,
        openStrategyWithOpportunity,
        openMarketMonitorForSymbol,
        hermesProvider,
        setHermesProvider,
        pushPermission,
        requestPushPermission,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser usado dentro de AppProvider');
  return ctx;
}
