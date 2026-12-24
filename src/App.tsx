/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AppShell } from './components/layout/AppShell';
import { PwaLitePage } from './components/pages/PwaLitePage';
import { ThemeProvider } from './contexts/ThemeContext';

const DashboardPage = lazy(() =>
  import('./components/pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const AssetTrackerPage = lazy(() =>
  import('./components/pages/AssetTrackerPage').then((m) => ({ default: m.AssetTrackerPage }))
);
const UniverseB3Page = lazy(() =>
  import('./components/pages/UniverseB3Page').then((m) => ({ default: m.UniverseB3Page }))
);
const ScannerPage = lazy(() =>
  import('./components/pages/ScannerPage').then((m) => ({ default: m.ScannerPage }))
);
const AssetAnalysisPage = lazy(() =>
  import('./components/pages/AssetAnalysisPage').then((m) => ({ default: m.AssetAnalysisPage }))
);
const StrategiesCatalogPage = lazy(() =>
  import('./components/pages/StrategiesCatalogPage').then((m) => ({
    default: m.StrategiesCatalogPage,
  }))
);
const RankingsPage = lazy(() =>
  import('./components/pages/RankingsPage').then((m) => ({ default: m.RankingsPage }))
);
const DividendsPage = lazy(() =>
  import('./components/pages/DividendsPage').then((m) => ({ default: m.DividendsPage }))
);
const CalculatorsPage = lazy(() =>
  import('./components/pages/CalculatorsPage').then((m) => ({ default: m.CalculatorsPage }))
);
const StrategyLabPage = lazy(() =>
  import('./components/pages/StrategyLabPage').then((m) => ({ default: m.StrategyLabPage }))
);
const PortfolioPage = lazy(() =>
  import('./components/pages/PortfolioPage').then((m) => ({ default: m.PortfolioPage }))
);
// Páginas dos 6 ambientes da Central de Comando
const CentralPage = lazy(() =>
  import('./components/pages/CentralPage').then((m) => ({ default: m.CentralPage }))
);
const MercadoPage = lazy(() =>
  import('./components/pages/MercadoPage').then((m) => ({ default: m.MercadoPage }))
);
const OportunidadesPage = lazy(() =>
  import('./components/pages/OportunidadesPage').then((m) => ({ default: m.OportunidadesPage }))
);
const AnalisePage = lazy(() =>
  import('./components/pages/AnalisePage').then((m) => ({ default: m.AnalisePage }))
);
const PatrimonioPage = lazy(() =>
  import('./components/pages/PatrimonioPage').then((m) => ({ default: m.PatrimonioPage }))
);
const FerramentasPage = lazy(() =>
  import('./components/pages/FerramentasPage').then((m) => ({ default: m.FerramentasPage }))
);
const RiskManagementPage = lazy(() =>
  import('./components/pages/RiskManagementPage').then((m) => ({
    default: m.RiskManagementPage,
  }))
);
const BacktestingPage = lazy(() =>
  import('./components/pages/BacktestingPage').then((m) => ({ default: m.BacktestingPage }))
);
const MonitoringPage = lazy(() =>
  import('./components/pages/MonitoringPage').then((m) => ({ default: m.MonitoringPage }))
);
const JarbasPage = lazy(() =>
  import('./components/pages/JarbasPage').then((m) => ({ default: m.JarbasPage }))
);
const AgentsPage = lazy(() =>
  import('./components/pages/AgentsPage').then((m) => ({ default: m.AgentsPage }))
);
const ReportsPage = lazy(() =>
  import('./components/pages/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);
const SettingsPage = lazy(() =>
  import('./components/pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

const RouteLoader = () => (
  <div className="flex items-center justify-center py-16 text-xs text-slate-400 gap-2">
    <Loader2 className="w-4 h-4 animate-spin text-blue-400" aria-hidden="true" />
    <span>Carregando módulo...</span>
  </div>
);

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          {/* Versão PWA Enxuta dedicada (carregamento mínimo e shell mobile próprio) */}
          <Route path="/lite" element={<PwaLitePage />} />

          {/* Plataforma Completa */}
          <Route
            path="*"
            element={
              <AppShell>
                <Suspense fallback={<RouteLoader />}>
                  <Routes>
                    <Route path="/" element={<DashboardPage />} />
                    <Route path="/rastreador" element={<AssetTrackerPage />} />
                    <Route path="/universo" element={<UniverseB3Page />} />
                    <Route path="/scanner" element={<ScannerPage />} />
                    <Route path="/ativos" element={<AssetAnalysisPage />} />
                    <Route path="/ativos/:ticker" element={<AssetAnalysisPage />} />
                    <Route path="/estrategias" element={<StrategiesCatalogPage />} />
                    <Route path="/rankings" element={<RankingsPage />} />
                    <Route path="/dividendos" element={<DividendsPage />} />
                    <Route path="/calculadoras" element={<CalculatorsPage />} />
                    <Route path="/laboratorio" element={<StrategyLabPage />} />
                    <Route path="/carteira" element={<PortfolioPage />} />
                    <Route path="/risco" element={<RiskManagementPage />} />
                    <Route path="/backtesting" element={<BacktestingPage />} />
                    <Route path="/monitoramento" element={<MonitoringPage />} />
                    <Route path="/jarbas" element={<JarbasPage />} />
                    <Route path="/agentes" element={<AgentsPage />} />
                    <Route path="/relatorios" element={<ReportsPage />} />
                    <Route path="/configuracoes" element={<SettingsPage />} />
                    {/* Os 6 ambientes da Central de Comando */}
                    <Route path="/central" element={<CentralPage />} />
                    <Route path="/mercado" element={<MercadoPage />} />
                    <Route path="/oportunidades" element={<OportunidadesPage />} />
                    <Route path="/analise" element={<AnalisePage />} />
                    <Route path="/patrimonio" element={<PatrimonioPage />} />
                    <Route path="/ferramentas" element={<FerramentasPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Suspense>
              </AppShell>
            }
          />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

