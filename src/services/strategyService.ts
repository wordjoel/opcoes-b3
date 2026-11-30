import { DEMO_ASSETS, DEMO_STRATEGIES_CATALOG } from '../data/demoMarketData';
import { ApiResponse } from '../types/api';
import { OptionStrategyCatalogItem, StrategyLeg } from '../types/strategy';
import { calculateBlackScholes } from '../utils/blackScholes';

export async function fetchStrategiesCatalog(): Promise<ApiResponse<OptionStrategyCatalogItem[]>> {
  return {
    data: DEMO_STRATEGIES_CATALOG,
    error: null,
    isDemonstrative: false,
    sourceLabel: 'Catálogo Analítico Estrutural',
    fetchedAt: new Date().toISOString(),
  };
}

export function instantiateStrategyLegs(
  strategy: OptionStrategyCatalogItem,
  ticker = 'PETR4',
  riskFreeRatePercent = 11.75,
  override?: { spot: number; iv: number }
): { spot: number; legs: StrategyLeg[] } {
  const asset = DEMO_ASSETS.find((a) => a.ticker === ticker) ?? DEMO_ASSETS[0];
  const spot = override?.spot ?? asset.spotPrice;
  const iv = override?.iv ?? asset.ivCurrent;

  const legs: StrategyLeg[] = strategy.legsTemplate.map((tpl, index) => {
    const rawStrike = spot * (1 + tpl.strikeOffsetPercent);
    const strike = Number((Math.round(rawStrike * 2) / 2).toFixed(2));
    const days = tpl.expirationOffsetDays ?? 18;

    if (tpl.type === 'ATIVO') {
      return {
        id: `leg-${strategy.id}-${index}`,
        optionTicker: asset.ticker,
        side: tpl.side,
        type: 'ATIVO',
        strike: spot,
        premium: spot,
        quantity: tpl.quantityRatio,
        daysToExpiration: days,
        impliedVolatility: iv,
      };
    }

    const bsm = calculateBlackScholes(spot, strike, days, iv, riskFreeRatePercent, tpl.type);
    const seriesLetter = tpl.type === 'CALL' ? (days > 30 ? 'A' : 'L') : (days > 30 ? 'M' : 'X');
    const codeStrike = Math.round(strike * 10);

    return {
      id: `leg-${strategy.id}-${index}`,
      optionTicker: `${asset.ticker.slice(0, 4)}${seriesLetter}${codeStrike}`,
      side: tpl.side,
      type: tpl.type,
      strike,
      premium: Number(Math.max(0.05, bsm.price).toFixed(2)),
      quantity: tpl.quantityRatio,
      daysToExpiration: days,
      impliedVolatility: iv,
    };
  });

  return { spot, legs };
}
