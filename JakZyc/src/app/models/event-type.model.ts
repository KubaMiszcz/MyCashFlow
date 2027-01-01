import { deepFreeze } from './deep-freeze';
import { EventTypeEnum } from './constants/event-type.enum';

export interface IEventType {
  name: string;
  type: EventTypeEnum;
  /** Share of the turns, in percent; the shares add up to 100. */
  probabilityRate: number;
}

/** One category is drawn per turn, whatever the number of cards in it. */
export const EVENT_TYPES_LIST: ReadonlyArray<Readonly<IEventType>> = deepFreeze<IEventType[]>([
  { name: 'Mały Hajs', type: EventTypeEnum.SmallDeal, probabilityRate: 15 },
  { name: 'Duży Hajs', type: EventTypeEnum.BigDeal, probabilityRate: 10 },
  { name: 'Zdarzenie', type: EventTypeEnum.Event, probabilityRate: 35 },
  { name: 'Zakupki', type: EventTypeEnum.Purchase, probabilityRate: 15 },
  { name: 'Spokojny tydzień', type: EventTypeEnum.Quiet, probabilityRate: 25 },
]);
