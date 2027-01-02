import { EventTypeEnum } from '../models/constants/event-type.enum';
import { IncomeTypeEnum } from '../models/constants/income-type.enum';
import { IEventType } from '../models/event-type.model';
import { IEvent } from '../models/event.model';
import { IPlayer } from '../models/player.model';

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

  return card.effect !== 'subscription'
    || !player.expenses.some(e => e.type === IncomeTypeEnum.Subscription && e.relatedEventId === card.id);
}

const isRested = (card: IEvent, player: IPlayer) =>
  player.takenCards[card.id] === undefined || player.turnsPlayed - player.takenCards[card.id] >= (card.cooldown ?? 0);

export function eligibleCards(catalog: ReadonlyArray<IEvent>, type: EventTypeEnum, player: IPlayer): IEvent[] {
  const possible = catalog.filter(card => card.type === type && isPossible(card, player));
  const rested = possible.filter(card => isRested(card, player));

  return rested.length ? rested : possible.filter(card => card.effect !== 'jobLoss');
}

/** Returns a copy of the card; a job loss also gets its length here, so that the player can read it. */
export function drawCard(
  catalog: ReadonlyArray<IEvent>, types: ReadonlyArray<IEventType>, player: IPlayer, roll: Roll): IEvent {
  const type = drawCategory(types, roll);
  const cards = eligibleCards(catalog, type, player);
  const quiet = catalog.find(card => card.type === EventTypeEnum.Quiet)!;
  if (type === EventTypeEnum.Quiet || !cards.length) {
    return { ...quiet };
  }

  let hit = roll(1, cards.reduce((sum, card) => sum + (card.weight ?? 1), 0));
  const card = { ...cards.find(c => (hit -= c.weight ?? 1) <= 0)! };
  if (card.effect === 'jobLoss') {
    card.months = roll(1, MAX_JOB_LOSS_MONTHS);
  }

  return card;
}
