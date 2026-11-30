export interface FundamentalSnapshot {
  dividendYield12m: number;
  peRatio: number;
  pvp: number;
  roePercent: number;
  netMarginPercent: number;
  marketCapBrl: number;
}

export interface B3UniverseAsset {
  ticker: string;
  companyName: string;
  sector: string;
  segment: 'Novo Mercado' | 'Nível 2' | 'Nível 1' | 'Tradicional' | 'ETF';
  spotPrice: number;
  changePercent: number;
  volumeFinancial: number;
  liquidityScore: number; // 0 to 100
  ivCurrent: number;
  ivRank: number;
  hv20: number;
  hasOptions: boolean;
  optionsCount: number;
  availableExpirations: string[];
  nextDividendExDate?: string;
  fundamental: FundamentalSnapshot;
  isDemonstrative: boolean;
}
