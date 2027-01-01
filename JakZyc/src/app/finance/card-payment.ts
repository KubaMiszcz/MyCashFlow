import { EventTypeEnum } from '../models/constants/event-type.enum';
import { IEvent } from '../models/event.model';
import { IPlayer } from '../models/player.model';
import { ICreditRules } from '../services/game-settings.service';
import { availableCredit } from './balance';

/** How a card would be paid for if it were accepted now. */
export interface ICardPlan {
  /** What the card costs; 0 when it costs nothing or brings money. */
  cost: number;
  /** Taken from the account; may leave it below zero for a mandatory card. */
  fromCash: number;
  /** Borrowed from the bank as a purchase loan. */
  loan: number;
  /** False only for an offer that cannot be paid for. */
  possible: boolean;
}

export function costOf(card: IEvent): number {
  return card.type === EventTypeEnum.Event ? Math.max(0, -card.value) : Math.max(0, card.value);
}

export function planPayment(player: IPlayer, card: IEvent, rules: ICreditRules): ICardPlan {
  const cost = costOf(card);
  const cash = Math.max(0, player.totalCash);
  const plan = (loan: number, possible = true): ICardPlan => ({ cost, fromCash: cost - loan, loan, possible });

  if (!cost) {
    return plan(0);
  }
  if (card.cashOnly) {
    return plan(0, player.totalCash >= cost);
  }
  // one-off expenses of life are paid from the account; the monthly settlement deals with a shortfall
  if (card.type === EventTypeEnum.Event && !card.isRejectable) {
    return plan(0);
  }

  const available = availableCredit(player, rules);
  if (card.onCredit && !card.isRejectable) {
    return plan(Math.min(cost, available));
  }

  const shortfall = Math.max(0, cost - cash);
  if (card.isRejectable) {
    return shortfall <= available ? plan(shortfall) : plan(0, false);
  }

  return plan(Math.min(shortfall, available));
}
