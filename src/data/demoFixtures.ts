import {
  AgentCriteriaVersion,
  AgentProfile,
  AgentProposal,
  CandleBar,
  CompanyFundamental,
  GlobalMarketAsset,
  HermesAnalysisRecord,
  HermesMessage,
  MarketAlert,
  MarketMover,
  MarketQuote,
  MultimediaReport,
  RecommendationTracking,
  ScannerOpportunity,
  StrategyTemplate,
  Timeframe,
} from '../types/domain';
import { calculateStrategyPayoff } from '../utils/optionsMath';

/**
 * CONJUNTO ISOLADO DE DEMONSTRAÇÃO VISUAL
 * Este arquivo existe exclusivamente para demonstração dos componentes gráficos,
 * fluxos de opções (lote padrão 100 un./perna) e orquestração Hermes antes da
 * conexão com o backend de produção do B3 Opções Pro.
 * Nunca misturar com respostas reais de APIs.
 */

export const DEMO_BANNER_LABEL = 'DEMONSTRAÇÃO · Dados ilustrativos isolados para validação visual';

export const HERMES_EMBLEM_SRC = '/src/assets/images/hermes_ai_emblem_1795560411960.jpg';
export const MACRO_COVER_SRC = '/src/assets/images/report_macro_cover_1795560414873.jpg';
export const OPTIONS_COVER_SRC = '/src/assets/images/report_options_cover_1795560414087.jpg';

export function buildDemoCandles(symbol: string, timeframe: Timeframe = '1D'): CandleBar[] {
  const baseMap: Record<string, number> = {
    IBOV: 128450,
    PETR4: 37.85,
    VALE3: 61.4,
    ITUB4: 35.2,
    BOVA11: 125.1,
    BBAS3: 27.6,
    WEGE3: 53.9,
    WDO: 5790,
  };
  const startPrice = baseMap[symbol] ?? 40.0;
  const volScale = symbol === 'IBOV' || symbol === 'WDO' ? 0.008 : 0.015;
  const count = 90;
  const bars: CandleBar[] = [];

  // Deterministic pseudo-random wave per symbol so chart looks organic & consistent
  let seed = symbol.split('').reduce((a, c) => a + c.charCodeAt(0), 0) + timeframe.length * 17;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  let prevClose = startPrice * 0.94;
  const cursor = new Date('2026-07-01T13:00:00Z');
  const isIntraday = timeframe === '5m' || timeframe === '15m' || timeframe === '1h';
  const intradayStepMs =
    timeframe === '5m' ? 5 * 60 * 1000 : timeframe === '15m' ? 15 * 60 * 1000 : 60 * 60 * 1000;

  for (let i = 0; i < count; i++) {
    if (i > 0) {
      if (isIntraday) {
        cursor.setTime(cursor.getTime() + intradayStepMs);
      } else if (timeframe === '1S') {
        cursor.setUTCDate(cursor.getUTCDate() + 7);
      } else {
        cursor.setUTCDate(cursor.getUTCDate() + 1);
        while (cursor.getUTCDay() === 0 || cursor.getUTCDay() === 6) {
          cursor.setUTCDate(cursor.getUTCDate() + 1);
        }
      }
    } else if (!isIntraday) {
      while (cursor.getUTCDay() === 0 || cursor.getUTCDay() === 6) {
        cursor.setUTCDate(cursor.getUTCDate() + 1);
      }
    }

    const drift = Math.sin(i / 9) * 0.004 + 0.0008;
    const shock = (rand() - 0.48) * volScale * 1.9;
    const open = Number(prevClose.toFixed(2));
    const close = Number(Math.max(1, open * (1 + drift + shock)).toFixed(2));
    const wickHigh = Math.abs(rand() * volScale * 0.85 * open);
    const wickLow = Math.abs(rand() * volScale * 0.85 * open);
    const high = Number((Math.max(open, close) + wickHigh).toFixed(2));
    const low = Number(Math.max(0.5, Math.min(open, close) - wickLow).toFixed(2));
    const baseVol = symbol === 'IBOV' ? 18500000 : 12400000;
    const volume = Math.round(baseVol * (0.65 + rand() * 0.95));

    const timeValue: string | number = isIntraday
      ? Math.floor(cursor.getTime() / 1000)
      : `${cursor.getUTCFullYear()}-${String(cursor.getUTCMonth() + 1).padStart(2, '0')}-${String(
          cursor.getUTCDate()
        ).padStart(2, '0')}`;

    bars.push({
      time: timeValue,
      open,
      high,
      low,
      close,
      volume,
    });
    prevClose = close;
  }

  return bars;
}

export const DEMO_DASHBOARD_QUOTES: MarketQuote[] = [
  {
    symbol: 'IBOV',
    name: 'Ibovespa B3',
    category: 'indice',
    price: 129840,
    changePercent: 1.18,
    changeAbs: 1514,
    volumeLabel: 'R$ 22,4B',
    unit: 'pts',
    source: 'DEMONSTRAÇÃO · B3',
    updatedAt: '14:42 BRT',
    status: 'disponivel',
    sparkline: [127900, 128150, 128420, 128110, 128890, 129340, 129840],
  },
  {
    symbol: 'USD/BRL',
    name: 'Dólar Comercial',
    category: 'moeda',
    price: 5.742,
    changePercent: -0.64,
    changeAbs: -0.037,
    volumeLabel: 'Spot Interbancário',
    unit: 'R$',
    source: 'DEMONSTRAÇÃO · PTAX/B3',
    updatedAt: '14:44 BRT',
    status: 'disponivel',
    sparkline: [5.79, 5.78, 5.775, 5.768, 5.755, 5.749, 5.742],
  },
  {
    symbol: 'S&P 500',
    name: 'S&P 500 Index',
    category: 'internacional',
    price: 6012.4,
    changePercent: 0.46,
    changeAbs: 27.5,
    volumeLabel: 'NYSE / CME',
    unit: 'pts',
    source: 'DEMONSTRAÇÃO · Global Feed',
    updatedAt: '14:40 BRT',
    status: 'disponivel',
    sparkline: [5978, 5985, 5990, 5982, 5996, 6004, 6012],
  },
  {
    symbol: 'PETR4',
    name: 'Petrobras PN',
    category: 'acao_br',
    price: 38.42,
    changePercent: 2.15,
    changeAbs: 0.81,
    volumeLabel: 'R$ 1,84B',
    unit: 'R$',
    source: 'DEMONSTRAÇÃO · B3',
    updatedAt: '14:45 BRT',
    status: 'disponivel',
    sparkline: [37.4, 37.65, 37.8, 37.72, 38.05, 38.28, 38.42],
  },
  {
    symbol: 'VALE3',
    name: 'Vale ON',
    category: 'acao_br',
    price: 60.85,
    changePercent: -0.92,
    changeAbs: -0.56,
    volumeLabel: 'R$ 1,42B',
    unit: 'R$',
    source: 'DEMONSTRAÇÃO · B3',
    updatedAt: '14:45 BRT',
    status: 'disponivel',
    sparkline: [61.6, 61.45, 61.3, 61.15, 61.02, 60.94, 60.85],
  },
  {
    symbol: 'ITUB4',
    name: 'Itaú Unibanco PN',
    category: 'acao_br',
    price: 35.74,
    changePercent: 1.42,
    changeAbs: 0.5,
    volumeLabel: 'R$ 980M',
    unit: 'R$',
    source: 'DEMONSTRAÇÃO · B3',
    updatedAt: '14:45 BRT',
    status: 'disponivel',
    sparkline: [35.1, 35.22, 35.3, 35.41, 35.58, 35.66, 35.74],
  },
  {
    symbol: 'BOVA11',
    name: 'iShares Ibovespa ETF',
    category: 'etf',
    price: 126.3,
    changePercent: 1.14,
    changeAbs: 1.42,
    volumeLabel: 'R$ 745M',
    unit: 'R$',
    source: 'DEMONSTRAÇÃO · B3',
    updatedAt: '14:45 BRT',
    status: 'disponivel',
    sparkline: [124.7, 125.0, 125.25, 125.4, 125.75, 126.05, 126.3],
  },
  {
    symbol: 'IV-B3',
    name: 'Volatilidade Implícita Média',
    category: 'volatilidade',
    price: 27.4,
    changePercent: -3.18,
    changeAbs: -0.9,
    volumeLabel: 'Rank IV 42%',
    unit: '% a.a.',
    source: 'DEMONSTRAÇÃO · Motor Opções',
    updatedAt: '14:42 BRT',
    status: 'disponivel',
    sparkline: [28.9, 28.6, 28.4, 28.1, 27.9, 27.6, 27.4],
  },
];

