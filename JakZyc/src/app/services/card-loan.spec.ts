import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { createGame, createGameWith, loans, MemoryStorage, openCard } from '../testing/game-test-setup';
import { COINS, COURSE, FEE, OFFER } from '../testing/test-cards';

describe('a cash loan taken on an open card', () => {
  // cash 1600; the offer is cash only
  const dear = { ...COINS, value: 2500 };

  it('should offer exactly the missing money at the usual rate and within the shared limit', () => {
    const game = createGameWith(1600);
    openCard(game, dear);

    expect(game.cardLoan()).toEqual({ shortfall: 900, minimum: 900, maximum: 16000 });
    expect(game.quoteCardLoan(900)).toEqual(expect.objectContaining({ borrowed: 900, rate: 0.12, months: 3 }));
    expect(game.quoteCardLoan(899)).toBeNull();
    expect(game.quoteCardLoan(16001)).toBeNull();
    expect(game.quoteCardLoan(900.5)).toBeNull();
  });

  it('should lend at least the usual minimum', () => {
    const game = createGameWith(1600);
    openCard(game, { ...COURSE, value: 1610 });

    expect(game.cardLoan()).toEqual(expect.objectContaining({ shortfall: 10, minimum: 100 }));
  });

  it('should keep the card open and buy nothing by itself, then let the player decide', () => {
    const game = createGameWith(1600);
    openCard(game, dear);

    expect(game.borrowForCard(900)).toBe(true);

    expect(game.turnPending$.value).toBe(true);
    expect(game.currentEvent$.value.name).toBe(dear.name);
    expect(game.player$.value.turnsPlayed).toBe(1);
    expect(game.player$.value.totalCash).toBe(2500);
    expect(game.player$.value.assets).toEqual([]);
    expect(loans(game).map(l => [l.loanKind, l.borrowed])).toEqual([['cash', 900]]);

    expect(game.finishTurn(DialogResultEnum.Accept)).toBe(true);
    expect(game.player$.value.totalCash).toBe(0);
    expect(game.player$.value.assets.length).toBe(1);
  });

  it('should keep the loan when the offer is then turned down', () => {
    const game = createGameWith(1600);
    openCard(game, dear);
    game.borrowForCard(900);

    game.finishTurn(DialogResultEnum.Reject);

    expect(game.player$.value.totalCash).toBe(2500);
    expect(loans(game).length).toBe(1);
  });

  it('should not be taken twice', () => {
    const game = createGameWith(1600);
    openCard(game, dear);

    expect(game.borrowForCard(900)).toBe(true);
    expect(game.borrowForCard(900)).toBe(false);
    expect(loans(game).length).toBe(1);
  });

  it('should not be offered when nothing is missing, the limit is too small or the card finances itself', () => {
    const game = createGameWith(1600);
    openCard(game, { ...COINS, value: 500 });
    expect(game.cardLoan()).toBeNull();
    game.finishTurn(DialogResultEnum.Reject);

    openCard(game, { ...COINS, value: 20000 });
    expect(game.cardLoan()).toBeNull();
    game.finishTurn(DialogResultEnum.Reject);

    openCard(game, { ...OFFER, value: 5000 });
    expect(game.cardLoan()).toBeNull();
    game.finishTurn(DialogResultEnum.Reject);

    openCard(game, FEE);
    expect(game.cardLoan()).toBeNull();
    game.finishTurn(DialogResultEnum.Accept);

    expect(game.cardLoan()).toBeNull();
    expect(game.borrowForCard(1000)).toBe(false);
  });

  it('should survive a reload with the card still open', () => {
    const storage = new MemoryStorage();
    const game = createGameWith(1600, undefined, storage);
    openCard(game, dear);
    // the card has to be in the save, as after a real draw
    game.borrowForCard(900);

    const resumed = createGame(undefined, {}, storage).game;

    expect(resumed.turnPending$.value).toBe(true);
    expect(resumed.player$.value.totalCash).toBe(2500);
    expect(loans(resumed).length).toBe(1);
    expect(resumed.cardLoan()).toBeNull();
    expect(resumed.borrowForCard(900)).toBe(false);
  });
});
