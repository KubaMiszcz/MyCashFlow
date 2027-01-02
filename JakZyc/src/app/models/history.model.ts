import { LoanKind } from './income.model';

/** One financial operation that actually happened; kept for the report and the end screens. */
export interface IHistoryEntry {
  /** Number of the turn (week of play) in which it happened. */
  turn: number;
  kind: 'payday' | 'card' | 'loan' | 'prepay' | 'payoff' | 'loanEnd' | 'sale' | 'bankruptcy' | 'victory';
  label: string;
  cashChange: number;
  cashAfter: number;
  /** Capital owed and net worth after it; absent in entries written before 0.2.7. */
  debtAfter?: number;
  netWorthAfter?: number;
  /** Cards only: whether the card took effect. */
  accepted?: boolean;
  /** Cards and loans: the monthly instalment of the contract signed (negative). */
  instalment?: number;
  /** Loans only. */
  loanKind?: LoanKind;
  /** Paydays only: what came in and (negative) what went out, and the parts of it. */
  incomes?: number;
  expenses?: number;
  instalments?: number;
  interest?: number;
  /** Paydays only: no salary came in. */
  withoutSalary?: boolean;
}
