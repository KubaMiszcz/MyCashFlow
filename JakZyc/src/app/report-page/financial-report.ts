import {
  assetsValue, availableCredit, creditLimit, dreamFunds, liquidationValue, loansOf, monthlyExpenses, monthlyIncome,
  monthlyInstalments, netWorth, outstandingPrincipal,
} from '../finance/balance';
import { schedule } from '../finance/loan';
import { biggestSpending, interestPaid, ISpending, WEEKS_PER_MONTH } from '../finance/summary';
import { IHistoryEntry } from '../models/history.model';
import { IPlayer } from '../models/player.model';
import { ICreditRules } from '../services/game-settings.service';

/** Facts about one player's money. It describes what happened and does not grade it. */
export interface IFinancialReport {
  cash: number;
  monthlyIncomes: number;
  /** Negative, like the expenses themselves. */
  monthlyExpenses: number;
  monthlyBalance: number;
  loans: ILoanLine[];
  /** Capital owed. */
  debt: number;
  /** All the instalments still to be paid, interest included. */
  leftToPay: number;
  monthlyInstalments: number;
  /** Share of the salary that goes on loan instalments, in percent; null without a salary. */
  instalmentShare: number | null;
  interestPaid: number;
  interestAhead: number;
  /** Loans the bank granted by itself, over the whole game. */
  emergencyLoans: { count: number, total: number };
  assets: number;
  netWorth: number;
  liquidationValue: number;
  creditLimit: number;
  availableCredit: number;
  /** The dream and how far it is; null without one. */
  dream: { name: string, price: number, funds: number, missing: number } | null;
  /** Months of play, the oldest first. */
  months: IMonthSummary[];
  recent: IRecentChanges | null;
}

export interface ILoanLine {
  name: string;
  rate: number;
  instalment: number;
  monthsLeft: number;
  principal: number;
  leftToPay: number;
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
  /** One-off cards: events, purchases and offers paid from the account. */
  cards: number;
  payoffs: number;
  borrowed: number;
  sales: number;
  newInstalments: number;
  loansFinished: number;
  biggestSpending: ISpending[];
}

const RECENT_MONTHS = 3;
const SHOWN_MONTHS = 12;

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const monthOf = (entry: IHistoryEntry) => Math.ceil(entry.turn / WEEKS_PER_MONTH);

export function buildReport(player: IPlayer, rules: ICreditRules, saleShare: number): IFinancialReport {
  const incomes = monthlyIncome(player);
  const expenses = monthlyExpenses(player);
  const loans: ILoanLine[] = loansOf(player).map(loan => ({
    name: loan.name,
    rate: loan.rate!,
    instalment: Math.abs(loan.value),
    monthsLeft: loan.duration!,
    principal: loan.principal!,
    leftToPay: sum(schedule(loan.principal!, loan.rate!, Math.abs(loan.value), loan.duration!).map(p => p.payment)),
  }));
  const debt = outstandingPrincipal(player);
  const leftToPay = sum(loans.map(l => l.leftToPay));
  const instalments = monthlyInstalments(player);
  const emergencies = player.history.filter(e => e.kind === 'loan' && e.loanKind === 'emergency');

  return {
    cash: player.totalCash,
    monthlyIncomes: incomes,
    monthlyExpenses: expenses,
    monthlyBalance: incomes + expenses,
    loans,
    debt,
    leftToPay,
    monthlyInstalments: instalments,
    instalmentShare: player.job.salary > 0 ? Math.round(100 * instalments / player.job.salary) : null,
    interestPaid: interestPaid(player),
    interestAhead: leftToPay - debt,
    emergencyLoans: { count: emergencies.length, total: sum(emergencies.map(e => e.cashChange)) },
    assets: assetsValue(player),
    netWorth: netWorth(player),
    liquidationValue: liquidationValue(player, saleShare),
    creditLimit: creditLimit(player, rules),
    availableCredit: availableCredit(player, rules),
    dream: player.goal ? {
      name: player.goal.name,
      price: player.goal.price,
      funds: dreamFunds(player),
      missing: Math.max(0, player.goal.price - dreamFunds(player)),
    } : null,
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

  const changeOf = (...kinds: IHistoryEntry['kind'][]) =>
    sum(entries.filter(e => kinds.includes(e.kind)).map(e => e.cashChange));

  return {
    months: lastMonth - firstMonth + 1,
    cashChange: sum(entries.map(e => e.cashChange)),
    paydays: changeOf('payday'),
    cards: changeOf('card'),
    payoffs: changeOf('prepay', 'payoff'),
    borrowed: changeOf('loan'),
    sales: changeOf('sale'),
    newInstalments: Math.abs(sum(entries.map(e => e.instalment ?? 0))),
    loansFinished: entries.filter(e => e.kind === 'loanEnd').length,
    biggestSpending: biggestSpending(entries),
  };
}
