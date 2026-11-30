import {
  DEMO_ALERT_RULES,
  DEMO_MONITORED_OPTIONS,
  DEMO_NOTIFICATIONS,
  DEMO_WATCHLIST,
} from '../data/demoMarketData';
import { ApiResponse } from '../types/api';
import {
  AlertRule,
  MonitoredOptionItem,
  NotificationLogEntry,
  WatchlistAssetItem,
} from '../types/monitoring';

export interface MonitoringSnapshot {
  watchlist: WatchlistAssetItem[];
  monitoredOptions: MonitoredOptionItem[];
  alertRules: AlertRule[];
  notifications: NotificationLogEntry[];
}

export async function fetchMonitoringSnapshot(): Promise<ApiResponse<MonitoringSnapshot>> {
  return {
    data: {
      watchlist: DEMO_WATCHLIST,
      monitoredOptions: DEMO_MONITORED_OPTIONS,
      alertRules: DEMO_ALERT_RULES,
      notifications: DEMO_NOTIFICATIONS,
    },
    error: null,
    isDemonstrative: true,
    sourceLabel: 'Monitoramento Demonstrativo Local',
    fetchedAt: new Date().toISOString(),
  };
}
