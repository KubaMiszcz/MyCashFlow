import { IAge } from './age.model';
import { IGameGoal } from './goal.model';
import { IHistoryEntry } from './history.model';
import { IIncome } from './income.model';
import { IJob } from './job.model';
export interface IPlayer {
  name: string;
  job: IJob;
  totalCash: number;
  age: IAge;
  image?: string;
  incomes: IIncome[];
  expenses: IIncome[];
  assets: IIncome[];
  goal?: IGameGoal;
  /** Number of loan contracts signed so far; the last one has this id. */
  loansTaken: number;
  /** Fixes the calendar: the displayed year is `birthYear + age.year`. */
  birthYear: number;
  turnsPlayed: number;
  history: IHistoryEntry[];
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
    birthYear: 0,
    turnsPlayed: 0,
    history: [],
  };
}
