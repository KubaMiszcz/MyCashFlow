import { IncomeTypeEnum } from '../models/constants/income-type.enum';
import { IHistoryEntry } from '../models/history.model';
import { IPlayer } from '../models/player.model';

/** Facts about one player's money. It describes what happened and does not grade it. */
export interface IFinancialReport {
  cash: number;
  monthlyIncomes: number;
  /** Negative, like the expenses themselves. */
  monthlyExpenses: number;
  monthlyBalance: number;
  loans: { name: string, instalment: number, monthsLeft: number, leftToPay: number }[];
  leftToPay: number;
  /** Share of the monthly income that goes on loan instalments, in percent; null without income. */
  instalmentShare: number | null;
  /** Months of play, the oldest first. */
  months: IMonthSummary[];
  recent: IRecentChanges | null;
}

export interface IMonthSummary {
  month: number;
  cashAtEnd: number;
  change: number;
}

export interface IRecentChanges {
  months: number;
  cashChange: number;
  paydays: number;
  cards: number;
  payoffs: number;
  newInstalments: number;
  loansFinished: number;
  /** The accepted cards that took the most cash. */
  biggestSpending: { label: string, amount: number }[];
}

export const WEEKS_PER_MONTH = 4;
const RECENT_MONTHS = 3;
const SHOWN_MONTHS = 12;

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const monthOf = (entry: IHistoryEntry) => Math.ceil(entry.turn / WEEKS_PER_MONTH);

export function buildReport(player: IPlayer): IFinancialReport {
  const monthlyIncomes = sum(player.incomes.map(i => i.value));
  const monthlyExpenses = sum(player.expenses.map(e => e.value));
  const loans = player.expenses
    .filter(e => e.type === IncomeTypeEnum.Loan)
    .map(loan => ({
      name: loan.name,
      instalment: Math.abs(loan.value),
      monthsLeft: loan.duration ?? 0,
      leftToPay: Math.abs(loan.value) * (loan.duration ?? 0),
    }));

  return {
    cash: player.totalCash,
    monthlyIncomes,
    monthlyExpenses,
    monthlyBalance: monthlyIncomes + monthlyExpenses,
    loans,
    leftToPay: sum(loans.map(l => l.leftToPay)),
    instalmentShare: monthlyIncomes > 0 ? Math.round(100 * sum(loans.map(l => l.instalment)) / monthlyIncomes) : null,
    months: summariseMonths(player.history).slice(-SHOWN_MONTHS),
    recent: summariseRecent(player),
  };
}

function summariseMonths(history: IHistoryEntry[]): IMonthSummary[] {
  const months: IMonthSummary[] = [];

  history.forEach(entry => {
    let current = months[months.length - 1];
    if (!current || current.month !== monthOf(entry)) {
      current = { month: monthOf(entry), cashAtEnd: 0, change: 0 };
      months.push(current);
    }
    current.cashAtEnd = entry.cashAfter;
    current.change += entry.cashChange;
  });

  return months;
}

function summariseRecent(player: IPlayer): IRecentChanges | null {
  const lastMonth = Math.ceil(player.turnsPlayed / WEEKS_PER_MONTH);
  const firstMonth = Math.max(1, lastMonth - RECENT_MONTHS + 1);
  const entries = player.history.filter(e => monthOf(e) >= firstMonth);
  if (!entries.length) {
    return null;
  }

  const changeOf = (kind: IHistoryEntry['kind']) => sum(entries.filter(e => e.kind === kind).map(e => e.cashChange));

  return {
    months: lastMonth - firstMonth + 1,
    cashChange: sum(entries.map(e => e.cashChange)),
    paydays: changeOf('payday'),
    cards: changeOf('card'),
    payoffs: changeOf('payoff'),
    newInstalments: Math.abs(sum(entries.map(e => e.instalment ?? 0))),
    loansFinished: entries.filter(e => e.kind === 'loanEnd').length,
    biggestSpending: entries
      .filter(e => e.kind === 'card' && e.cashChange < 0)
      .sort((a, b) => a.cashChange - b.cashChange)
      .slice(0, 3)
      .map(e => ({ label: e.label, amount: -e.cashChange })),
  };
}
