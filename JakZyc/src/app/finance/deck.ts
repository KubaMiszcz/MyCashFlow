import { EventTypeEnum } from '../models/constants/event-type.enum';
import { IncomeTypeEnum } from '../models/constants/income-type.enum';
import { IEventType } from '../models/event-type.model';
import { IEvent } from '../models/event.model';
import { IPlayer } from '../models/player.model';
import { drawBuyback, IBuybackRules } from './buyback';

/* Drawing the card of a turn: first one category for the turn, then one card within it. */

export type Roll = (lower: number, upper: number) => number;

const MAX_JOB_LOSS_MONTHS = 3;

export function drawCategory(types: ReadonlyArray<IEventType>, roll: Roll): EventTypeEnum {
  const total = types.reduce((sum, type) => sum + type.probabilityRate, 0);
  let hit = roll(1, total);

  return types.find(type => (hit -= type.probabilityRate) <= 0)!.type;
}

/** Rules that hold even when nothing else is left to draw. */
function isPossible(card: IEvent, player: IPlayer): boolean {
  if (card.requiresJob && player.unemployedPaydays > 0) {
    return false;
  }
  if (card.once && player.takenCards[card.id] !== undefined) {
    return false;
  }

  if (card.effect === 'contract') {
    return !player.incomes.some(i => i.relatedEventId === card.id);
  }

  return card.effect !== 'subscription'
    || !player.expenses.some(e => e.type === IncomeTypeEnum.Subscription && e.relatedEventId === card.id);
}

const isRested = (card: IEvent, player: IPlayer) =>
  player.takenCards[card.id] === undefined || player.turnsPlayed - player.takenCards[card.id] >= (card.cooldown ?? 0);

/** Not on the table lately, whether or not it was taken. */
const isFresh = (card: IEvent, player: IPlayer, gap: number) =>
  player.seenCards[card.id] === undefined || player.turnsPlayed - player.seenCards[card.id] >= gap;

/**
 * The cards a category can show now. Preferred: rested after use and not seen for `repeatGap` turns;
 * when that leaves nothing, the gap and then the rest after use give way.
 */
export function eligibleCards(
  catalog: ReadonlyArray<IEvent>, type: EventTypeEnum, player: IPlayer, repeatGap = 0): IEvent[] {
  const possible = catalog.filter(card => card.type === type && isPossible(card, player));
  const rested = possible.filter(card => isRested(card, player));
  const fresh = rested.filter(card => isFresh(card, player, repeatGap));
  if (fresh.length) {
    return fresh;
  }

  return rested.length ? rested : possible.filter(card => card.effect !== 'jobLoss');
}

/** A value between the two ends, in steps of 10 counted from the first. */
const drawBetween = ([from, to]: [number, number], roll: Roll) =>
  from + Math.sign(to - from) * roll(0, Math.floor(Math.abs(to - from) / 10)) * 10;

/** Fills in the amounts that differ from one time to the next, so that the player can read them. */
function drawAmounts(card: IEvent, player: IPlayer, roll: Roll): void {
  if (card.range) {
    card.value = drawBetween(card.range, roll);
  }
  if (card.salaryPercent) {
    const percent = roll(card.salaryPercent[0], card.salaryPercent[1]);
    card.value = Math.sign(card.value) * Math.round(player.job.salary * percent / 1000) * 10;
  }
  if (card.monthlyRange) {
    card.monthlyProfit = drawBetween(card.monthlyRange, roll);
  }
  if (card.effect === 'jobLoss') {
    card.months = roll(1, MAX_JOB_LOSS_MONTHS);
  }
}

export interface IDrawRules {
  /** Turns during which a card that was shown is not shown again, while there are others. */
  repeatGap: number;
  buyback?: IBuybackRules;
}

/** Returns a copy of the card with its amounts drawn; an event may turn out to be an offer to buy. */
export function drawCard(catalog: ReadonlyArray<IEvent>, types: ReadonlyArray<IEventType>, player: IPlayer,
  roll: Roll, rules: IDrawRules = { repeatGap: 0 }): IEvent {
  const type = drawCategory(types, roll);
  if (type === EventTypeEnum.Event && rules.buyback) {
    const offer = drawBuyback(catalog, player, rules.buyback, roll);
    if (offer) {
      return offer;
    }
  }
  const cards = eligibleCards(catalog, type, player, rules.repeatGap);
  const quiet = catalog.find(card => card.type === EventTypeEnum.Quiet)!;
  if (type === EventTypeEnum.Quiet || !cards.length) {
    return { ...quiet };
  }

  let hit = roll(1, cards.reduce((sum, card) => sum + (card.weight ?? 1), 0));
  const card = { ...cards.find(c => (hit -= c.weight ?? 1) <= 0)! };
  drawAmounts(card, player, roll);

  return card;
}
