import { Router } from '@angular/router';

import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { JOBS_LIST } from '../models/job.model';
import { PlayerInfoPageComponent } from '../player-info-page/player-info-page.component';
import { createGame, FakeRandom, MemoryStorage, openCard, playCard, playTurns, setSalary } from '../testing/game-test-setup';
import { FEE, TV } from '../testing/test-cards';
import { GameService } from './game.service';

describe('hot-seat', () => {

  const gameFor = (count: number, storage = new MemoryStorage()) => {
    const { game } = createGame(new FakeRandom(), {}, storage);
    game.startNewGame(count, 1); // hands over every week; longer turns are tested in turn-length.spec
    for (let seat = 0; seat < count; seat++) {
      game.selectSeat(seat);
      setSalary(game, 1600);
    }
    game.selectSeat(0);
    return game;
  };

  const cash = (game: GameService) => game.players.map(p => p.totalCash);
  const turns = (game: GameService) => game.players.map(p => p.turnsPlayed);

  it('should give every player a separate character and finances', () => {
    const game = gameFor(3);
    const [first, second, third] = game.players;

    playCard(game, FEE);

    expect(new Set([first, second, third]).size).toBe(3);
    expect(first.incomes).not.toBe(second.incomes);
    expect(cash(game)).toEqual([1550, 1600, 1600]);
    expect(second.history).toEqual([]);
  });

  it('should pass the turn on after each card and come back to the first player', () => {
    const game = gameFor(3);
    const order: number[] = [];

    for (let i = 0; i < 4; i++) {
      order.push(game.currentSeat);
      playTurns(game, 1);
    }

    expect(order).toEqual([0, 1, 2, 0]);
    expect(turns(game)).toEqual([2, 1, 1]);
    expect(game.player$.value).toBe(game.players[1]);
  });

  it('should keep the turn with the same player while the card is open or refused', () => {
    const game = gameFor(2);
    openCard(game, FEE);

    game.finishTurn(DialogResultEnum.Reject);

    expect(game.currentSeat).toBe(0);
    expect(game.turnPending$.value).toBe(true);
  });

  it('should show the totals of the player whose turn it is', () => {
    const game = gameFor(2);

    playCard(game, TV); // the first player takes a loan

    expect(game.currentSeat).toBe(1);
    expect(game.totalExpenses$.value).toBe(-800);
    playTurns(game, 1);
    expect(game.totalExpenses$.value).toBe(-1139);
  });

  it('should resume the whole party, the current player and the open card', () => {
    const storage = new MemoryStorage();
    const game = gameFor(3, storage);
    playTurns(game, 4);
    game.confirmHandover();
    game.startNewTurn();

    const resumed = createGame(new FakeRandom(), {}, storage).game;

    expect(resumed.players).toEqual(game.players);
    expect(resumed.currentSeat).toBe(1);
    expect(resumed.turnPending$.value).toBe(true);
    expect(resumed.currentEvent$.value).toEqual(game.currentEvent$.value);
  });

  it('should let every player prepare a character before the first turn only', () => {
    const game = gameFor(2);

    game.selectSeat(1);
    game.chooseStartingJob(5);
    game.selectSeat(0);

    expect(game.players.map(p => p.job.id)).toEqual([1, 5]);
    expect(cash(game)).toEqual([1600, JOBS_LIST.find(j => j.id === 5)!.salary]);

    playTurns(game, 1); // now it is the second player, who has not played yet
    game.chooseStartingJob(2);
    game.selectSeat(0);

    expect(game.players[1].job.id).toBe(5);
    expect(game.currentSeat).toBe(1);
    expect(game.isPlayerNewlyCreated()).toBe(false);
  });

  it('should begin with the first player even when another one was being prepared', () => {
    const game = gameFor(3);
    game.selectSeat(2);

    game.startNewTurn();

    expect(game.currentSeat).toBe(0);
    expect(turns(game)).toEqual([1, 0, 0]);
  });

  it('should not limit the number of players in the engine', () => {
    const game = gameFor(12);

    playTurns(game, 13);

    expect(game.players.length).toBe(12);
    expect(game.currentSeat).toBe(1);
  });

  it('should not let anything happen until the next player takes the device', () => {
    const game = gameFor(2);
    playCard(game, FEE);

    expect(game.handover$.value).toEqual({ from: 0 });
    expect(game.canAct).toBe(false);
    expect(game.startNewTurn()).toBe(false);
    expect(game.borrow(500)).toBe(false);
    expect(turns(game)).toEqual([1, 0]);

    game.confirmHandover();

    expect(game.handover$.value).toBeNull();
    expect(game.startNewTurn()).toBe(true);
  });

  it('should keep waiting for the next player after a reload', () => {
    const storage = new MemoryStorage();
    const game = gameFor(2, storage);
    playCard(game, FEE);

    const resumed = createGame(new FakeRandom(), {}, storage).game;

    expect(resumed.handover$.value).toEqual({ from: 0 });
    expect(resumed.currentSeat).toBe(1);
    expect(resumed.startNewTurn()).toBe(false);
  });

  it('should not ask a single player to hand the device over', () => {
    const game = gameFor(1);

    playCard(game, FEE);

    expect(game.handover$.value).toBeNull();
  });

  [2, 4, 8].forEach(count => {
    it(`should keep ${count} players in turn for several months`, () => {
      const game = gameFor(count);

      playTurns(game, count * 12);

      expect(turns(game)).toEqual(Array(count).fill(12));
      expect(cash(game)).toEqual(Array(count).fill(1600 + 3 * 800));
    });
  });

  it('should offer one to eight players on the screen', () => {
    const game = gameFor(1);
    const page = new PlayerInfoPageComponent(game, {} as Router);
    page.ngOnInit();
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    expect(page.playerCounts).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    page.selectPlayerCount({ target: { value: '4' } });
    page.onNewGame();

    expect(game.players.length).toBe(4);
  });
});