export const DEMO_MOVERS: MarketMover[] = [
  { symbol: 'PETR4', name: 'Petrobras PN', price: 38.42, changePercent: 2.15, volume: 'R$ 1,84B', direction: 'alta' },
  { symbol: 'WEGE3', name: 'WEG ON', price: 54.7, changePercent: 1.88, volume: 'R$ 612M', direction: 'alta' },
  { symbol: 'ITUB4', name: 'Itaú Unibanco PN', price: 35.74, changePercent: 1.42, volume: 'R$ 980M', direction: 'alta' },
  { symbol: 'BBAS3', name: 'Banco do Brasil ON', price: 27.92, changePercent: 1.05, volume: 'R$ 710M', direction: 'alta' },
  { symbol: 'VALE3', name: 'Vale ON', price: 60.85, changePercent: -0.92, volume: 'R$ 1,42B', direction: 'baixa' },
  { symbol: 'SUZB3', name: 'Suzano ON', price: 58.14, changePercent: -1.46, volume: 'R$ 390M', direction: 'baixa' },
  { symbol: 'MGLU3', name: 'Magazine Luiza ON', price: 9.42, changePercent: -2.38, volume: 'R$ 265M', direction: 'baixa' },
  { symbol: 'CSNA3', name: 'CSN ON', price: 11.18, changePercent: -1.94, volume: 'R$ 180M', direction: 'baixa' },
];

export const DEMO_ALERTS: MarketAlert[] = [
  {
    id: 'al-1',
    title: 'Compressão de IV em PETR4 favorece travas de alta de débito na série L',
    asset: 'PETR4',
    severity: 'alta',
    timestamp: '14:38 BRT',
    source: 'Agente Especialista em Opções',
  },
  {
    id: 'al-2',
    title: 'ITUB4 rompeu média móvel de 21 períodos com volume 1,4x acima da média',
    asset: 'ITUB4',
    severity: 'info',
    timestamp: '14:21 BRT',
    source: 'Agente Quantitativo',
  },
  {
    id: 'al-3',
    title: 'Skew de Puts em VALE3 em percentil 78% — atenção a suportes em R$ 59,80',
    asset: 'VALE3',
    severity: 'atencao',
    timestamp: '13:55 BRT',
    source: 'Agente Gestão de Risco',
  },
];

function buildScannerItem(
  id: string,
  asset: string,
  spotPrice: number,
  direction: ScannerOpportunity['direction'],
  strategyType: ScannerOpportunity['strategyType'],
  strategyLabel: string,
  expiration: string,
  legs: ScannerOpportunity['legs'],
  liquidityLabel: string,
  liquidityScore: ScannerOpportunity['liquidityScore'],
  validationStatus: ScannerOpportunity['validationStatus']
): ScannerOpportunity {
  const calc = calculateStrategyPayoff(legs, spotPrice, 1); // Sempre lote padrão 100 un. por perna!
  const buyLegs = legs.filter((l) => l.side === 'COMPRA').map((l) => `${l.optionCode} (${l.strike.toFixed(2)})`);
  const sellLegs = legs.filter((l) => l.side === 'VENDA').map((l) => `${l.optionCode} (${l.strike.toFixed(2)})`);
  const netPerUnit = Number((calc.netPremiumTotal / 100).toFixed(2));

  return {
    id,
    asset,
    spotPrice,
    direction,
    strategyType,
    strategyLabel,
    legs,
    buyStrikeSummary: buyLegs.join(' + ') || '—',
    sellStrikeSummary: sellLegs.join(' + ') || '—',
    expiration,
    netPremiumPerUnit: netPerUnit,
    maxGainLot100: calc.maxGain,
    maxLossLot100: calc.maxLoss,
    breakEven: calc.breakEvens.length ? calc.breakEvens.map((b) => `R$ ${b.toFixed(2)}`).join(' / ') : 'Não definido',
    riskRewardRatio: calc.riskRewardLabel,
    liquidityLabel,
    liquidityScore,
    validationStatus,
    updatedAt: '14:44 BRT',
    source: 'DEMONSTRAÇÃO · Scanner B3',
  };
}

export const DEMO_SCANNER_OPPORTUNITIES: ScannerOpportunity[] = [
  buildScannerItem(
    'sc-1',
    'PETR4',
    38.42,
    'ALTA',
    'trava_alta',
    'Trava de Alta (Call Spread)',
    '18/12/2026 (17d)',
    [
      { id: 'l1', optionCode: 'PETRL380', type: 'CALL', side: 'COMPRA', strike: 38.0, premium: 1.48, expiration: '18/12/2026', contractUnit: 100, delta: 0.58, impliedVol: 29.4 },
      { id: 'l2', optionCode: 'PETRL400', type: 'CALL', side: 'VENDA', strike: 40.0, premium: 0.62, expiration: '18/12/2026', contractUnit: 100, delta: 0.31, impliedVol: 28.1 },
    ],
    'Spread R$ 0,02 · 14,2k neg.',
    'Alta',
    'validada'
  ),
  buildScannerItem(
    'sc-2',
    'ITUB4',
    35.74,
    'ALTA',
    'trava_alta',
    'Trava de Alta c/ Put (Crédito)',
    '18/12/2026 (17d)',
    [
      { id: 'l3', optionCode: 'ITUBX355', type: 'PUT', side: 'VENDA', strike: 35.5, premium: 0.94, expiration: '18/12/2026', contractUnit: 100, delta: -0.41, impliedVol: 25.0 },
      { id: 'l4', optionCode: 'ITUBX335', type: 'PUT', side: 'COMPRA', strike: 33.5, premium: 0.28, expiration: '18/12/2026', contractUnit: 100, delta: -0.17, impliedVol: 26.2 },
    ],
    'Spread R$ 0,03 · 6,8k neg.',
    'Alta',
    'validada'
  ),
  buildScannerItem(
    'sc-3',
    'VALE3',
    60.85,
    'BAIXA',
    'trava_baixa',
    'Trava de Baixa (Put Spread)',
    '18/12/2026 (17d)',
    [
      { id: 'l5', optionCode: 'VALEX610', type: 'PUT', side: 'COMPRA', strike: 61.0, premium: 1.85, expiration: '18/12/2026', contractUnit: 100, delta: -0.49, impliedVol: 31.2 },
      { id: 'l6', optionCode: 'VALEX580', type: 'PUT', side: 'VENDA', strike: 58.0, premium: 0.72, expiration: '18/12/2026', contractUnit: 100, delta: -0.24, impliedVol: 32.8 },
    ],
    'Spread R$ 0,04 · 9,1k neg.',
    'Alta',
    'validada'
  ),
  buildScannerItem(
    'sc-4',
    'BOVA11',
    126.3,
    'NEUTRA',
    'condor',
    'Iron Condor',
    '15/01/2027 (36d)',
    [
      { id: 'l7', optionCode: 'BOVAM118', type: 'PUT', side: 'COMPRA', strike: 118.0, premium: 0.85, expiration: '15/01/2027', contractUnit: 100 },
      { id: 'l8', optionCode: 'BOVAM122', type: 'PUT', side: 'VENDA', strike: 122.0, premium: 1.75, expiration: '15/01/2027', contractUnit: 100 },
      { id: 'l9', optionCode: 'BOVAA130', type: 'CALL', side: 'VENDA', strike: 130.0, premium: 1.82, expiration: '15/01/2027', contractUnit: 100 },
      { id: 'l10', optionCode: 'BOVAA134', type: 'CALL', side: 'COMPRA', strike: 134.0, premium: 0.78, expiration: '15/01/2027', contractUnit: 100 },
    ],
    'Spread R$ 0,05 · 11,4k neg.',
    'Alta',
    'validada'
  ),
  buildScannerItem(
    'sc-5',
    'BBAS3',
    27.92,
    'VOLATILIDADE',
    'strangle',
    'Long Strangle (Pré-Dividendo)',
    '15/01/2027 (36d)',
    [
      { id: 'l11', optionCode: 'BBASM265', type: 'PUT', side: 'COMPRA', strike: 26.5, premium: 0.44, expiration: '15/01/2027', contractUnit: 100 },
      { id: 'l12', optionCode: 'BBASA295', type: 'CALL', side: 'COMPRA', strike: 29.5, premium: 0.48, expiration: '15/01/2027', contractUnit: 100 },
    ],
    'Spread R$ 0,04 · 3,2k neg.',
    'Moderada',
    'em_analise'
  ),
  {
    id: 'sc-6',
    asset: 'WEGE3',
    spotPrice: 54.7,
    direction: 'NEUTRA',
    strategyType: 'borboleta',
    strategyLabel: 'Borboleta Simétrica',
    legs: [],
    buyStrikeSummary: 'Indisponível (miolo sem book)',
    sellStrikeSummary: 'Indisponível',
    expiration: '18/12/2026',
    netPremiumPerUnit: null,
    maxGainLot100: null,
    maxLossLot100: null,
    breakEven: 'Indisponível',
    riskRewardRatio: 'Indisponível',
    liquidityLabel: 'Book insuficiente no strike R$ 55,00',
    liquidityScore: 'Indisponível',
    validationStatus: 'dados_incompletos',
    unavailableReason: 'Strikes ou cotações de prêmio indisponíveis no book atual. Estratégia bloqueada até preenchimento completo.',
    updatedAt: '14:41 BRT',
    source: 'DEMONSTRAÇÃO · Scanner B3',
  },
];

