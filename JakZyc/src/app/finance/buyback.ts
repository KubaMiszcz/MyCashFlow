import { EventTypeEnum } from '../models/constants/event-type.enum';
import { AssetKind, BUYBACK_EVENT_ID, IEvent } from '../models/event.model';
import { IPlayer } from '../models/player.model';
import { Roll } from './deck';

/* Now and then somebody wants to buy one of the player's things. One mechanism for every kind of thing. */

export interface IBuybackRules {
  /** Chance, in percent, that a drawn event is such an offer, when there is something to buy. */
  chancePercent: number;
  /** Offered share of the item's value, in percent; each is equally likely. */
  shares: number[];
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
 * An offer for one of the things, or null when this event is not one. The price is settled here and
 * travels with the card, so it is never drawn again.
 */
export function drawBuyback(
  catalog: ReadonlyArray<IEvent>, player: IPlayer, rules: IBuybackRules, roll: Roll): IEvent | null {
  const items = itemsToBuy(player);
  if (!items.length || roll(1, 100) <= 100 - rules.chancePercent) {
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
