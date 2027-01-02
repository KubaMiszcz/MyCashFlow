import { TestBed, TestModuleMetadata } from '@angular/core/testing';

import { loansOf } from '../finance/balance';
import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { IEvent } from '../models/event.model';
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

/** Repeatable pseudo-random numbers with the contract of RandomService, for long simulated games. */
export class SeededRandom {
  constructor(private state: number) { }

  next(): number {
    this.state = (this.state * 48271) % 2147483647;

    return this.state / 2147483647;
  }

  random(lower: number, upper?: number): number {
    const [a, b] = upper === undefined ? [0, lower] : [lower, upper];

    return Number.isInteger(a) && Number.isInteger(b)
      ? a + Math.floor(this.next() * (b - a + 1))
      : a + this.next() * (b - a);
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
  random: { random(lower: number, upper?: number): number } = new FakeRandom(),
  module: TestModuleMetadata = {},
  storage: Storage = new MemoryStorage(),
): { game: GameService, random: any } {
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

/** So that a test of another rule is not ended by a victory; tests of winning set their own price. */
export function dreamOutOfReach(game: GameService): void {
  game.players.forEach(player => player.goal = { ...player.goal!, price: 10000000 });
}

/**
 * Gives the player shown a round salary before the game starts; cash and costs follow from it.
 * Dreams are put out of reach.
 */
export function setSalary(game: GameService, salary: number): void {
  dreamOutOfReach(game);
  const offer = game.jobOffers[0];
  offer.salary = salary;
  game.chooseStartingJob(offer.id);
}

/** A game whose player earns `salary`: as much cash, and half of it in monthly living costs. */
export function createGameWith(salary = 1600, random?: FakeRandom, storage?: Storage): GameService {
  const { game } = createGame(random, {}, storage);
  setSalary(game, salary);

  return game;
}

/** Starts a turn and resolves it: offers are declined, mandatory events are accepted. */
export function playTurns(game: GameService, count: number): void {
  for (let turn = 0; turn < count; turn++) {
    game.confirmHandover();
    game.startNewTurn();
    game.finishTurn(game.currentEvent$.value.isRejectable ? DialogResultEnum.Reject : DialogResultEnum.Accept);
  }
}

/** Starts a turn and puts this card on the table instead of the drawn one. */
export function openCard(game: GameService, card: IEvent): void {
  game.confirmHandover();
  game.startNewTurn();
  game.currentEvent$.next({ ...card });
}

/** Starts a turn whose card is the given one and resolves it. */
export function playCard(game: GameService, card: IEvent, result = DialogResultEnum.Accept): boolean {
  openCard(game, card);

  return game.finishTurn(result);
}

export const loans = (game: GameService) => loansOf(game.player$.value);