export const DEMO_STRATEGY_TEMPLATES: StrategyTemplate[] = [
  {
    id: 'tpl-trava-alta',
    type: 'trava_alta',
    name: 'Trava de Alta',
    bias: 'Alta',
    asset: 'PETR4',
    spotPrice: 38.42,
    expiration: '18/12/2026',
    thesis: 'Direcional de alta com risco máximo limitado ao prêmio líquido pago.',
    legs: [
      { id: 'ta1', optionCode: 'PETRL380', type: 'CALL', side: 'COMPRA', strike: 38.0, premium: 1.48, expiration: '18/12/2026', contractUnit: 100 },
      { id: 'ta2', optionCode: 'PETRL400', type: 'CALL', side: 'VENDA', strike: 40.0, premium: 0.62, expiration: '18/12/2026', contractUnit: 100 },
    ],
  },
  {
    id: 'tpl-trava-baixa',
    type: 'trava_baixa',
    name: 'Trava de Baixa',
    bias: 'Baixa',
    asset: 'VALE3',
    spotPrice: 60.85,
    expiration: '18/12/2026',
    thesis: 'Proteção ou direcional de queda com custo financiado pela venda de strike inferior.',
    legs: [
      { id: 'tb1', optionCode: 'VALEX610', type: 'PUT', side: 'COMPRA', strike: 61.0, premium: 1.85, expiration: '18/12/2026', contractUnit: 100 },
      { id: 'tb2', optionCode: 'VALEX580', type: 'PUT', side: 'VENDA', strike: 58.0, premium: 0.72, expiration: '18/12/2026', contractUnit: 100 },
    ],
  },
  {
    id: 'tpl-borboleta',
    type: 'borboleta',
    name: 'Borboleta',
    bias: 'Neutra',
    asset: 'PETR4',
    spotPrice: 38.42,
    expiration: '18/12/2026',
    thesis: 'Captura de decaimento temporal (Theta) com alvo concentrado no miolo em R$ 39,00.',
    legs: [
      { id: 'b1', optionCode: 'PETRL370', type: 'CALL', side: 'COMPRA', strike: 37.0, premium: 2.15, expiration: '18/12/2026', contractUnit: 100 },
      { id: 'b2', optionCode: 'PETRL390', type: 'CALL', side: 'VENDA', strike: 39.0, premium: 0.98, expiration: '18/12/2026', contractUnit: 100 },
      { id: 'b3', optionCode: 'PETRL390', type: 'CALL', side: 'VENDA', strike: 39.0, premium: 0.98, expiration: '18/12/2026', contractUnit: 100 },
      { id: 'b4', optionCode: 'PETRL410', type: 'CALL', side: 'COMPRA', strike: 41.0, premium: 0.34, expiration: '18/12/2026', contractUnit: 100 },
    ],
  },
  {
    id: 'tpl-condor',
    type: 'condor',
    name: 'Iron Condor',
    bias: 'Neutra',
    asset: 'BOVA11',
    spotPrice: 126.3,
    expiration: '15/01/2027',
    thesis: 'Recebimento de prêmio líquido em faixa lateral ampla entre R$ 122 e R$ 130.',
    legs: [
      { id: 'c1', optionCode: 'BOVAM118', type: 'PUT', side: 'COMPRA', strike: 118.0, premium: 0.85, expiration: '15/01/2027', contractUnit: 100 },
      { id: 'c2', optionCode: 'BOVAM122', type: 'PUT', side: 'VENDA', strike: 122.0, premium: 1.75, expiration: '15/01/2027', contractUnit: 100 },
      { id: 'c3', optionCode: 'BOVAA130', type: 'CALL', side: 'VENDA', strike: 130.0, premium: 1.82, expiration: '15/01/2027', contractUnit: 100 },
      { id: 'c4', optionCode: 'BOVAA134', type: 'CALL', side: 'COMPRA', strike: 134.0, premium: 0.78, expiration: '15/01/2027', contractUnit: 100 },
    ],
  },
  {
    id: 'tpl-fence',
    type: 'fence',
    name: 'Fence',
    bias: 'Alta',
    asset: 'ITUB4',
    spotPrice: 35.74,
    expiration: '15/01/2027',
    thesis: 'Financia trava de alta com venda de Put OTM, reduzindo desembolso inicial.',
    legs: [
      { id: 'f1', optionCode: 'ITUBM335', type: 'PUT', side: 'VENDA', strike: 33.5, premium: 0.45, expiration: '15/01/2027', contractUnit: 100 },
      { id: 'f2', optionCode: 'ITUBA355', type: 'CALL', side: 'COMPRA', strike: 35.5, premium: 1.32, expiration: '15/01/2027', contractUnit: 100 },
      { id: 'f3', optionCode: 'ITUBA380', type: 'CALL', side: 'VENDA', strike: 38.0, premium: 0.42, expiration: '15/01/2027', contractUnit: 100 },
    ],
  },
  {
    id: 'tpl-straddle',
    type: 'straddle',
    name: 'Straddle',
    bias: 'Volatilidade',
    asset: 'VALE3',
    spotPrice: 60.85,
    expiration: '15/01/2027',
    thesis: 'Compra de volatilidade ATM esperando rompimento forte em qualquer direção.',
    legs: [
      { id: 'sd1', optionCode: 'VALEA610', type: 'CALL', side: 'COMPRA', strike: 61.0, premium: 2.1, expiration: '15/01/2027', contractUnit: 100 },
      { id: 'sd2', optionCode: 'VALEM610', type: 'PUT', side: 'COMPRA', strike: 61.0, premium: 2.05, expiration: '15/01/2027', contractUnit: 100 },
    ],
  },
  {
    id: 'tpl-strangle',
    type: 'strangle',
    name: 'Strangle',
    bias: 'Volatilidade',
    asset: 'BBAS3',
    spotPrice: 27.92,
    expiration: '15/01/2027',
    thesis: 'Compra de Call e Put OTM com custo menor que Straddle para eventos binários.',
    legs: [
      { id: 'sg1', optionCode: 'BBASM265', type: 'PUT', side: 'COMPRA', strike: 26.5, premium: 0.44, expiration: '15/01/2027', contractUnit: 100 },
      { id: 'sg2', optionCode: 'BBASA295', type: 'CALL', side: 'COMPRA', strike: 29.5, premium: 0.48, expiration: '15/01/2027', contractUnit: 100 },
    ],
  },
  {
    id: 'tpl-collar',
    type: 'collar',
    name: 'Collar (Ação + Proteção)',
    bias: 'Alta',
    asset: 'PETR4',
    spotPrice: 38.42,
    expiration: '18/12/2026',
    thesis: 'Posição comprada no ativo-objeto protegida por Put e financiada por Call OTM.',
    legs: [
      { id: 'cl0', optionCode: 'PETR4', type: 'ACAO', side: 'COMPRA', strike: 38.42, premium: 0, expiration: 'À vista', contractUnit: 100 },
      { id: 'cl1', optionCode: 'PETRX370', type: 'PUT', side: 'COMPRA', strike: 37.0, premium: 0.56, expiration: '18/12/2026', contractUnit: 100 },
      { id: 'cl2', optionCode: 'PETRL405', type: 'CALL', side: 'VENDA', strike: 40.5, premium: 0.52, expiration: '18/12/2026', contractUnit: 100 },
    ],
  },
];

