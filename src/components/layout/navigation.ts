import {
  Activity,
  Award,
  Bell,
  BookOpen,
  Bot,
  Briefcase,
  Calculator,
  Coins,
  Cpu,
  FileSpreadsheet,
  FlaskConical,
  Globe2,
  History,
  LayoutDashboard,
  Radar,
  ScanSearch,
  Settings,
  ShieldAlert,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavModuleItem {
  id: string;
  path: string;
  label: string;
  shortLabel: string;
  description: string;
  icon: LucideIcon;
  group: 'primary' | 'secondary';
}

export const NAV_MODULES: NavModuleItem[] = [
  {
    id: 'dashboard',
    path: '/',
    label: 'Dashboard',
    shortLabel: 'Início',
    description: 'Painel executivo do mercado e riscos',
    icon: LayoutDashboard,
    group: 'primary',
  },
  {
    id: 'rastreador',
    path: '/rastreador',
    label: 'Rastreador de Ativos',
    shortLabel: 'Rastreador',
    description: 'Triagem setorial, liquidez, IV e seleção',
    icon: ScanSearch,
    group: 'primary',
  },
  {
    id: 'universo',
    path: '/universo',
    label: 'Universo B3',
    shortLabel: 'Universo',
    description: 'Cobertura de ações, ETFs e fundamentos',
    icon: Globe2,
    group: 'primary',
  },
  {
    id: 'scanner',
    path: '/scanner',
    label: 'Scanner',
    shortLabel: 'Scanner',
    description: 'Triagem e ranking de séries B3',
    icon: Radar,
    group: 'primary',
  },
  {
    id: 'estrategias',
    path: '/estrategias',
    label: 'Estratégias',
    shortLabel: 'Estratégias',
    description: 'Estruturas com opções e comparação',
    icon: BookOpen,
    group: 'primary',
  },
  {
    id: 'rankings',
    path: '/rankings',
    label: 'Rankings',
    shortLabel: 'Rankings',
    description: 'ROI, probabilidade, DY e fundamentalistas',
    icon: Award,
    group: 'primary',
  },
  {
    id: 'dividendos',
    path: '/dividendos',
    label: 'Dividendos',
    shortLabel: 'Dividendos',
    description: 'Agenda, JCP, Data-Com e impacto em opções',
    icon: Coins,
    group: 'primary',
  },
  {
    id: 'calculadoras',
    path: '/calculadoras',
    label: 'Calculadoras',
    shortLabel: 'Cálculos',
    description: 'Black-Scholes, gregas, ROI e patrimônio',
    icon: Calculator,
    group: 'primary',
  },
  {
    id: 'laboratorio',
    path: '/laboratorio',
    label: 'Laboratório',
    shortLabel: 'Lab',
    description: 'Montagem multi-pernas e comparação',
    icon: FlaskConical,
    group: 'primary',
  },
  {
    id: 'carteira',
    path: '/carteira',
    label: 'Carteira',
    shortLabel: 'Carteira',
    description: 'Posições, exposição, risco e alertas',
    icon: Briefcase,
    group: 'primary',
  },
  {
    id: 'backtesting',
    path: '/backtesting',
    label: 'Backtesting',
    shortLabel: 'Backtest',
    description: 'Validação histórica (Backend B3)',
    icon: History,
    group: 'primary',
  },
  {
    id: 'jarbas',
    path: '/jarbas',
    label: 'Jarbas IA',
    shortLabel: 'Jarbas',
    description: 'Central de inteligência e análises',
    icon: Bot,
    group: 'primary',
  },
  {
    id: 'agentes',
    path: '/agentes',
    label: 'Agentes',
    shortLabel: 'Agentes',
    description: 'Estado real e tarefas dos agentes Jarbas',
    icon: Cpu,
    group: 'primary',
  },
  {
    id: 'configuracoes',
    path: '/configuracoes',
    label: 'Configurações',
    shortLabel: 'Ajustes',
    description: 'Backend FastAPI, contratos, tema e PWA',
    icon: Settings,
    group: 'primary',
  },
  // Secondary preserved tools
  {
    id: 'ativos',
    path: '/ativos',
    label: 'Ficha do Ativo',
    shortLabel: 'Ativo',
    description: 'Candles, técnicos e cadeia de opções',
    icon: Activity,
    group: 'secondary',
  },
  {
    id: 'risco',
    path: '/risco',
    label: 'Gestão de Risco',
    shortLabel: 'Risco',
    description: 'Gregas, exposição e estresse',
    icon: ShieldAlert,
    group: 'secondary',
  },
  {
    id: 'monitoramento',
    path: '/monitoramento',
    label: 'Monitoramento',
    shortLabel: 'Alertas',
    description: 'Favoritos, regras e notificações',
    icon: Bell,
    group: 'secondary',
  },
  {
    id: 'relatorios',
    path: '/relatorios',
    label: 'Relatórios',
    shortLabel: 'Relatórios',
    description: 'Exportação CSV e impressão PDF',
    icon: FileSpreadsheet,
    group: 'secondary',
  },
];

export const PRIMARY_NAV_MODULES = NAV_MODULES.filter((m) => m.group === 'primary');
export const SECONDARY_NAV_MODULES = NAV_MODULES.filter((m) => m.group === 'secondary');

export const PRIMARY_MOBILE_PATHS = ['/', '/rastreador', '/scanner', '/carteira'];
