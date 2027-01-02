import { EventTypeEnum } from '../models/constants/event-type.enum';
import { AssetKind, BUYBACK_EVENT_ID, IEvent } from '../models/event.model';
import { IPlayer } from '../models/player.model';
import { Roll } from './deck';

/*
 * Now and then somebody wants to buy one of the player's things. One mechanism for every kind of thing.
 * When this happens is planned once a year; what is wanted, and for how much, is settled on the day.
 */

const MONTHS_IN_YEAR = 12;
export const WEEKS_IN_MONTH = 4;

export interface IBuybackRules {
  /**
   * A year has one offer for certain. Two more draws may add one each; the chances are in percent, and
   * the second draw depends on how the first went.
   */
  extraOfferChance: { first: number, afterSuccess: number, afterMiss: number };
  /** Offered share of the item's value, in percent; each is equally likely. */
  shares: number[];
}

export function drawOfferCount(rules: IBuybackRules, roll: Roll): number {
  const chance = rules.extraOfferChance;
  const first = roll(1, 100) <= chance.first;
  const second = roll(1, 100) <= (first ? chance.afterSuccess : chance.afterMiss);

  return 1 + Number(first) + Number(second);
}

/**
 * The weeks of a year (0..47) with a planned offer: different months, each as likely as any other, and
 * one of the four weeks in each.
 */
export function drawOfferWeeks(rules: IBuybackRules, roll: Roll): number[] {
  const months = Array.from({ length: MONTHS_IN_YEAR }, (_, month) => month);
  const weeks = Array.from({ length: drawOfferCount(rules, roll) }, () => {
    const [month] = months.splice(roll(0, months.length - 1), 1);

    return month * WEEKS_IN_MONTH + roll(0, WEEKS_IN_MONTH - 1);
  });

  return weeks.sort((a, b) => a - b);
}

/**
 * Which planned week comes up now: one of this month that has been reached. An offer that could not be
 * shown in its own week waits for the next one of the same month, and is gone with the month.
 */
export function dueOffer(weeks: number[], week: number): number | undefined {
  const month = Math.floor(week / WEEKS_IN_MONTH);

  return weeks.find(planned => Math.floor(planned / WEEKS_IN_MONTH) === month && planned <= week);
}

/** How the buyer is introduced. */
const STORIES: Record<AssetKind | 'other', string> = {
  vehicle: 'Miłośnik pojazdów szuka właśnie takiego egzemplarza.',
  art: 'Kupiec z galerii zwrócił na to uwagę.',
  collectible: 'Kolekcjoner od dawna poluje na coś takiego.',
  electronics: 'Ktoś pilnie potrzebuje właśnie takiego sprzętu.',
  property: 'Zgłosił się nabywca, któremu zależy na tym miejscu.',
  instrument: 'Muzyk szuka dokładnie takiego instrumentu.',
  equipment: 'Ktoś chce przejąć ten sprzęt i działać na własną rękę.',
  home: 'Znajomi znajomych urządzają mieszkanie i chętnie to odkupią.',
  other: 'Trafił się chętny, który chce to od Ciebie kupić.',
};

export const itemsToBuy = (player: IPlayer) => player.assets.filter(a => !a.unsellable && a.assetId !== undefined);

/**
 * An offer for one of the things, or null when there is nothing to buy. The price is settled here and
 * travels with the card, so it is never drawn again.
 */
export function drawBuyback(
  catalog: ReadonlyArray<IEvent>, player: IPlayer, rules: IBuybackRules, roll: Roll): IEvent | null {
  const items = itemsToBuy(player);
  if (!items.length) {
    return null;
  }

  const item = items[roll(0, items.length - 1)];
  const share = rules.shares[roll(0, rules.shares.length - 1)];
  const kind = catalog.find(card => card.id === item.relatedEventId)?.kind;

  return {
    id: BUYBACK_EVENT_ID,
    name: item.name,
    description: `Oferta odkupu. ${STORIES[kind ?? 'other']}`,
    type: EventTypeEnum.Event,
    value: Math.round(item.value * share / 100),
    isRejectable: true,
    effect: 'buyback',
    assetId: item.assetId,
    assetValue: item.value,
    paid: item.paid,
  };
}
