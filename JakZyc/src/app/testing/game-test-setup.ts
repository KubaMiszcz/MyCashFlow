import { TestBed } from '@angular/core/testing';

import { ALL_EVENTS_LIST } from '../models/event.model';
import { JOBS_LIST } from '../models/job.model';
import { INITIAL_PLAYER } from '../models/player.model';
import { GameService } from '../services/game.service';
import { RandomService } from '../services/random.service';

/** Returns queued values first, then always the lowest possible roll. */
export class FakeRandom {
  private queue: number[] = [];

  enqueue(...values: number[]): void {
    this.queue.push(...values);
  }

  random(lower: number, upper?: number): number {
    const next = this.queue.shift();
    if (next !== undefined) {
      return next;
    }

    return upper === undefined ? 0 : lower;
  }
}

const jobSalaries = JOBS_LIST.map(job => job.salary);
const eventAmounts = ALL_EVENTS_LIST.map(({ value, monthlyProfit }) => ({ value, monthlyProfit }));

/**
 * The game currently mutates these shared objects (to be fixed in E1.3.2),
 * so they have to be restored for tests not to depend on each other.
 */
function restoreSharedState(): void {
  INITIAL_PLAYER.incomes = [];
  INITIAL_PLAYER.expenses = [];
  INITIAL_PLAYER.assets = [];
  JOBS_LIST.forEach((job, i) => job.salary = jobSalaries[i]);
  ALL_EVENTS_LIST.forEach((event, i) => Object.assign(event, eventAmounts[i]));
}

export function createGame(random = new FakeRandom()): { game: GameService, random: FakeRandom } {
  restoreSharedState();
  TestBed.configureTestingModule({ providers: [{ provide: RandomService, useValue: random }] });

  return { game: TestBed.inject(GameService), random };
}
