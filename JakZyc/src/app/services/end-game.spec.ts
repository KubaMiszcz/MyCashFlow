import { summariseOutcome } from '../finance/summary';
import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { createGame, createGameWith, MemoryStorage, openCard, playCard, playTurns, setSalary } from '../testing/game-test-setup';
import { bill, WINDFALL } from '../testing/test-cards';
import { GameService } from './game.service';

describe('reaching the dream and ending the game', () => {

  const player = (game: GameService) => game.player$.value;
  const dreamFor = (game: GameService, price: number) =>
    game.players.forEach(p => p.goal = { ...p.goal!, price });

  const party = (count: number, storage = new MemoryStorage()) => {
    const { game } = createGame(undefined, {}, storage);
    game.startNewGame(count, 1);
    for (let seat = 0; seat < count; seat++) {
      game.selectSeat(seat);
      setSalary(game, 2000);
    }
    game.selectSeat(0);
    return game;
  };

  it('should be won as soon as the cash reaches the price of the dream', () => {
    const game = createGameWith(2000);
    dreamFor(game, 2500);

    playCard(game, WINDFALL);

    expect(player(game).status).toBe('won');
    expect(game.winner).toBe(player(game));
    expect(game.isOver).toBe(true);
    expect(player(game).history.at(-1)!.kind).toBe('victory');
    expect(game.startNewTurn()).toBe(false);
    expect(game.borrow(100)).toBe(false);
  });

  it('should not count owned things, only money', () => {
    const game = createGameWith(2000);
    dreamFor(game, 2500);

    playCard(game, { id: 9999, name: 'prezent', description: '', value: 0, asset: true, assetValue: 100000 });

    expect(player(game).status).toBe('playing');
  });

  it('should not be won with borrowed money', () => {
    const game = createGameWith(2000);
    dreamFor(game, 15000);

    game.borrow(game.availableCredit()); // cash well above the price of the dream

    expect(player(game).totalCash).toBeGreaterThan(15000);
    expect(player(game).status).toBe('playing');
  });

  it('should need the price on top of the capital still owed, to the złoty', () => {
    const game = createGameWith(2000);
    dreamFor(game, 2500);
    game.borrow(12000);

    playCard(game, { ...WINDFALL, value: 499 });
    expect(player(game).status).toBe('playing');

    playCard(game, { ...WINDFALL, value: 1 });
    expect(player(game).status).toBe('won');
  });

  it('should not take the future interest off', () => {
    const game = createGameWith(2000);
    dreamFor(game, 2500);
    game.borrow(12000); // about 13 600 to pay back in all

    playCard(game, WINDFALL);

    expect(player(game).status).toBe('won');
  });

  it('should not be brought closer or further by prepaying', () => {
    const game = createGameWith(2000);
    dreamFor(game, 2001);
    game.borrow(5000);

    game.prepay(1, 5000);

    expect(player(game).status).toBe('playing');
    expect(player(game).totalCash).toBe(2000);
  });

  it('should be won by selling things for the missing money', () => {
    const game = createGameWith(2000);
    dreamFor(game, 2500);
    playCard(game, { id: 9999, name: 'prezent', description: '', value: 0, asset: true, assetValue: 1000 });
    expect(player(game).status).toBe('playing');

    game.sellAsset(1);

    expect(player(game).status).toBe('won');
  });

  it('should not be won by emptying the price of the dream', () => {
    const game = createGameWith(2000);
    player(game).goal!.price = null as unknown as number;

    playTurns(game, 1);

    expect(player(game).status).toBe('playing');
    expect(player(game).goal!.price).toBeGreaterThan(0);
  });

  it('should drop a bankrupt player and let the others go on', () => {
    const game = party(3);

    playCard(game, bill(0));
    playTurns(game, 2);
    playTurns(game, 6); // everybody has had three turns
    game.players[0].totalCash = -100000;
    playTurns(game, 1); // the first player's fourth week is a payday

    expect(game.players.map(p => p.status)).toEqual(['bankrupt', 'playing', 'playing']);
    expect(game.isOver).toBe(false);
    expect(game.currentSeat).toBe(1);
    expect(game.handover$.value).toEqual({ from: 0 });
    const order: number[] = [];
    for (let i = 0; i < 4; i++) {
      order.push(game.currentSeat);
      playTurns(game, 1);
    }
    expect(order).toEqual([1, 2, 1, 2]);
  });

  it('should keep the last player playing after the others have dropped out', () => {
    const game = party(2);
    playTurns(game, 6);
    game.players[0].totalCash = -100000;
    playTurns(game, 1);

    expect(game.currentSeat).toBe(1);
    expect(game.handover$.value).toEqual({ from: 0 });
    playTurns(game, 2);
    expect(game.currentSeat).toBe(1);
    expect(game.handover$.value).toBeNull();
  });

  it('should have no winner when everybody goes bankrupt', () => {
    const game = party(2);
    playTurns(game, 6);
    game.players.forEach(p => p.totalCash = -100000);

    playTurns(game, 2);

    expect(game.players.map(p => p.status)).toEqual(['bankrupt', 'bankrupt']);
    expect(game.winner).toBeUndefined();
    expect(game.isOver).toBe(true);
    expect(game.handover$.value).toBeNull();
  });

  it('should be won by the first to reach the dream, ending the turns of the others', () => {
    const game = party(2);
    game.players[1].goal = { ...game.players[1].goal!, price: 2500 };

    playTurns(game, 1);
    openCard(game, WINDFALL);
    game.finishTurn(DialogResultEnum.Accept);

    expect(game.winner).toBe(game.players[1]);
    expect(game.handover$.value).toBeNull();
    expect(game.startNewTurn()).toBe(false);
    game.confirmHandover();
    expect(game.startNewTurn()).toBe(false);
  });

  it('should restore a finished game as finished', () => {
    const storage = new MemoryStorage();
    const game = party(2, storage);
    dreamFor(game, 2100);
    playCard(game, WINDFALL);
    const turns = game.players.map(p => p.turnsPlayed);

    const resumed = createGame(undefined, {}, storage).game;

    expect(resumed.isOver).toBe(true);
    expect(resumed.winner!.name).toBe(game.winner!.name);
    expect(resumed.startNewTurn()).toBe(false);
    expect(resumed.players.map(p => p.turnsPlayed)).toEqual(turns);
  });

  it('should describe what weighed on the budget', () => {
    const game = createGameWith(2000);
    game.borrow(12000);
    playCard(game, bill(30000));
    playTurns(game, 3);

    const outcome = summariseOutcome(player(game));

    expect(outcome.factors.join(' ')).toContain('Raty');
    expect(outcome.factors.join(' ')).toContain('Duży rachunek (30000 zł)');
    expect(outcome.months).toBe(1);
    expect(outcome.debt).toBeGreaterThan(0);
  });
});
