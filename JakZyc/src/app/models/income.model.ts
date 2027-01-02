import { IncomeTypeEnum } from './constants/income-type.enum';

/** `legacy` is a contract signed before 0.2.6 kept its flat price; it bears no further interest. */
export type LoanKind = 'purchase' | 'cash' | 'emergency' | 'legacy';

/** A position on the board: a monthly flow, a loan contract or an owned item. */
export interface IIncome {
  name: string;
  /** Monthly amount of a flow (negative for a cost), or the base value of an owned item. */
  value: number;
  type?: IncomeTypeEnum;
  /** Loans, subscriptions and incomes for a while: paydays left. */
  duration?: number;
  isNew?: boolean;
  relatedEventId?: number;
  /** Identity of an owned item; the monthly flows it causes carry the same one. */
  assetId?: number;
  /** Items only: what was paid for it (0 for a present); absent when not known. */
  paid?: number;
  /** Items only: cannot be sold and secures no credit. */
  unsellable?: boolean;

  // loan contracts only
  /** Identity of a contract, unique for the player and independent of what it paid for. */
  loanId?: number;
  loanKind?: LoanKind;
  borrowed?: number;
  /** Capital still owed. */
  principal?: number;
  /** Fixed nominal yearly rate, e.g. 0.1. */
  rate?: number;
}
