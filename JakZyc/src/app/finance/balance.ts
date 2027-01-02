import { IncomeTypeEnum } from '../models/constants/income-type.enum';
import { SALARY_EVENT_ID } from '../models/event.model';
import { IIncome } from '../models/income.model';
import { IPlayer } from '../models/player.model';
import { ICreditRules } from '../services/game-settings.service';

/* What a player's money looks like right now. Nothing here changes anything. */

const sum = (items: IIncome[], amount = (item: IIncome) => item.value) =>
  items.reduce((total, item) => total + amount(item), 0);

export const loansOf = (player: IPlayer) => player.expenses.filter(e => e.type === IncomeTypeEnum.Loan);

export const outstandingPrincipal = (player: IPlayer) => sum(loansOf(player), loan => loan.principal ?? 0);

/** What comes in at the next payday; nothing from the job while unemployed. */
export const monthlyIncome = (player: IPlayer) =>
  sum(player.incomes.filter(i => player.unemployedPaydays === 0 || i.relatedEventId !== SALARY_EVENT_ID));

/** Negative, like the expenses themselves. */
export const monthlyExpenses = (player: IPlayer) => sum(player.expenses);

export const monthlyInstalments = (player: IPlayer) => sum(loansOf(player), loan => -loan.value);

/**
 * The income the credit limit is based on: the usual salary (also during a short unemployment, a
 * deliberate simplification) and the other lasting monthly incomes. One-off receipts and incomes for
 * a while do not count.
 */
export const regularIncome = (player: IPlayer) => player.job.salary
  + sum(player.incomes.filter(i => i.relatedEventId !== SALARY_EVENT_ID && i.duration === undefined));

export const assetsValue = (player: IPlayer) => sum(player.assets.filter(a => !a.unsellable));

export const saleValue = (asset: IIncome, saleShare: number) => Math.round(asset.value * saleShare);

export const saleValueOfAll = (player: IPlayer, saleShare: number) =>
  player.assets.filter(a => !a.unsellable).reduce((total, a) => total + saleValue(a, saleShare), 0);

export const creditLimit = (player: IPlayer, rules: ICreditRules) =>
  rules.incomeMultiplier * regularIncome(player) + Math.round(rules.assetShare * assetsValue(player));

export const availableCredit = (player: IPlayer, rules: ICreditRules) =>
  Math.max(0, creditLimit(player, rules) - outstandingPrincipal(player));

/** Cash and everything owned, less the capital owed. */
export const netWorth = (player: IPlayer) => player.totalCash + assetsValue(player) - outstandingPrincipal(player);

/**
 * What counts towards the dream: the money on the account less the capital still owed, so that borrowed
 * money brings it no closer. Future interest is not taken off, and owned things count only once sold.
 */
export const dreamFunds = (player: IPlayer) => player.totalCash - outstandingPrincipal(player);

/** What a thing brings (above zero) or costs (below) every month. */
export const assetFlow = (player: IPlayer, assetId: number) => [...player.incomes, ...player.expenses]
  .filter(item => item.assetId === assetId)
  .reduce((total, item) => total + item.value, 0);

/** What would be left after selling everything and repaying the loans. */
export const liquidationValue = (player: IPlayer, saleShare: number) =>
  player.totalCash + saleValueOfAll(player, saleShare) - outstandingPrincipal(player);
