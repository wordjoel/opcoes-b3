export type ReportCategory =
  | 'oportunidades'
  | 'estrategias'
  | 'riscos'
  | 'backtesting'
  | 'desempenho'
  | 'comparativos';

export interface ReportDefinition {
  id: string;
  category: ReportCategory;
  title: string;
  description: string;
  fieldsIncluded: string[];
  dataScopeLabel: string;
  supportsCsv: boolean;
  supportsPdfPrint: boolean;
  requiresBackendHistorical: boolean;
}
