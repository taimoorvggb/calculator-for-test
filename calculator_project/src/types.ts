export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: Date;
}

export type CalcMode = 'standard' | 'scientific';

export interface CalculatorState {
  displayValue: string;
  expression: string;
  isResultComputed: boolean;
}