export const DEMO_HERMES_MESSAGES: HermesMessage[] = [
  {
    id: 'hm-1',
    role: 'hermes',
    timestamp: '14:15 BRT',
    category: 'relatorio',
    content:
      'Orquestração concluída para o pregão de hoje: os agentes Quantitativo e de Opções identificaram compressão de volatilidade implícita em PETR4 (Rank IV 42%) combinada com fluxo comprador institucional acima da VWAP.',
    attachments: [
      { label: 'Ver setup PETR4 no Scanner', targetPage: 'scanner', symbol: 'PETR4' },
      { label: 'Abrir Monitor PETR4', targetPage: 'market-monitor', symbol: 'PETR4' },
    ],
  },
  {
    id: 'hm-2',
    role: 'user',
    timestamp: '14:22 BRT',
    content: 'Quais estruturas de risco definido têm melhor relação retorno/risco hoje sem depender de alta forte do Ibovespa?',
  },
  {
    id: 'hm-3',
    role: 'hermes',
    timestamp: '14:23 BRT',
    category: 'recomendacao',
    content:
      'Para cenário neutro ou moderadamente construtivo, o Iron Condor em BOVA11 (strikes 118/122/130/134, vencimento 15/01/2027) e a Trava de Alta com Put em ITUB4 (35,50/33,50) apresentam liquidez alta e perda máxima travada em lote padrão de 100 unidades. Lembrete: validação técnica não implica garantia de retorno.',
    attachments: [{ label: 'Simular Iron Condor BOVA11', targetPage: 'strategies', symbol: 'BOVA11' }],
  },
];

export const DEMO_HERMES_HISTORY: HermesAnalysisRecord[] = [
  {
    id: 'ha-1',
    title: 'Varredura de Skew de Volatilidade B3 — Séries L/X',
    type: 'Pesquisa',
    asset: 'IBOV / Blue Chips',
    summary: 'Identificada oportunidade de venda de prêmio em Puts OTM de ITUB4 e financiamento de travas direcionais em PETR4.',
    timestamp: 'Hoje · 14:10',
    confidenceLabel: 'Consenso 4/5 agentes',
  },
  {
    id: 'ha-2',
    title: 'Alerta de Divergência MACD e Suporte em VALE3',
    type: 'Alerta',
    asset: 'VALE3',
    summary: 'Minério de ferro em Dalian pressiona abertura; agente de risco sugere trava de baixa com perda limitada.',
    timestamp: 'Hoje · 11:45',
    confidenceLabel: 'Risco monitorado',
  },
  {
    id: 'ha-3',
    title: 'Consolidado Semanal Previsto × Realizado',
    type: 'Relatório',
    asset: 'Carteira Monitorada',
    summary: 'Desvio médio de estimativa caiu para 4,2% após ajuste da versão v2.4 dos critérios de liquidez.',
    timestamp: 'Ontem · 18:30',
    confidenceLabel: 'Auditado',
  },
];

