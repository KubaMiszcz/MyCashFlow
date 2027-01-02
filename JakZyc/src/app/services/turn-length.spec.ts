import saveFrom027 from '../testing/fixtures/save-v3-0.2.7.json';
import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import {
  createGame, FakeRandom, MemoryStorage, openCard, playCard, playTurns, setSalary,
} from '../testing/game-test-setup';
import { FEE, GIFT, WINDFALL } from '../testing/test-cards';
import { SAVE_KEY } from './save.service';
import { GameService } from './game.service';

describe('turns of several weeks', () => {
  const gameFor = (count: number, weeks?: number, storage = new MemoryStorage()) => {
    const { game } = createGame(new FakeRandom(), {}, storage);
    game.startNewGame(count, weeks);
    for (let seat = 0; seat < count; seat++) {
      game.selectSeat(seat);
      setSalary(game, 1600);
    }
    game.selectSeat(0);

    return game;
  };
  const played = (game: GameService) => game.players.map(p => p.turnsPlayed);

  it('should last a year unless chosen otherwise', () => {
    expect(gameFor(2).turnLength).toBe(48);
  });

  [4, 12, 48].forEach(weeks => {
    it(`should hand over after exactly ${weeks} weeks, and back again`, () => {
      const game = gameFor(3, weeks);

      playTurns(game, weeks - 1);
      expect(game.currentSeat).toBe(0);
      expect(game.handover$.value).toBeNull();
      expect(game.weeksLeftInTurn).toBe(1);

      openCard(game, FEE);
      expect(game.weeksLeftInTurn).toBe(1);
      expect(game.handover$.value).toBeNull();
      game.finishTurn(DialogResultEnum.Accept);

      expect(game.handover$.value).toEqual({ from: 0 });
      expect(game.currentSeat).toBe(1);
      expect(game.weeksLeftInTurn).toBe(weeks);
      expect(played(game)).toEqual([weeks, 0, 0]);

      playTurns(game, 2 * weeks);
      expect(game.currentSeat).toBe(0);
      expect(played(game)).toEqual([weeks, weeks, weeks]);
    });
  });

  it('should move time and money only for the player whose turn it is', () => {
    const game = gameFor(2, 48);
    const waiting = JSON.stringify(game.players[1]);

    playTurns(game, 48);

    const [first, second] = game.players;
    expect(JSON.stringify(second)).toBe(waiting);
    // a full year: twelve paydays, and the calendar is at the first week of the next one
    expect(first.history.filter(h => h.kind === 'payday').length).toBe(12);
    expect([first.age.month, first.age.day]).toEqual([0, 1]);
    expect(first.turnsPlayed).toBe(48);
    expect(first.totalCash).not.toBe(second.totalCash);
  });

  it('should keep the place in the turn through a reload', () => {
    const storage = new MemoryStorage();
    const game = gameFor(2, 12, storage);
    playTurns(game, 5);
    openCard(game, FEE);
    game.updatePlayerInfo(game.player$.value);

    const resumed = createGame(new FakeRandom(), {}, storage).game;

    expect(resumed.turnLength).toBe(12);
    expect(resumed.weeksLeftInTurn).toBe(7);
    resumed.finishTurn(DialogResultEnum.Accept);
    playTurns(resumed, 5);
    expect(resumed.currentSeat).toBe(0);
    playTurns(resumed, 1);
    expect(resumed.currentSeat).toBe(1);
  });

  it('should end the turn at once for a player who goes bankrupt', () => {
    const game = gameFor(2, 48);
    playTurns(game, 3);
    game.players[0].totalCash = -100000;

    playTurns(game, 1); // the payday

    expect(game.players[0].status).toBe('bankrupt');
    expect(game.currentSeat).toBe(1);
    expect(game.weeksLeftInTurn).toBe(48);
  });

  it('should end the party when a dream is reached in the middle of a turn', () => {
    const game = gameFor(2, 48);
    game.player$.value.goal = { ...game.player$.value.goal!, price: 2000 };

    playCard(game, WINDFALL);

    expect(game.winner).toBe(game.players[0]);
    expect(game.handover$.value).toBeNull();
    expect(game.startNewTurn()).toBe(false);
  });

  it('should keep the device until what has to be sold after the last week is sold', () => {
    const game = gameFor(2, 4);
    playCard(game, GIFT);
    playTurns(game, 2);
    const player = game.player$.value;
    player.assets[0].value = 100000;
    player.totalCash = -150000; // more than the bank lends, less than a sale would cover

    playTurns(game, 1); // the fourth week is a payday

    expect(player.insolvent).toBe(true);
    expect(game.currentSeat).toBe(0);
    expect(game.weeksLeftInTurn).toBe(0);
    expect(game.startNewTurn()).toBe(false);

    expect(game.sellAsset(player.assets[0].assetId!)).toBe(true);

    expect(game.handover$.value).toEqual({ from: 0 });
    expect(game.currentSeat).toBe(1);
  });

  it('should leave solo play as it is', () => {
    const game = gameFor(1, 4);

    playTurns(game, 11);

    expect(game.handover$.value).toBeNull();
    expect(played(game)).toEqual([11]);
  });

  it('should go on handing over weekly in a party saved by 0.2.7', () => {
    const storage = new MemoryStorage();
    storage.setItem(SAVE_KEY, JSON.stringify(saveFrom027));
    const { game } = createGame(new FakeRandom(), {}, storage);
    game.players.forEach(p => p.goal = { ...p.goal!, price: 10000000 });

    expect(game.turnLength).toBe(1);
    game.finishTurn(DialogResultEnum.Accept);

    expect(game.handover$.value).toEqual({ from: 0 });
    playTurns(game, 1);
    expect(game.currentSeat).toBe(0);
  });
});
