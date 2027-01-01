/** One financial operation that actually happened; kept for the optional report. */
export interface IHistoryEntry {
  /** Number of the turn (week of play) in which it happened. */
  turn: number;
  kind: 'payday' | 'card' | 'payoff' | 'loanEnd';
  label: string;
  cashChange: number;
  cashAfter: number;
  /** Cards only: whether the card took effect. */
  accepted?: boolean;
  /** Cards only: the monthly instalment of a loan signed for this card. */
  instalment?: number;
  /** Paydays only: what came in and (negative) what went out. */
  incomes?: number;
  expenses?: number;
}
