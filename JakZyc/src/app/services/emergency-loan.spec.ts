import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { createGame, createGameWith, FakeRandom, loans, MemoryStorage, openCard, playCard, playTurns, setSalary } from '../testing/game-test-setup';
import { bill, GIFT } from '../testing/test-cards';
import { GameService } from './game.service';

describe('emergency loan, insolvency and bankruptcy', () => {

  const player = (game: GameService) => game.player$.value;
  const emergencies = (game: GameService) => player(game).history.filter(e => e.loanKind === 'emergency');

  /** Salary 5000, limit 50000; plays three weeks so that the next one is a payday. */
  const beforePayday = (cash: number) => {
    const game = createGameWith(5000);
    playTurns(game, 3);
    player(game).totalCash = cash;
    return game;
  };

  it('should not lend anything when the settled balance is zero or more', () => {
    const game = beforePayday(-2500); // the payday adds 2500

    game.startNewTurn();

    expect(player(game).totalCash).toBe(0);
    expect(emergencies(game)).toEqual([]);
    expect(player(game).status).toBe('playing');
  });

  it('should lend a tenth of the limit when less is missing', () => {
    const game = beforePayday(-2800); // 300 short after the payday

    game.startNewTurn();

    expect(emergencies(game).map(e => e.cashChange)).toEqual([5000]);
    expect(player(game).totalCash).toBe(4700);
    expect(loans(game).map(l => [l.loanKind, l.rate, l.borrowed])).toEqual([['emergency', 0.14, 5000]]);
  });

  it('should lend the whole deficit when it is larger than a tenth', () => {
    const game = beforePayday(-9500); // 7000 short

    game.startNewTurn();

    expect(emergencies(game).map(e => e.cashChange)).toEqual([7000]);
    expect(player(game).totalCash).toBe(0);
    expect(player(game).status).toBe('playing');
  });

  it('should lend again at a later payday while the limit lasts', () => {
    const game = beforePayday(-2800);
    game.startNewTurn();
    game.finishTurn(DialogResultEnum.Reject);
    playTurns(game, 3);
    player(game).totalCash = -3000;

    playTurns(game, 1);

    expect(emergencies(game).length).toBe(2);
    expect(player(game).totalCash).toBeGreaterThan(0);
  });

  it('should never lend more than what is left of the limit', () => {
    const game = createGameWith(5000);
    game.borrow(48000);
    playTurns(game, 3);
    player(game).totalCash = -5000;

    game.startNewTurn();

    const [{ cashChange }] = emergencies(game);
    expect(cashChange).toBeLessThan(5000); // less than the usual tenth of the limit
    expect(game.availableCredit()).toBe(0);
    expect(game.creditLimit()).toBe(loans(game).reduce((sum, l) => sum + l.principal!, 0));
  });

  it('should not grant a loan twice after a reload', () => {
    const storage = new MemoryStorage();
    const first = createGame(undefined, {}, storage).game;
    setSalary(first, 5000);
    playTurns(first, 3);
    player(first).totalCash = -2800;
    first.startNewTurn();

    const resumed = createGame(undefined, {}, storage).game;
    resumed.startNewTurn(); // refused: the card is still open

    expect(emergencies(resumed).length).toBe(1);
    expect(player(resumed).totalCash).toBe(4700);
  });

  it('should end the game only when nothing can cover the deficit', () => {
    const game = beforePayday(-60000);

    game.startNewTurn();

    expect(emergencies(game).map(e => e.cashChange)).toEqual([50000]); // all that could be borrowed
    expect(player(game).status).toBe('bankrupt');
    expect(player(game).history.at(-1)!.kind).toBe('bankruptcy');
    expect(game.isOver).toBe(true);
    expect(game.turnPending$.value).toBe(false);
    expect(game.startNewTurn()).toBe(false);
    expect(game.borrow(100)).toBe(false);
  });

  it('should not end the game over a deficit in the middle of the month', () => {
    const game = createGameWith(5000);

    playCard(game, bill(1000000));

    expect(player(game).status).toBe('playing');
    expect(player(game).totalCash).toBeLessThan(0);
    expect(game.isOver).toBe(false);
  });

  describe('when selling something would be enough', () => {
    const insolvent = () => {
      const game = createGameWith(1000);
      playCard(game, { ...GIFT, assetValue: 20000 });
      game.borrow(game.availableCredit());
      playTurns(game, 2);
      player(game).totalCash = -10000;
      openCard(game, bill(0));
      game.finishTurn(DialogResultEnum.Accept);
      return game;
    };

    it('should keep the player in the game but not let time pass', () => {
      const game = insolvent();

      expect(player(game).status).toBe('playing');
      expect(player(game).insolvent).toBe(true);
      expect(game.startNewTurn()).toBe(false);
      expect(game.canAct).toBe(true);
    });

    it('should let them go on after the sale', () => {
      const game = insolvent();

      expect(game.sellAsset(player(game).assets[0].assetId!)).toBe(true);

      expect(player(game).insolvent).toBe(false);
      expect(player(game).totalCash).toBeGreaterThanOrEqual(0);
      expect(game.startNewTurn()).toBe(true);
    });

    /** Two things, both needed: 5 000 missing, each sells for 4 000. */
    const needingBoth = (storage = new MemoryStorage()) => {
      const game = createGame(undefined, {}, storage).game;
      setSalary(game, 1000);
      playCard(game, { ...GIFT, assetValue: 5000 });
      playCard(game, { ...GIFT, assetValue: 5000 });
      game.borrow(game.availableCredit());
      playTurns(game, 1);
      player(game).totalCash = -5500; // the payday adds 500 before the instalments
      openCard(game, bill(0));
      game.finishTurn(DialogResultEnum.Accept);
      player(game).totalCash = -5000;
      game.updatePlayerInfo(player(game));
      return game;
    };

    it('should sell only what the player picks, one thing at a time', () => {
      const game = needingBoth();

      game.sellAsset(player(game).assets[1].assetId!);

      expect(player(game).assets.map(a => a.assetId)).toEqual([1]);
      expect(player(game).totalCash).toBe(-1000);
      expect(player(game).insolvent).toBe(true);
      expect(player(game).status).toBe('playing');
      expect(game.startNewTurn()).toBe(false);
    });

    it('should still ask for the rest after a reload', () => {
      const storage = new MemoryStorage();
      const first = needingBoth(storage);
      first.sellAsset(1);

      const resumed = createGame(undefined, {}, storage).game;

      expect(player(resumed).insolvent).toBe(true);
      expect(resumed.startNewTurn()).toBe(false);
      resumed.sellAsset(2);
      expect(player(resumed).insolvent).toBe(false);
      expect(player(resumed).totalCash).toBe(3000);
      expect(resumed.startNewTurn()).toBe(true);
    });
  });

  it('should not deal a card that could bankrupt a player before they had a chance to sell', () => {
    const { game, random } = createGame(new FakeRandom());
    setSalary(game, 1000);
    playCard(game, { ...GIFT, assetValue: 1000 }); // sells for 800
    game.borrow(game.availableCredit());
    playTurns(game, 2);
    player(game).totalCash = -1100; // after this payday about 700 is missing
    random.enqueue(60, 1); // the category of events and its first card, a mandatory cost

    game.startNewTurn();

    expect(player(game).insolvent).toBe(true);
    expect(game.currentEvent$.value.value).toBe(0);
    expect(game.finishTurn(DialogResultEnum.Accept)).toBe(true);
    expect(player(game).status).toBe('playing');
    expect(game.sellAsset(1)).toBe(true);
    expect(player(game).insolvent).toBe(false);
  });

  it('should hold back only the insolvent player when the device changes hands', () => {
    const { game } = createGame();
    game.startNewGame(2);
    [0, 1].forEach(seat => {
      game.selectSeat(seat);
      setSalary(game, 1000);
    });
    game.selectSeat(0);
    playCard(game, { ...GIFT, assetValue: 20000 });
    const [first] = game.players;
    first.insolvent = true; // as a settlement leaves it, with a sale able to cover the deficit
    first.totalCash = -100;
    playTurns(game, 1); // the second player's week goes on as usual

    game.confirmHandover();
    expect(game.currentSeat).toBe(0);
    expect(game.startNewTurn()).toBe(false);
    expect(game.currentSeat).toBe(0); // no way past it to the next player

    game.sellAsset(first.assets[0].assetId!);
    expect(game.startNewTurn()).toBe(true);
  });
});
