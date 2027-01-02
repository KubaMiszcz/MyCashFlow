import { IHistoryEntry } from '../models/history.model';
import { IPlayer } from '../models/player.model';
import {
  assetsValue, dreamFunds, loansOf, monthlyExpenses, monthlyInstalments, outstandingPrincipal, regularIncome,
} from './balance';
import { SALARY_EVENT_ID, LIVING_COSTS_EVENT_ID } from '../models/event.model';
import { IncomeTypeEnum } from '../models/constants/income-type.enum';

/* Facts for the end screens and the report. They describe what happened and do not grade it. */

export const WEEKS_PER_MONTH = 4;

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export interface ISpending {
  label: string;
  amount: number;
}

/** The accepted cards that took the most cash. */
export function biggestSpending(history: IHistoryEntry[], count = 3): ISpending[] {
  return history
    .filter(e => e.kind === 'card' && e.cashChange < 0)
    .sort((a, b) => a.cashChange - b.cashChange)
    .slice(0, count)
    .map(e => ({ label: e.label, amount: -e.cashChange }));
}

export const interestPaid = (player: IPlayer) => sum(player.history.map(e => e.interest ?? 0));

export const emergencyLoanThisTurn = (player: IPlayer) =>
  sum(player.history.filter(e => e.turn === player.turnsPlayed && e.loanKind === 'emergency').map(e => e.cashChange));

export interface IOutcome {
  name: string;
  status: IPlayer['status'];
  dream: string;
  dreamPrice: number;
  months: number;
  cash: number;
  debt: number;
  /** Cash less the capital owed, which is what the dream is compared with. */
  dreamFunds: number;
  assets: number;
  interestPaid: number;
  /** What weighed on the budget; only facts that actually occurred. */
  factors: string[];
}

export function summariseOutcome(player: IPlayer): IOutcome {
  const income = regularIncome(player);
  const instalments = monthlyInstalments(player);
  const factors: string[] = [];

  if (loansOf(player).length) {
    factors.push(`Raty: ${instalments} zł miesięcznie, czyli ${Math.round(100 * instalments / income)}% stałych dochodów.`);
  }
  const withoutSalary = player.history.filter(e => e.withoutSalary).length;
  if (withoutSalary) {
    factors.push(`Wypłaty, które nie przyszły z powodu utraty pracy: ${withoutSalary}.`);
  }
  const subscriptionsAndUpkeep = -sum(player.expenses
    .filter(e => e.type !== IncomeTypeEnum.Loan && e.relatedEventId !== LIVING_COSTS_EVENT_ID && e.relatedEventId !== SALARY_EVENT_ID)
    .map(e => e.value));
  if (subscriptionsAndUpkeep) {
    factors.push(`Subskrypcje i utrzymanie rzeczy: ${subscriptionsAndUpkeep} zł miesięcznie.`);
  }
  const balance = sum(player.incomes.map(i => i.value)) + monthlyExpenses(player);
  if (balance < 0) {
    factors.push(`Miesięczne wydatki były większe niż dochody o ${-balance} zł.`);
  }
  const spending = biggestSpending(player.history);
  if (spending.length) {
    factors.push('Największe jednorazowe wydatki: ' + spending.map(s => `${s.label} (${s.amount} zł)`).join(', ') + '.');
  }

  return {
    name: player.name,
    status: player.status,
    dream: player.goal?.name ?? '',
    dreamPrice: player.goal?.price ?? 0,
    months: Math.ceil(player.turnsPlayed / WEEKS_PER_MONTH),
    cash: player.totalCash,
    debt: outstandingPrincipal(player),
    dreamFunds: dreamFunds(player),
    assets: assetsValue(player),
    interestPaid: interestPaid(player),
    factors,
  };
}