export const DEMO_AGENTS: AgentProfile[] = [
  {
    id: 'ag-pesquisa',
    domain: 'pesquisa_mercado',
    name: 'Agente Pesquisa de Mercado',
    role: 'Varredura de fluxo, notícias corporativas, fatos relevantes CVM e agenda macro.',
    state: 'ativo',
    lastActivity: 'Há 4 min',
    activeTasks: ['Monitoramento Fatos Relevantes CVM', 'Leitura ata COPOM / curva DI'],
    lastResult: 'Detectou revisão positiva de produção em PETR4 (+2,1% fluxo).',
    winRatePct: 68.4,
    avgReturnPct: 11.2,
    latencyLabel: 'Atualizado 14:41',
    criteriaVersion: 'v2.4',
    history: [
      { timestamp: '14:41', event: 'Varredura B3/CVM', outcome: '3 eventos relevantes indexados' },
      { timestamp: '11:00', event: 'Abertura Macro', outcome: 'Boletim matinal enviado ao Hermes' },
    ],
  },
  {
    id: 'ag-fund',
    domain: 'analise_fundamentalista',
    name: 'Agente Análise Fundamentalista',
    role: 'Avaliação de múltiplos, margens, fluxo de caixa livre e sustentabilidade de dividendos.',
    state: 'ativo',
    lastActivity: 'Há 18 min',
    activeTasks: ['Atualização trimestral Bancos & Energia', 'Filtro DY sustentável > 7%'],
    lastResult: 'ITUB4 e BBAS3 mantidos em grau de qualidade A para travas de crédito.',
    winRatePct: 71.0,
    avgReturnPct: 14.5,
    latencyLabel: 'Atualizado 14:27',
    criteriaVersion: 'v2.4',
    history: [
      { timestamp: '14:27', event: 'Scorecard ITUB4', outcome: 'ROE 21,8% confirmado' },
      { timestamp: 'Ontem', event: 'Ranking DY B3', outcome: '12 empresas atualizadas' },
    ],
  },
  {
    id: 'ag-quant',
    domain: 'analise_quantitativa',
    name: 'Agente Análise Quantitativa',
    role: 'Indicadores técnicos multi-timeframe, regressão à média, RSI, MACD e volume anômalo.',
    state: 'executando',
    lastActivity: 'Agora',
    activeTasks: ['Cálculo Bollinger + RSI 15m/1D', 'Detecção de rompimento VWAP'],
    lastResult: 'Sinal de tendência compradora em ITUB4 e PETR4; neutro em BOVA11.',
    winRatePct: 64.8,
    avgReturnPct: 9.8,
    latencyLabel: 'Tempo real',
    criteriaVersion: 'v2.4',
    history: [
      { timestamp: '14:44', event: 'Scan técnico 60 ativos', outcome: '4 rompimentos válidos' },
      { timestamp: '13:00', event: 'Backtest 90d', outcome: 'Sharpe 1.48 validado' },
    ],
  },
  {
    id: 'ag-opcoes',
    domain: 'especialista_opcoes',
    name: 'Especialista em Opções',
    role: 'Montagem de travas, borboletas, condors, análise de Gregas e superfície de volatilidade.',
    state: 'ativo',
    lastActivity: 'Há 2 min',
    activeTasks: ['Otimização de strikes Lote 100 un.', 'Verificação de spread bid/ask B3'],
    lastResult: '5 estruturas validadas com liquidez alta e payoff assimétrico.',
    winRatePct: 69.2,
    avgReturnPct: 16.4,
    latencyLabel: 'Atualizado 14:43',
    criteriaVersion: 'v2.4',
    history: [
      { timestamp: '14:43', event: 'Scanner Séries L/X', outcome: '5 oportunidades validadas, 1 bloqueada por book' },
      { timestamp: '12:15', event: 'Calibração IV', outcome: 'Rank IV atualizado' },
    ],
  },
  {
    id: 'ag-risco',
    domain: 'gestao_risco',
    name: 'Agente Gestão de Risco',
    role: 'Validação de perda máxima, correlação de carteira, liquidez mínima e travas de exposição.',
    state: 'ativo',
    lastActivity: 'Há 6 min',
    activeTasks: ['Auditoria de liquidez WEGE3', 'Teste de estresse ±8% Ibovespa'],
    lastResult: 'Bloqueou Borboleta em WEGE3 por ausência de liquidez no strike central.',
    winRatePct: 78.5,
    avgReturnPct: 7.4,
    latencyLabel: 'Atualizado 14:39',
    criteriaVersion: 'v2.4',
    history: [
      { timestamp: '14:39', event: 'Gate de liquidez', outcome: 'WEGE3 reprovada por spread largo' },
      { timestamp: '10:30', event: 'Stress Test', outcome: 'Exposição agregada dentro do limite' },
    ],
  },
  {
    id: 'ag-monitor',
    domain: 'monitoramento',
    name: 'Agente Monitoramento',
    role: 'Acompanhamento contínuo de recomendações abertas: Previsto × Realizado até o encerramento.',
    state: 'ativo',
    lastActivity: 'Há 1 min',
    activeTasks: ['Marcação a mercado lote 100 un.', 'Verificação de gatilhos de saída'],
    lastResult: 'Trava PETR4 atingiu +34,5% do ganho máximo previsto em 5 dias.',
    winRatePct: 72.1,
    avgReturnPct: 12.6,
    latencyLabel: 'Atualizado 14:44',
    criteriaVersion: 'v2.4',
    history: [
      { timestamp: '14:44', event: 'Marcação Previsto x Realizado', outcome: '6 estratégias acompanhadas' },
      { timestamp: 'Ontem', event: 'Encerramento BBAS3', outcome: 'Meta atingida (+48,0%)' },
    ],
  },
  {
    id: 'ag-global',
    domain: 'mercados_internacionais',
    name: 'Agente Mercados Internacionais',
    role: 'Correlação S&P 500, Nasdaq, Treasuries 10Y, DXY, Brent e Minério de Ferro.',
    state: 'ativo',
    lastActivity: 'Há 9 min',
    activeTasks: ['Correlação Brent × PETR4', 'Acompanhamento DXY × USD/BRL'],
    lastResult: 'Brent em +1,4% reforça viés positivo em petrolíferas locais.',
    winRatePct: 65.0,
    avgReturnPct: 8.9,
    latencyLabel: 'Atualizado 14:36',
    criteriaVersion: 'v2.3',
    history: [
      { timestamp: '14:36', event: 'Painel Commodities', outcome: 'Brent +1,4% / Minério -0,8%' },
    ],
  },
  {
    id: 'ag-cripto',
    domain: 'criptomoedas',
    name: 'Agente Criptomoedas',
    role: 'Monitoramento de BTC, ETH, SOL, dominância e métricas de volatilidade digital.',
    state: 'pausado',
    lastActivity: 'Há 2h',
    activeTasks: [],
    lastResult: 'Em pausa programada pelo usuário fora da janela principal da B3.',
    winRatePct: 61.3,
    avgReturnPct: 15.1,
    latencyLabel: 'Pausado',
    criteriaVersion: 'v2.2',
    history: [
      { timestamp: '12:40', event: 'Pausa manual', outcome: 'Ciclo suspenso aguardando reativação' },
    ],
  },
];

export const DEMO_AGENT_PROPOSALS: AgentProposal[] = [
  {
    id: 'prop-1',
    proposedName: 'Agente Arbitragem de Dividendos & JCP',
    domainLabel: 'Eventos Corporativos B3',
    rationale: 'Hermes identificou distorções recorrentes no ajuste de strikes em datas-ex de dividendos extraordinários (PETR4, BBAS3, TAEE11).',
    expectedMetric: 'Reduzir erro de precificação de opções em datas-ex em até 28%.',
    proposedBy: 'Hermes Orquestrador',
    createdAt: 'Hoje · 13:50',
    status: 'pendente',
  },
  {
    id: 'prop-2',
    proposedName: 'Agente Sentimento Institucional & Fluxo BTC/ETFs',
    domainLabel: 'Fluxo Derivativos',
    rationale: 'Complementar o Agente de Opções com leitura de razão Put/Call de open interest diário na B3.',
    expectedMetric: 'Elevar taxa de acerto em estratégias neutras (Condor/Borboleta) em +4,5 p.p.',
    proposedBy: 'Hermes Orquestrador',
    createdAt: 'Ontem · 17:15',
    status: 'pendente',
  },
];

