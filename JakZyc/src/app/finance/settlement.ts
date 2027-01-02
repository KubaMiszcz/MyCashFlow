import { IncomeTypeEnum } from '../models/constants/income-type.enum';
import { SALARY_EVENT_ID } from '../models/event.model';
import { IIncome } from '../models/income.model';
import { IPlayer } from '../models/player.model';
import { nextPayment } from './loan';

export interface IMonthSettlement {
  incomes: number;
  /** All that went out, instalments included (negative). */
  expenses: number;
  /** The part of the expenses that repaid loans (negative). */
  instalments: number;
  interest: number;
  withoutSalary: boolean;
  /** Contracts repaid with this instalment. */
  finishedLoans: IIncome[];
}

/** One month passes: everything due is booked on the account and contracts move on. */
export function settleMonth(player: IPlayer): IMonthSettlement {
  const withoutSalary = player.unemployedPaydays > 0;
  let incomes = 0;
  player.incomes = player.incomes.filter(item => {
    if (!withoutSalary || item.relatedEventId !== SALARY_EVENT_ID) {
      incomes += item.value;
    }

    // an income for a while ends after its last payday
    return item.duration === undefined || --item.duration > 0;
  });

  let expenses = 0;
  let instalments = 0;
  let interest = 0;
  const finishedLoans: IIncome[] = [];

  player.expenses = player.expenses.filter(item => {
    if (item.type === IncomeTypeEnum.Loan) {
      const next = nextPayment(item.principal!, item.rate!, Math.abs(item.value), item.duration!);
      expenses -= next.payment;
      instalments -= next.payment;
      interest += next.interest;
      item.principal! -= next.principal;
      item.duration!--;
      if (item.principal! <= 0) {
        finishedLoans.push(item);

        return false;
      }

      return true;
    }

    expenses += item.value;

    return item.type !== IncomeTypeEnum.Subscription || --item.duration! > 0;
  });

  player.totalCash += incomes + expenses;
  if (withoutSalary) {
    player.unemployedPaydays--;
  }

  return { incomes, expenses, instalments, interest, withoutSalary, finishedLoans };
}
