import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { ALL_EVENTS_LIST } from '../models/event.model';
import { createGame, FakeRandom, MemoryStorage, playCard, playTurns } from '../testing/game-test-setup';
import { GameService } from './game.service';
import { SAVE_KEY } from './save.service';

const TV = 51;

describe('saving and resuming', () => {

  const open = (storage: Storage, random = new FakeRandom()) => createGame(random, {}, storage).game;
  const state = (game: GameService) => JSON.parse(JSON.stringify(
    [game.player$.value, game.jobOffers, game.turnPending$.value, game.totalIncomes$.value, game.totalExpenses$.value]));

  it('should resume the same character and finances after a reload', () => {
    const storage = new MemoryStorage();
    const first = open(storage);
    first.chooseStartingJob(5);
    playCard(first, TV);
    playTurns(first, 6);

    const random = new FakeRandom();
    random.enqueue(5, 4, 1.2, 45, 2); // would create a different character
    const resumed = open(storage, random);

    expect(state(resumed)).toEqual(state(first));
  });

  it('should keep the open card, without paying or drawing again', () => {
    const storage = new MemoryStorage();
    const first = open(storage);
    playTurns(first, 3);
    first.startNewTurn(); // payday, card stays open

    const resumed = open(storage);

    expect(resumed.turnPending$.value).toBeTrue();
    expect(resumed.currentEvent$.value).toEqual(first.currentEvent$.value);
    expect(resumed.player$.value.totalCash).toBe(2400);
    expect(resumed.startNewTurn()).toBeFalse();
    expect(resumed.player$.value.totalCash).toBe(2400);
  });

  it('should not let a reload skip a mandatory card', () => {
    const storage = new MemoryStorage();
    const first = open(storage);
    first.startNewTurn();
    first.currentEvent$.next({ ...ALL_EVENTS_LIST.find(e => e.id === 27)! });
    first.updatePlayerInfo(first.player$.value); // any save point

    const resumed = open(storage);

    expect(resumed.finishTurn(DialogResultEnum.Reject)).toBeFalse();
    expect(resumed.finishTurn(DialogResultEnum.Accept)).toBeTrue();
    expect(resumed.player$.value.totalCash).toBe(1550);
    expect(open(storage).player$.value.totalCash).toBe(1550);
  });

  ['{ not json', '{"version":1}', '{"version":1,"revision":3,"seats":[{}]}'].forEach(text => {
    it(`should leave a damaged save alone and say so: ${text}`, () => {
      const storage = new MemoryStorage();
      storage.setItem(SAVE_KEY, text);

      const game = open(storage);
      playTurns(game, 2);

      expect(game.saveProblem$.value).toBe('damaged');
      expect(storage.getItem(SAVE_KEY)).toBe(text);
    });
  });

  it('should leave a save made by a newer version alone', () => {
    const storage = new MemoryStorage();
    const text = '{"version":99}';
    storage.setItem(SAVE_KEY, text);

    const game = open(storage);
    playTurns(game, 2);

    expect(game.saveProblem$.value).toBe('newer');
    expect(storage.getItem(SAVE_KEY)).toBe(text);
  });

  it('should replace a damaged save once a new game is asked for', () => {
    const storage = new MemoryStorage();
    storage.setItem(SAVE_KEY, '{ not json');
    const game = open(storage);

    game.startNewGame();

    expect(game.saveProblem$.value).toBeNull();
    expect(state(open(storage))).toEqual(state(game));
  });

  it('should stay playable when the storage refuses access', () => {
    const broken = new MemoryStorage();
    broken.getItem = () => { throw new Error('SecurityError'); };

    const game = open(broken);
    playTurns(game, 4);

    expect(game.saveProblem$.value).toBe('unavailable');
    expect(game.player$.value.totalCash).toBe(2400);
  });

  it('should report a failed write and keep the last good save', () => {
    const storage = new MemoryStorage();
    const game = open(storage);
    const saved = storage.getItem(SAVE_KEY);
    storage.setItem = () => { throw new Error('QuotaExceededError'); };

    playTurns(game, 1);

    expect(game.saveProblem$.value).toBe('failed');
    expect(storage.getItem(SAVE_KEY)).toBe(saved);
  });

  it('should not let a second, stale window overwrite newer progress', () => {
    const storage = new MemoryStorage();
    const first = open(storage);
    const stale = open(storage);
    playTurns(first, 4);
    const saved = storage.getItem(SAVE_KEY);

    playTurns(stale, 1);

    expect(stale.saveProblem$.value).toBe('conflict');
    expect(storage.getItem(SAVE_KEY)).toBe(saved);
  });

  it('should stay readable when the job changes while the age field is empty', () => {
    const storage = new MemoryStorage();
    const game = open(storage);
    game.player$.value.age.year = null as unknown as number;

    game.chooseStartingJob(5);
    const resumed = open(storage);

    expect(resumed.saveProblem$.value).toBeNull();
    expect(resumed.player$.value.age.year).toBe(20);
  });

  it('should start a clean game on request', () => {
    const storage = new MemoryStorage();
    const game = open(storage);
    playCard(game, TV);
    game.startNewTurn();

    game.startNewGame();

    const player = open(storage).player$.value;
    expect(player.turnsPlayed).toBe(0);
    expect(player.history).toEqual([]);
    expect(player.assets).toEqual([]);
    expect(game.turnPending$.value).toBeFalse();
    expect(game.totalExpenses$.value).toBe(-800);
  });

  it('should record the operations that actually happened', () => {
    const game = open(new MemoryStorage());
    playCard(game, TV); // a loan
    playCard(game, 1, DialogResultEnum.Reject);
    playTurns(game, 2); // the second one is a payday
    game.player$.value.totalCash = 5000;
    game.payOffLoan(1);

    const history = game.player$.value.history.filter(e => e.kind !== 'card' || e.label !== 'Szkolenie1');

    expect(history).toEqual([
      { turn: 1, kind: 'card', label: 'Tv', accepted: true, cashChange: 0, cashAfter: 1600, instalment: -92 },
      { turn: 2, kind: 'card', label: 'Dzialka RODOS', accepted: false, cashChange: 0, cashAfter: 1600 },
      { turn: 4, kind: 'payday', label: 'Wypłata i opłaty', incomes: 1600, expenses: -892, cashChange: 708, cashAfter: 2308 },
      { turn: 4, kind: 'payoff', label: 'Kredyt na 1100 za Tv (11mcy)', cashChange: -1012, cashAfter: 3988 },
    ]);
  });
});