export const DEMO_RECOMMENDATIONS: RecommendationTracking[] = [
  {
    id: 'rec-1',
    indicatedAt: '19/11/2026',
    agentName: 'Especialista em Opções',
    asset: 'PETR4',
    strategyName: 'Trava de Alta L380 / L400',
    expectedScenario: 'Ruptura de R$ 38,00 rumo a R$ 39,80 até 18/12',
    referencePrice: 37.45,
    currentResultPct: 34.5,
    currentResultBrl100: 29.67,
    finalResultPct: null,
    finalResultBrl100: null,
    justification: 'Compressão de IV combinada com suporte em média de 21d e alta do Brent.',
    status: 'em_monitoramento',
    executionMode: 'simulacao_100',
    historyEvents: [
      { date: '19/11', note: 'Recomendação emitida e validada por Gestão de Risco.', status: 'validada' },
      { date: '20/11', note: 'Aprovada para acompanhamento contínuo (lote 100 un.).', status: 'aprovada_usuario' },
      { date: '24/11', note: 'Ativo atingiu R$ 38,42; estrutura em +34,5% do potencial.', status: 'em_monitoramento' },
    ],
    comparisonSeries: [
      { date: 'D1', previsto: 4, realizado: 2 },
      { date: 'D2', previsto: 11, realizado: 9 },
      { date: 'D3', previsto: 18, realizado: 16 },
      { date: 'D4', previsto: 24, realizado: 27 },
      { date: 'D5', previsto: 31, realizado: 34.5 },
    ],
  },
  {
    id: 'rec-2',
    indicatedAt: '18/11/2026',
    agentName: 'Agente Quantitativo',
    asset: 'ITUB4',
    strategyName: 'Trava de Alta c/ Put X355 / X335',
    expectedScenario: 'Manutenção acima de R$ 35,00 com captura de Theta.',
    referencePrice: 35.12,
    currentResultPct: 26.8,
    currentResultBrl100: 17.69,
    finalResultPct: null,
    finalResultBrl100: null,
    justification: 'Fluxo estrangeiro positivo no setor bancário e ROE estável.',
    status: 'aprovada_usuario',
    executionMode: 'execucao_real',
    historyEvents: [
      { date: '18/11', note: 'Estrutura montada e validada com liquidez alta.', status: 'validada' },
      { date: '19/11', note: 'Aprovada pelo usuário em execução real.', status: 'aprovada_usuario' },
    ],
    comparisonSeries: [
      { date: 'D1', previsto: 6, realizado: 5 },
      { date: 'D2', previsto: 12, realizado: 11 },
      { date: 'D3', previsto: 18, realizado: 19 },
      { date: 'D4', previsto: 23, realizado: 26.8 },
    ],
  },
  {
    id: 'rec-3',
    indicatedAt: '14/11/2026',
    agentName: 'Especialista em Opções',
    asset: 'VALE3',
    strategyName: 'Trava de Baixa X610 / X580',
    expectedScenario: 'Pressão do minério levando papel abaixo de R$ 60,00.',
    referencePrice: 61.9,
    currentResultPct: 18.2,
    currentResultBrl100: 20.57,
    finalResultPct: null,
    finalResultBrl100: null,
    justification: 'Divergência baixista no RSI diário e fraqueza na Ásia.',
    status: 'validada',
    executionMode: 'simulacao_100',
    historyEvents: [
      { date: '14/11', note: 'Validada tecnicamente pelo comitê de agentes.', status: 'validada' },
    ],
    comparisonSeries: [
      { date: 'D1', previsto: 5, realizado: 3 },
      { date: 'D2', previsto: 10, realizado: 12 },
      { date: 'D3', previsto: 16, realizado: 18.2 },
    ],
  },
  {
    id: 'rec-4',
    indicatedAt: '04/11/2026',
    agentName: 'Agente Monitoramento',
    asset: 'BBAS3',
    strategyName: 'Trava de Alta K270 / K285',
    expectedScenario: 'Alvo R$ 28,20 pós-divulgação de resultado.',
    referencePrice: 26.95,
    currentResultPct: 48.0,
    currentResultBrl100: 41.2,
    finalResultPct: 48.0,
    finalResultBrl100: 41.2,
    justification: 'Resultado operacional acima do consenso e baixa inadimplência.',
    status: 'encerrada',
    executionMode: 'execucao_real',
    historyEvents: [
      { date: '04/11', note: 'Aprovada e executada pelo usuário.', status: 'aprovada_usuario' },
      { date: '18/11', note: 'Encerrada com 48% do lucro máximo antes do vencimento.', status: 'encerrada' },
    ],
    comparisonSeries: [
      { date: 'D1', previsto: 8, realizado: 6 },
      { date: 'D4', previsto: 22, realizado: 25 },
      { date: 'D8', previsto: 35, realizado: 41 },
      { date: 'D12', previsto: 45, realizado: 48 },
    ],
  },
  {
    id: 'rec-5',
    indicatedAt: '11/11/2026',
    agentName: 'Agente Gestão de Risco',
    asset: 'WEGE3',
    strategyName: 'Borboleta Simétrica',
    expectedScenario: 'Consolidação em R$ 55,00.',
    referencePrice: 54.8,
    currentResultPct: 0,
    currentResultBrl100: 0,
    finalResultPct: 0,
    finalResultBrl100: 0,
    justification: 'Rejeitada na checagem de liquidez: spread bid/ask superior a 8% no miolo.',
    status: 'rejeitada',
    executionMode: 'simulacao_100',
    historyEvents: [
      { date: '11/11', note: 'Proposta inicial analisada.', status: 'em_analise' },
      { date: '11/11', note: 'Rejeitada automaticamente por critério v2.4 de liquidez.', status: 'rejeitada' },
    ],
    comparisonSeries: [
      { date: 'D1', previsto: 0, realizado: 0 },
    ],
  },
];

export const DEMO_CRITERIA_VERSIONS: AgentCriteriaVersion[] = [
  {
    version: 'v2.4',
    date: '15/11/2026',
    agentScope: 'Especialista em Opções & Gestão de Risco',
    summary: 'Spread máximo permitido reduzido de 6% para 4% em pernas vendidas; exigência de volume mínimo de 2.000 contratos/dia.',
    impactNote: 'Reduziu slippage médio em -31% e elevou acurácia de saída antecipada.',
  },
  {
    version: 'v2.3',
    date: '28/10/2026',
    agentScope: 'Agente Quantitativo & Mercados Globais',
    summary: 'Inclusão do filtro de correlação móvel de 20 dias com Brent e S&P 500 antes de recomendar travas direcionais.',
    impactNote: 'Evitou 3 entradas falsas em dias de abertura divergente.',
  },
  {
    version: 'v2.2',
    date: '02/10/2026',
    agentScope: 'Hermes Orquestrador',
    summary: 'Padronização obrigatória da simulação em 100 unidades por perna e rastreamento diário Previsto × Realizado.',
    impactNote: 'Padronizou comparação histórica entre todas as estratégias.',
  },
];

