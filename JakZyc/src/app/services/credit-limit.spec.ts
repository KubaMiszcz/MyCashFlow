import { netWorth } from '../finance/balance';
import { createGameWith, loans, playCard } from '../testing/game-test-setup';
import { CAR, GADGET, GIFT, STUDIO, TV, WINDFALL } from '../testing/test-cards';
import { GameService } from './game.service';

// limit = 10 x regular monthly income + 80 % of the value of sellable things; available = limit - capital owed
describe('the shared credit limit', () => {

  const player = (game: GameService) => game.player$.value;
  const limits = (game: GameService) => [game.creditLimit(), game.availableCredit()];

  it('should be ten monthly incomes for someone who owns nothing', () => {
    const game = createGameWith(5000);

    expect(limits(game)).toEqual([50000, 50000]);
  });

  it('should not count cash, whether earned, found or borrowed', () => {
    const game = createGameWith(5000);

    playCard(game, WINDFALL);
    expect(limits(game)).toEqual([50000, 50000]);
    game.borrow(20000);

    expect(limits(game)).toEqual([50000, 30000]);
  });

  it('should count 80 % of things, however they were paid for', () => {
    const game = createGameWith(5000);

    playCard(game, GIFT); // worth 1000

    expect(limits(game)).toEqual([50800, 50800]);
  });

  it('should not grow in available money when a thing is bought entirely on credit', () => {
    const game = createGameWith(5000);

    playCard(game, TV); // +800 of limit, 1000 of debt

    expect(limits(game)).toEqual([50800, 49800]);
  });

  it('should include other monthly incomes but not upkeep or instalments', () => {
    const game = createGameWith(5000);
    player(game).totalCash = 200000;

    playCard(game, STUDIO);
    playCard(game, CAR);

    expect(game.creditLimit()).toBe(10 * 6500 + 0.8 * 155000);
  });

  it('should not allow credit purchases to pile up debt without end', () => {
    const game = createGameWith(2000);

    for (let i = 0; i < 200; i++) {
      playCard(game, TV);
      player(game).expenses.forEach(e => e.duration = 100); // no repayment in this test
    }

    const debt = loans(game).reduce((sum, loan) => sum + loan.principal!, 0);
    expect(debt).toBeLessThanOrEqual(game.creditLimit());
    expect(game.availableCredit()).toBeGreaterThanOrEqual(0);
  });

  it('should restore the limit as capital is repaid, and let it be used again', () => {
    const game = createGameWith(1000);
    expect(game.borrow(10000)).toBe(true);
    expect(game.borrow(100)).toBe(false);

    game.prepay(loans(game)[0].loanId!, 4000);

    expect(game.availableCredit()).toBe(4000);
    expect(game.borrow(4000)).toBe(true);
    expect(game.availableCredit()).toBe(0);
  });

  it('should shrink when a thing is sold, without calling in the loans', () => {
    const game = createGameWith(1000);
    playCard(game, GADGET); // worth 900
    game.borrow(game.availableCredit());
    const debt = loans(game).reduce((sum, l) => sum + l.principal!, 0);

    game.sellAsset(player(game).assets[0].assetId!);

    expect(limits(game)).toEqual([10000, 0]);
    expect(loans(game).reduce((sum, l) => sum + l.principal!, 0)).toBe(debt);
  });

  it('should refuse a cash loan beyond the limit, below the minimum or not in whole złoty', () => {
    const game = createGameWith(1000);

    expect([10001, 99, 0, -100, 150.5, NaN].map(amount => game.borrow(amount)))
      .toEqual([false, false, false, false, false, false]);
    expect(loans(game)).toEqual([]);
  });

  it('should have no cap on instalments: they may exceed the salary', () => {
    const game = createGameWith(1000);

    expect(game.borrow(1000)).toBe(true);
    expect(game.borrow(1000)).toBe(true);
    expect(game.borrow(1000)).toBe(true);
    expect(game.borrow(1000)).toBe(true);

    expect(-loans(game).reduce((sum, l) => sum + l.value, 0)).toBeGreaterThan(1000);
  });

  it('should keep net worth unchanged by borrowing and by a purchase on credit', () => {
    const game = createGameWith(1000);
    const before = netWorth(player(game));

    game.borrow(5000);
    playCard(game, TV);

    expect(netWorth(player(game))).toBe(before);
  });

  it('should use the cash rate for money asked for and the purchase rate for cards', () => {
    const game = createGameWith(1000);

    game.borrow(500);
    playCard(game, TV);

    expect(loans(game).map(l => l.rate)).toEqual([0.12, 0.1]);
  });
});
