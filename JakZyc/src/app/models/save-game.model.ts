import { IEvent } from './event.model';
import { IJob } from './job.model';
import { IPlayer } from './player.model';

/** Raise it whenever the saved shape changes, and teach `save-migration.ts` to read the older one. */
export const SAVE_VERSION = 4;

export interface ISeat {
  player: IPlayer;
  jobOffers: IJob[];
}

/** The device is on its way from one player to the next; nothing may be done until it is taken. */
export interface IHandover {
  from: number;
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
  handover: IHandover | null;
  /** Weeks a player keeps the device; 1 in games saved before 0.2.8, which changed hands weekly. */
  turnLength: number;
  /** Weeks already begun by the current player in this turn. */
  turnWeeks: number;
}

const isObject = (value: any): boolean => typeof value === 'object' && value !== null && !Array.isArray(value);
const isNumber = (value: any): boolean => typeof value === 'number' && Number.isFinite(value);

const isItemList = (list: any): boolean => Array.isArray(list)
  && list.every(item => isObject(item) && typeof item.name === 'string' && isNumber(item.value));

/** What saves of every version contain. */
const isBasicPlayer = (p: any): boolean => isObject(p)
  && typeof p.name === 'string'
  && isObject(p.job) && isNumber(p.job.salary)
  && isNumber(p.totalCash)
  && isObject(p.age) && isNumber(p.age.year) && isNumber(p.age.month) && isNumber(p.age.day)
  && isItemList(p.incomes) && isItemList(p.expenses) && isItemList(p.assets)
  && isNumber(p.loansTaken) && isNumber(p.birthYear) && isNumber(p.turnsPlayed)
  && Array.isArray(p.history);

const isPlayer = (p: any): boolean => isBasicPlayer(p)
  && ['playing', 'won', 'bankrupt'].includes(p.status)
  && isNumber(p.assetsAcquired) && isNumber(p.unemployedPaydays)
  && typeof p.insolvent === 'boolean' && isObject(p.takenCards) && isObject(p.seenCards)
  && (p.buybackPlan === undefined || (isObject(p.buybackPlan) && isNumber(p.buybackPlan.year)
    && Array.isArray(p.buybackPlan.weeks) && p.buybackPlan.weeks.every(isNumber)))
  && p.expenses.every((e: any) => e.type !== 'Kredyt' || (isNumber(e.principal) && isNumber(e.rate) && isNumber(e.duration)));

/** The parts of a save that did not change between versions. */
export function isBasicSaveGame(save: any, checkPlayer = isBasicPlayer): boolean {
  return isObject(save)
    && isNumber(save.revision)
    && Array.isArray(save.seats) && save.seats.length > 0
    && save.seats.every((seat: any) => isObject(seat) && checkPlayer(seat.player) && Array.isArray(seat.jobOffers))
    && Number.isInteger(save.currentSeat) && save.currentSeat >= 0 && save.currentSeat < save.seats.length
    && typeof save.turnPending === 'boolean'
    && isObject(save.currentEvent)
    && (!save.turnPending || (typeof save.currentEvent.name === 'string' && isNumber(save.currentEvent.value)));
}

/** Checks the shape the engine relies on; anything else is treated as a damaged save. */
export function isSaveGame(save: any): save is ISaveGame {
  return isBasicSaveGame(save, isPlayer)
    && Number.isInteger(save.turnLength) && save.turnLength >= 1
    && Number.isInteger(save.turnWeeks) && save.turnWeeks >= 0;
}
