import { TestBed, TestModuleMetadata } from '@angular/core/testing';

import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { ALL_EVENTS_LIST } from '../models/event.model';
import { GameService } from '../services/game.service';
import { RandomService } from '../services/random.service';
import { GAME_STORAGE } from '../services/save.service';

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

/** Local storage that lives only as long as the test keeps it; pass it again to "reload" a game. */
export class MemoryStorage implements Storage {
  private items = new Map<string, string>();

  get length() { return this.items.size; }
  clear(): void { this.items.clear(); }
  getItem(key: string): string | null { return this.items.get(key) ?? null; }
  key(index: number): string | null { return Array.from(this.items.keys())[index] ?? null; }
  removeItem(key: string): void { this.items.delete(key); }
  setItem(key: string, value: string): void { this.items.set(key, value); }
}

export function createGame(
  random = new FakeRandom(),
  module: TestModuleMetadata = {},
  storage: Storage = new MemoryStorage(),
): { game: GameService, random: FakeRandom } {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    ...module,
    providers: [
      ...module.providers ?? [],
      { provide: RandomService, useValue: random },
      { provide: GAME_STORAGE, useValue: storage },
    ],
  });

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