export const DEMO_COMPANIES: CompanyFundamental[] = [
  {
    ticker: 'PETR4',
    name: 'Petrobras',
    sector: 'Petróleo & Gás',
    price: 38.42,
    marketCapBrlBi: 498.6,
    revenueBrlBi: 504.2,
    netProfitBrlBi: 112.4,
    dividendYieldPct: 14.8,
    roePct: 26.4,
    roicPct: 19.2,
    pl: 4.4,
    evEbitda: 2.9,
    netMarginPct: 22.3,
    source: 'DEMONSTRAÇÃO · CVM/B3',
    updatedAt: '3T26 · 14:40 BRT',
    evolution: [
      { year: '2022', revenueBi: 641, profitBi: 188 },
      { year: '2023', revenueBi: 511, profitBi: 124 },
      { year: '2024', revenueBi: 492, profitBi: 108 },
      { year: '2025', revenueBi: 504, profitBi: 112 },
    ],
    dividends: [
      { year: '2022', dyPct: 28.4, paidPerShare: 16.7 },
      { year: '2023', dyPct: 19.2, paidPerShare: 7.2 },
      { year: '2024', dyPct: 15.6, paidPerShare: 5.9 },
      { year: '2025', dyPct: 14.8, paidPerShare: 5.68 },
    ],
  },
  {
    ticker: 'ITUB4',
    name: 'Itaú Unibanco',
    sector: 'Financeiro',
    price: 35.74,
    marketCapBrlBi: 348.2,
    revenueBrlBi: 168.5,
    netProfitBrlBi: 41.2,
    dividendYieldPct: 7.4,
    roePct: 21.8,
    roicPct: 17.5,
    pl: 8.4,
    evEbitda: 6.1,
    netMarginPct: 24.4,
    source: 'DEMONSTRAÇÃO · CVM/B3',
    updatedAt: '3T26 · 14:40 BRT',
    evolution: [
      { year: '2022', revenueBi: 142, profitBi: 30.8 },
      { year: '2023', revenueBi: 154, profitBi: 35.6 },
      { year: '2024', revenueBi: 161, profitBi: 38.9 },
      { year: '2025', revenueBi: 168.5, profitBi: 41.2 },
    ],
    dividends: [
      { year: '2022', dyPct: 4.1, paidPerShare: 1.05 },
      { year: '2023', dyPct: 6.2, paidPerShare: 1.98 },
      { year: '2024', dyPct: 7.1, paidPerShare: 2.41 },
      { year: '2025', dyPct: 7.4, paidPerShare: 2.64 },
    ],
  },
  {
    ticker: 'VALE3',
    name: 'Vale',
    sector: 'Mineração',
    price: 60.85,
    marketCapBrlBi: 276.4,
    revenueBrlBi: 212.0,
    netProfitBrlBi: 46.8,
    dividendYieldPct: 9.6,
    roePct: 22.1,
    roicPct: 16.8,
    pl: 5.9,
    evEbitda: 3.8,
    netMarginPct: 22.0,
    source: 'DEMONSTRAÇÃO · CVM/B3',
    updatedAt: '3T26 · 14:40 BRT',
    evolution: [
      { year: '2022', revenueBi: 226, profitBi: 95.9 },
      { year: '2023', revenueBi: 208, profitBi: 40.2 },
      { year: '2024', revenueBi: 204, profitBi: 44.1 },
      { year: '2025', revenueBi: 212, profitBi: 46.8 },
    ],
    dividends: [
      { year: '2022', dyPct: 9.8, paidPerShare: 7.1 },
      { year: '2023', dyPct: 8.4, paidPerShare: 5.4 },
      { year: '2024', dyPct: 9.1, paidPerShare: 5.6 },
      { year: '2025', dyPct: 9.6, paidPerShare: 5.84 },
    ],
  },
  {
    ticker: 'WEGE3',
    name: 'WEG',
    sector: 'Bens Industriais',
    price: 54.7,
    marketCapBrlBi: 229.6,
    revenueBrlBi: 38.4,
    netProfitBrlBi: 6.4,
    dividendYieldPct: 1.6,
    roePct: 32.5,
    roicPct: 28.9,
    pl: 35.8,
    evEbitda: 24.6,
    netMarginPct: 16.7,
    source: 'DEMONSTRAÇÃO · CVM/B3',
    updatedAt: '3T26 · 14:40 BRT',
    evolution: [
      { year: '2022', revenueBi: 29.9, profitBi: 4.2 },
      { year: '2023', revenueBi: 32.5, profitBi: 5.7 },
      { year: '2024', revenueBi: 35.2, profitBi: 6.0 },
      { year: '2025', revenueBi: 38.4, profitBi: 6.4 },
    ],
    dividends: [
      { year: '2022', dyPct: 1.3, paidPerShare: 0.52 },
      { year: '2023', dyPct: 1.4, paidPerShare: 0.61 },
      { year: '2024', dyPct: 1.5, paidPerShare: 0.74 },
      { year: '2025', dyPct: 1.6, paidPerShare: 0.87 },
    ],
  },
  {
    ticker: 'BBAS3',
    name: 'Banco do Brasil',
    sector: 'Financeiro',
    price: 27.92,
    marketCapBrlBi: 160.1,
    revenueBrlBi: 141.2,
    netProfitBrlBi: 37.9,
    dividendYieldPct: 10.4,
    roePct: 20.6,
    roicPct: 15.8,
    pl: 4.2,
    evEbitda: 3.5,
    netMarginPct: 26.8,
    source: 'DEMONSTRAÇÃO · CVM/B3',
    updatedAt: '3T26 · 14:40 BRT',
    evolution: [
      { year: '2022', revenueBi: 118, profitBi: 31.8 },
      { year: '2023', revenueBi: 129, profitBi: 35.6 },
      { year: '2024', revenueBi: 136, profitBi: 36.8 },
      { year: '2025', revenueBi: 141.2, profitBi: 37.9 },
    ],
    dividends: [
      { year: '2022', dyPct: 9.2, paidPerShare: 2.15 },
      { year: '2023', dyPct: 9.9, paidPerShare: 2.52 },
      { year: '2024', dyPct: 10.1, paidPerShare: 2.74 },
      { year: '2025', dyPct: 10.4, paidPerShare: 2.9 },
    ],
  },
  {
    ticker: 'EGIE3',
    name: 'Engie Brasil',
    sector: 'Utilidade Pública',
    price: 41.8,
    marketCapBrlBi: 34.1,
    revenueBrlBi: 11.4,
    netProfitBrlBi: 3.6,
    dividendYieldPct: 8.2,
    roePct: 27.9,
    roicPct: 14.4,
    pl: 9.5,
    evEbitda: 6.4,
    netMarginPct: 31.6,
    source: 'DEMONSTRAÇÃO · CVM/B3',
    updatedAt: '3T26 · 14:40 BRT',
    evolution: [
      { year: '2022', revenueBi: 11.9, profitBi: 2.7 },
      { year: '2023', revenueBi: 10.7, profitBi: 3.4 },
      { year: '2024', revenueBi: 11.1, profitBi: 3.5 },
      { year: '2025', revenueBi: 11.4, profitBi: 3.6 },
    ],
    dividends: [
      { year: '2022', dyPct: 7.5, paidPerShare: 2.85 },
      { year: '2023', dyPct: 7.9, paidPerShare: 3.1 },
      { year: '2024', dyPct: 8.0, paidPerShare: 3.25 },
      { year: '2025', dyPct: 8.2, paidPerShare: 3.43 },
    ],
  },
];

export const DEMO_GLOBAL_MARKETS: GlobalMarketAsset[] = [
  { id: 'gm-1', symbol: 'PETR4', name: 'Petrobras PN', group: 'acoes_br', price: 38.42, currency: 'BRL', changePercent: 2.15, source: 'DEMONSTRAÇÃO · B3', updatedAt: '14:45 BRT', sparkline: [37.4, 37.8, 38.1, 38.42] },
  { id: 'gm-2', symbol: 'VALE3', name: 'Vale ON', group: 'acoes_br', price: 60.85, currency: 'BRL', changePercent: -0.92, source: 'DEMONSTRAÇÃO · B3', updatedAt: '14:45 BRT', sparkline: [61.6, 61.3, 61.0, 60.85] },
  { id: 'gm-3', symbol: 'ITUB4', name: 'Itaú Unibanco PN', group: 'acoes_br', price: 35.74, currency: 'BRL', changePercent: 1.42, source: 'DEMONSTRAÇÃO · B3', updatedAt: '14:45 BRT', sparkline: [35.1, 35.3, 35.5, 35.74] },
  { id: 'gm-4', symbol: 'NVDA', name: 'NVIDIA Corp.', group: 'acoes_us', price: 146.8, currency: 'USD', changePercent: 1.94, source: 'DEMONSTRAÇÃO · NASDAQ', updatedAt: '14:44 BRT', sparkline: [143.5, 144.2, 145.6, 146.8] },
  { id: 'gm-5', symbol: 'AAPL', name: 'Apple Inc.', group: 'acoes_us', price: 234.15, currency: 'USD', changePercent: 0.62, source: 'DEMONSTRAÇÃO · NASDAQ', updatedAt: '14:44 BRT', sparkline: [232.1, 232.9, 233.6, 234.15] },
  { id: 'gm-6', symbol: 'MSFT', name: 'Microsoft Corp.', group: 'acoes_us', price: 428.4, currency: 'USD', changePercent: -0.28, source: 'DEMONSTRAÇÃO · NASDAQ', updatedAt: '14:44 BRT', sparkline: [429.8, 429.1, 428.9, 428.4] },
  { id: 'gm-7', symbol: 'SPX', name: 'S&P 500', group: 'indices', price: 6012.4, currency: 'PTS', changePercent: 0.46, source: 'DEMONSTRAÇÃO · S&P Global', updatedAt: '14:40 BRT', sparkline: [5980, 5992, 6003, 6012.4] },
  { id: 'gm-8', symbol: 'NDX', name: 'Nasdaq 100', group: 'indices', price: 20894.1, currency: 'PTS', changePercent: 0.88, source: 'DEMONSTRAÇÃO · NASDAQ', updatedAt: '14:40 BRT', sparkline: [20710, 20780, 20840, 20894] },
  { id: 'gm-9', symbol: 'DAX', name: 'DAX Alemanha', group: 'indices', price: 19420.5, currency: 'PTS', changePercent: -0.35, source: 'DEMONSTRAÇÃO · Xetra', updatedAt: '13:30 BRT', sparkline: [19490, 19470, 19440, 19420.5] },
  { id: 'gm-10', symbol: 'USD/BRL', name: 'Dólar Comercial', group: 'moedas', price: 5.742, currency: 'BRL', changePercent: -0.64, source: 'DEMONSTRAÇÃO · B3/PTAX', updatedAt: '14:44 BRT', sparkline: [5.79, 5.77, 5.75, 5.742] },
  { id: 'gm-11', symbol: 'EUR/BRL', name: 'Euro Comercial', group: 'moedas', price: 6.085, currency: 'BRL', changePercent: -0.48, source: 'DEMONSTRAÇÃO · FX Feed', updatedAt: '14:44 BRT', sparkline: [6.12, 6.1, 6.09, 6.085] },
  { id: 'gm-12', symbol: 'DXY', name: 'Índice Dólar (DXY)', group: 'moedas', price: 105.62, currency: 'PTS', changePercent: -0.22, source: 'DEMONSTRAÇÃO · ICE', updatedAt: '14:43 BRT', sparkline: [105.9, 105.8, 105.7, 105.62] },
  { id: 'gm-13', symbol: 'BRENT', name: 'Petróleo Brent', group: 'commodities', price: 74.85, currency: 'USD', changePercent: 1.41, source: 'DEMONSTRAÇÃO · ICE Futures', updatedAt: '14:41 BRT', sparkline: [73.7, 74.1, 74.5, 74.85] },
  { id: 'gm-14', symbol: 'XAU', name: 'Ouro Spot (Oz)', group: 'commodities', price: 2668.2, currency: 'USD', changePercent: 0.54, source: 'DEMONSTRAÇÃO · COMEX', updatedAt: '14:41 BRT', sparkline: [2652, 2659, 2664, 2668.2] },
  { id: 'gm-15', symbol: 'IRON', name: 'Minério de Ferro 62%', group: 'commodities', price: 102.4, currency: 'USD', changePercent: -0.82, source: 'DEMONSTRAÇÃO · SGX/Dalian', updatedAt: '11:30 BRT', sparkline: [103.5, 103.1, 102.7, 102.4] },
  { id: 'gm-16', symbol: 'BTC', name: 'Bitcoin', group: 'cripto', price: 96420, currency: 'USD', changePercent: 2.64, source: 'DEMONSTRAÇÃO · Spot Aggregator', updatedAt: '14:45 BRT', sparkline: [93900, 94800, 95700, 96420] },
  { id: 'gm-17', symbol: 'ETH', name: 'Ethereum', group: 'cripto', price: 3425, currency: 'USD', changePercent: 1.85, source: 'DEMONSTRAÇÃO · Spot Aggregator', updatedAt: '14:45 BRT', sparkline: [3360, 3385, 3405, 3425] },
  { id: 'gm-18', symbol: 'SOL', name: 'Solana', group: 'cripto', price: 238.4, currency: 'USD', changePercent: 3.12, source: 'DEMONSTRAÇÃO · Spot Aggregator', updatedAt: '14:45 BRT', sparkline: [230.5, 233.1, 235.8, 238.4] },
];

