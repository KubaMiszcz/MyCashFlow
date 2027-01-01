import { IEvent } from './event.model';
import { IJob } from './job.model';
import { IPlayer } from './player.model';

/** Raise it whenever the saved shape changes, and decide what happens to older saves. */
export const SAVE_VERSION = 1;

export interface ISeat {
  player: IPlayer;
  jobOffers: IJob[];
}

export interface ISaveGame {
  version: number;
  /** Counts writes, so that a stale window does not overwrite newer progress. */
  revision: number;
  seats: ISeat[];
  currentSeat: number;
  /** The card of the open turn; only the current player can have one. */
  currentEvent: IEvent;
  turnPending: boolean;
}

const isObject = (value: any): boolean => typeof value === 'object' && value !== null && !Array.isArray(value);
const isNumber = (value: any): boolean => typeof value === 'number' && Number.isFinite(value);

const isItemList = (list: any): boolean => Array.isArray(list)
  && list.every(item => isObject(item) && typeof item.name === 'string' && isNumber(item.value));

const isPlayer = (p: any): boolean => isObject(p)
  && typeof p.name === 'string'
  && isObject(p.job) && isNumber(p.job.salary)
  && isNumber(p.totalCash)
  && isObject(p.age) && isNumber(p.age.year) && isNumber(p.age.month) && isNumber(p.age.day)
  && isItemList(p.incomes) && isItemList(p.expenses) && isItemList(p.assets)
  && isNumber(p.loansTaken) && isNumber(p.birthYear) && isNumber(p.turnsPlayed)
  && Array.isArray(p.history);

/** Checks the shape the engine relies on; anything else is treated as a damaged save. */
export function isSaveGame(save: any): save is ISaveGame {
  return isObject(save)
    && isNumber(save.revision)
    && Array.isArray(save.seats) && save.seats.length > 0
    && save.seats.every((seat: any) => isObject(seat) && isPlayer(seat.player) && Array.isArray(seat.jobOffers))
    && Number.isInteger(save.currentSeat) && save.currentSeat >= 0 && save.currentSeat < save.seats.length
    && typeof save.turnPending === 'boolean'
    && isObject(save.currentEvent)
    && (!save.turnPending || (typeof save.currentEvent.name === 'string' && isNumber(save.currentEvent.value)));
}
