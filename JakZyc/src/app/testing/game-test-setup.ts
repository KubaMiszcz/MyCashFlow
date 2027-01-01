import { TestBed, TestModuleMetadata } from '@angular/core/testing';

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

export function createGame(random = new FakeRandom(), module: TestModuleMetadata = {}): { game: GameService, random: FakeRandom } {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ ...module, providers: [...module.providers ?? [], { provide: RandomService, useValue: random }] });

  return { game: TestBed.inject(GameService), random };
}