export const DEMO_MULTIMEDIA_REPORTS: MultimediaReport[] = [
  {
    id: 'rep-a1',
    mediaType: 'audio',
    category: 'resumo_diario',
    title: 'Resumo Diário de Mercado — Ibovespa, Curva DI e Petróleo',
    durationSec: 165,
    durationLabel: '02:45',
    createdAt: 'Hoje · 14:30 BRT',
    coverImage: MACRO_COVER_SRC,
    summary: 'Síntese executiva do pregão, fluxo em blue chips e impacto da queda do dólar nas séries L/X.',
    transcript:
      'Boa tarde. No pregão de hoje, o Ibovespa avança 1,18% aos 129.840 pontos sustentado por Petrobras e bancos. A volatilidade implícita média recuou para 27,4%, favorecendo estruturas de crédito controlado em ITUB4 e travas de alta em PETR4.',
  },
  {
    id: 'rep-a2',
    mediaType: 'audio',
    category: 'analise_oportunidades',
    title: 'Análise de Oportunidades — Scanner B3 & Liquidez de Strikes',
    durationSec: 210,
    durationLabel: '03:30',
    createdAt: 'Hoje · 13:15 BRT',
    coverImage: OPTIONS_COVER_SRC,
    summary: 'Detalhamento das 5 travas validadas pelo comitê de risco e o motivo do bloqueio em WEGE3.',
    transcript:
      'O Agente Especialista em Opções destacou cinco estruturas com relação risco/retorno favorável no lote padrão de 100 unidades por perna, com destaque para a Trava de Alta PETRL380/L400 e o Iron Condor em BOVA11.',
  },
  {
    id: 'rep-a3',
    mediaType: 'audio',
    category: 'explicacao_estrategias',
    title: 'Explicação de Estratégias — Como operar Iron Condor e Fence',
    durationSec: 245,
    durationLabel: '04:05',
    createdAt: 'Ontem · 19:00 BRT',
    coverImage: OPTIONS_COVER_SRC,
    summary: 'Guia objetivo de payoff, break-even e rolagem em estruturas neutras e financiadas.',
    transcript:
      'Ao montar um Iron Condor, você combina uma trava de alta com Put e uma trava de baixa com Call fora do dinheiro, delimitando exatamente a perda máxima antes de definir o número de lotes na execução real.',
  },
  {
    id: 'rep-a4',
    mediaType: 'audio',
    category: 'alertas_importantes',
    title: 'Alertas Importantes & Resultado das Recomendações',
    durationSec: 132,
    durationLabel: '02:12',
    createdAt: 'Hoje · 11:50 BRT',
    coverImage: MACRO_COVER_SRC,
    summary: 'Atualização do acompanhamento Previsto × Realizado de PETR4, ITUB4 e encerramento de BBAS3.',
    transcript:
      'A recomendação de Trava de Alta em BBAS3 foi encerrada com 48% do lucro máximo potencial. Em VALE3, o skew de Puts exige atenção redobrada ao suporte de R$ 59,80.',
  },
  {
    id: 'rep-v1',
    mediaType: 'video',
    category: 'apresentacao_graficos',
    title: 'Vídeo Briefing: Evolução dos Ativos e Superfície de Volatilidade',
    durationSec: 195,
    durationLabel: '03:15',
    createdAt: 'Hoje · 14:00 BRT',
    coverImage: OPTIONS_COVER_SRC,
    summary: 'Apresentação visual dos candles diários de PETR4, ITUB4 e comparação Previsto × Realizado.',
    transcript:
      'Capítulo 1: Leitura de tendência no Monitor de Mercado. Capítulo 2: Payoff da trava em PETR4. Capítulo 3: Auditoria Previsto × Realizado dos agentes.',
    chapters: [
      { timeSec: 0, label: '01. Panorama Ibovespa e Candles PETR4', highlightMetric: 'IBOV +1,18% · PETR4 R$ 38,42' },
      { timeSec: 65, label: '02. Curva de Payoff Lote 100 un.', highlightMetric: 'Ganho máx. +R$ 114,00 / Risco -R$ 86,00' },
      { timeSec: 130, label: '03. Comparativo Previsto × Realizado', highlightMetric: 'Acurácia média 95,8% na semana' },
    ],
  },
  {
    id: 'rep-v2',
    mediaType: 'video',
    category: 'resultado_recomendacoes',
    title: 'Vídeo Auditoria: Desempenho dos Agentes e Versão v2.4',
    durationSec: 150,
    durationLabel: '02:30',
    createdAt: 'Ontem · 18:45 BRT',
    coverImage: MACRO_COVER_SRC,
    summary: 'Comparativo visual entre estratégias simuladas e executadas no último ciclo mensal.',
    transcript:
      'Após a atualização dos critérios de liquidez para a versão v2.4, o drawdown máximo recuou e a filtragem de book eliminou entradas com spread largo.',
    chapters: [
      { timeSec: 0, label: '01. Taxa de Acerto por Agente', highlightMetric: 'Especialista em Opções 69,2%' },
      { timeSec: 75, label: '02. Simulado vs Executado Real', highlightMetric: 'Erro médio de estimativa 4,2%' },
    ],
  },
];
