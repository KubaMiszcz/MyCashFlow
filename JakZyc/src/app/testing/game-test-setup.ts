import { TestBed, TestModuleMetadata } from '@angular/core/testing';

import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { ALL_EVENTS_LIST } from '../models/event.model';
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

/** Starts a turn and resolves it: offers are declined, mandatory events are accepted. */
export function playTurns(game: GameService, count: number): void {
  for (let turn = 0; turn < count; turn++) {
    game.startNewTurn();
    game.finishTurn(game.currentEvent$.value.isRejectable ? DialogResultEnum.Reject : DialogResultEnum.Accept);
  }
}

/** Starts a turn whose card is the given catalog entry and resolves it. */
export function playCard(game: GameService, eventId: number, result = DialogResultEnum.Accept): void {
  game.startNewTurn();
  game.currentEvent$.next({ ...ALL_EVENTS_LIST.find(e => e.id === eventId)! });
  game.finishTurn(result);
}
