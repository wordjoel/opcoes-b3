export type ConnectionMode = 'demonstrative' | 'backend_connected' | 'backend_unreachable';

export type AuthStatus = 'unauthenticated' | 'authenticated' | 'token_expired';

export interface AuthSession {
  status: AuthStatus;
  userEmail?: string;
  userName?: string;
  accessToken?: string;
  expiresAt?: string;
}

export interface ApiError {
  code: string;
  message: string;
  statusCode?: number;
  details?: string;
  retryable: boolean;
}

export interface ApiResponse<T> {
  data: T | null;
  error: ApiError | null;
  isDemonstrative: boolean;
  sourceLabel: string;
  fetchedAt: string;
}

export interface BackendConfig {
  baseUrl: string;
  timeoutMs: number;
  mode: 'demonstrative' | 'api';
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface SyncStatusMetadata {
  lastSyncedAt: string;
  sourceLabel: string;
  isDemonstrative: boolean;
  isOnline: boolean;
}

export type DashboardWidgetId =
  | 'market_summary'
  | 'followed_assets'
  | 'top_opportunities'
  | 'strategy_ranking'
  | 'risk_indicators'
  | 'upcoming_dividends'
  | 'alerts'
  | 'jarbas_activity';

export interface LocalUIPreferences {
  sidebarCollapsed: boolean;
  defaultRiskFreeRate: number;
  defaultContractMultiplier: number;
  backendBaseUrl: string;
  preferredTimeframe: '1D' | '1W' | '1M' | '3M';
  compactTables: boolean;
  visibleDashboardWidgets: DashboardWidgetId[];
}
