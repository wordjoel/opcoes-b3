import { OptionContract, UnderlyingAsset } from '../types/market';
import { ScannerOpportunity } from '../types/scanner';

/**
 * Adaptadores de contrato para normalização de payloads FastAPI/Turso (snake_case)
 * para modelos de domínio do frontend (camelCase).
 * O Kilo Code utilizará estes adaptadores ao conectar os endpoints reais do backend.
 */
export function adaptBackendOptionContract(dto: Record<string, unknown>): OptionContract {
  return {
    ticker: String(dto.ticker ?? ''),
    underlyingTicker: String(dto.underlying_ticker ?? dto.underlyingTicker ?? ''),
    type: (dto.type === 'PUT' ? 'PUT' : 'CALL'),
    style: (dto.style === 'Europeia' ? 'Europeia' : 'Americana'),
    strike: Number(dto.strike ?? 0),
    expirationDate: String(dto.expiration_date ?? dto.expirationDate ?? ''),
    daysToExpiration: Number(dto.days_to_expiration ?? dto.daysToExpiration ?? 0),
    premium: Number(dto.premium ?? 0),
    bid: Number(dto.bid ?? 0),
    ask: Number(dto.ask ?? 0),
    volumeFinancial: Number(dto.volume_financial ?? dto.volumeFinancial ?? 0),
    tradesCount: Number(dto.trades_count ?? dto.tradesCount ?? 0),
    openInterest: Number(dto.open_interest ?? dto.openInterest ?? 0),
    impliedVolatility: Number(dto.implied_volatility ?? dto.impliedVolatility ?? 0),
    delta: Number(dto.delta ?? 0),
    gamma: Number(dto.gamma ?? 0),
    theta: Number(dto.theta ?? 0),
    vega: Number(dto.vega ?? 0),
    rho: Number(dto.rho ?? 0),
    moneyness: (dto.moneyness === 'ITM' || dto.moneyness === 'ATM' ? dto.moneyness : 'OTM'),
    liquidityScore: Number(dto.liquidity_score ?? dto.liquidityScore ?? 0),
    isDemonstrative: Boolean(dto.is_demonstrative ?? false),
  };
}

export function adaptBackendOpportunity(dto: Record<string, unknown>): ScannerOpportunity {
  return {
    id: String(dto.id ?? dto.option_ticker ?? ''),
    optionTicker: String(dto.option_ticker ?? dto.optionTicker ?? ''),
    underlyingTicker: String(dto.underlying_ticker ?? dto.underlyingTicker ?? ''),
    underlyingSpot: Number(dto.underlying_spot ?? dto.underlyingSpot ?? 0),
    optionType: (dto.option_type === 'PUT' ? 'PUT' : 'CALL'),
    strategyHint: String(dto.strategy_hint ?? dto.strategyHint ?? ''),
    expirationDate: String(dto.expiration_date ?? dto.expirationDate ?? ''),
    daysToExpiration: Number(dto.days_to_expiration ?? dto.daysToExpiration ?? 0),
    strike: Number(dto.strike ?? 0),
    premium: Number(dto.premium ?? 0),
    volumeFinancial: Number(dto.volume_financial ?? dto.volumeFinancial ?? 0),
    openInterest: Number(dto.open_interest ?? dto.openInterest ?? 0),
    liquidityScore: Number(dto.liquidity_score ?? dto.liquidityScore ?? 0),
    impliedVolatility: Number(dto.implied_volatility ?? dto.impliedVolatility ?? 0),
    estimatedProbability: Number(dto.estimated_probability ?? dto.estimatedProbability ?? 0),
    potentialRoi: Number(dto.potential_roi ?? dto.potentialRoi ?? 0),
    riskRewardRatio: Number(dto.risk_reward_ratio ?? dto.riskRewardRatio ?? 0),
    maxRiskPerContract: Number(dto.max_risk_per_contract ?? dto.maxRiskPerContract ?? 0),
    riskLevel: (dto.risk_level === 'Baixo' || dto.risk_level === 'Elevado' ? dto.risk_level : 'Moderado'),
    riskScore: Number(dto.risk_score ?? dto.riskScore ?? 50),
    moneyness: (dto.moneyness === 'ITM' || dto.moneyness === 'ATM' ? dto.moneyness : 'OTM'),
    delta: Number(dto.delta ?? 0),
    theta: Number(dto.theta ?? 0),
    rankPosition: Number(dto.rank_position ?? dto.rankPosition ?? 0),
    classificationTier: (dto.classification_tier === 'Alta Seletividade' || dto.classification_tier === 'Especulativa'
      ? dto.classification_tier
      : 'Equilibrada'),
    isDemonstrative: Boolean(dto.is_demonstrative ?? false),
  };
}

export function adaptBackendAsset(dto: Record<string, unknown>): UnderlyingAsset {
  const tech = (dto.technical as Record<string, unknown>) ?? {};
  return {
    ticker: String(dto.ticker ?? ''),
    companyName: String(dto.company_name ?? dto.companyName ?? ''),
    sector: String(dto.sector ?? ''),
    spotPrice: Number(dto.spot_price ?? dto.spotPrice ?? 0),
    changePercent: Number(dto.change_percent ?? dto.changePercent ?? 0),
    changeAbsolute: Number(dto.change_absolute ?? dto.changeAbsolute ?? 0),
    dayHigh: Number(dto.day_high ?? dto.dayHigh ?? 0),
    dayLow: Number(dto.day_low ?? dto.dayLow ?? 0),
    volumeFinancial: Number(dto.volume_financial ?? dto.volumeFinancial ?? 0),
    ivCurrent: Number(dto.iv_current ?? dto.ivCurrent ?? 0),
    ivRank: Number(dto.iv_rank ?? dto.ivRank ?? 0),
    hv20: Number(dto.hv20 ?? 0),
    optionsCount: Number(dto.options_count ?? dto.optionsCount ?? 0),
    technical: {
      rsi14: Number(tech.rsi14 ?? 50),
      sma20: Number(tech.sma20 ?? 0),
      sma50: Number(tech.sma50 ?? 0),
      ema9: Number(tech.ema9 ?? 0),
      atr14: Number(tech.atr14 ?? 0),
      ivRank: Number(tech.iv_rank ?? tech.ivRank ?? 0),
      ivPercentile: Number(tech.iv_percentile ?? tech.ivPercentile ?? 0),
      hv20: Number(tech.hv20 ?? 0),
      trendBias: (tech.trend_bias === 'Alta' || tech.trend_bias === 'Baixa' ? tech.trend_bias : 'Neutro'),
    },
    candles: Array.isArray(dto.candles) ? (dto.candles as UnderlyingAsset['candles']) : [],
    isDemonstrative: Boolean(dto.is_demonstrative ?? false),
  };
}
