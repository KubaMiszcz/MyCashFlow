import { IncomeTypeEnum } from "./constants/income-type.enum";

export interface IIncome {
  name: string;
  value: number;
  type?: IncomeTypeEnum;
  duration?: number;
  /** Identity of a loan contract, unique for the player and independent of the event that caused it. */
  loanId?: number;
  isNew?: boolean
  relatedEventId?: number
}

