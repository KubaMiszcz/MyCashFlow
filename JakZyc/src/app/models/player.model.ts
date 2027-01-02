import { IAge } from './age.model';
import { IGameGoal } from './goal.model';
import { IHistoryEntry } from './history.model';
import { IIncome } from './income.model';
import { IJob } from './job.model';

export interface IAppraisal {
  name: string;
  paid: number;
  value: number;
}

/** The weeks of one game year (0..47) in which somebody may come to buy. Never shown to the player. */
export interface IBuybackPlan {
  year: number;
  /** Still to come. */
  weeks: number[];
}

export type PlayerStatus = 'playing' | 'won' | 'bankrupt';

export interface IPlayer {
  name: string;
  job: IJob;
  totalCash: number;
  age: IAge;
  image?: string;
  incomes: IIncome[];
  /** Living costs, upkeep, subscriptions and loan instalments; all negative. */
  expenses: IIncome[];
  assets: IIncome[];
  goal?: IGameGoal;
  /** Number of loan contracts signed so far; the last one has this id. */
  loansTaken: number;
  /** Number of items acquired so far; the last one has this id. */
  assetsAcquired: number;
  /** Fixes the calendar: the displayed year is `birthYear + age.year`. */
  birthYear: number;
  turnsPlayed: number;
  history: IHistoryEntry[];
  status: PlayerStatus;
  /** Paydays still to pass without a salary. */
  unemployedPaydays: number;
  /** A settlement left the account below zero; something has to be sold before the next week. */
  insolvent: boolean;
  /** Turn in which each card last took effect, by card id. */
  takenCards: { [id: number]: number };
  /** Turn in which each card was last shown, by card id. */
  seenCards: { [id: number]: number };
  /** What the thing bought or received this week turned out to be worth; gone with the next week. */
  appraisal?: IAppraisal | null;
  /** Made at the first turn of each year. */
  buybackPlan?: IBuybackPlan;
}


/** A blank player. Every call returns new objects, so players never share state. */
export function createEmptyPlayer(): IPlayer {
  return {
    name: '',
    job: { id: 0, name: '', salary: 0 },
    totalCash: 0,
    age: { year: 20, month: 0, day: 1 },
    incomes: [],
    expenses: [],
    assets: [],
    loansTaken: 0,
    assetsAcquired: 0,
    birthYear: 0,
    turnsPlayed: 0,
    history: [],
    status: 'playing',
    unemployedPaydays: 0,
    insolvent: false,
    takenCards: {},
    seenCards: {},
  };
}
