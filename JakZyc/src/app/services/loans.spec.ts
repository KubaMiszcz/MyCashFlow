import { createGameWith, loans, openCard, playCard, playTurns } from '../testing/game-test-setup';
import { FEE, TV } from '../testing/test-cards';
import { GameService } from './game.service';

describe('loan contracts', () => {

  const player = (game: GameService) => game.player$.value;

  it('should give every loan contract its own id, also for the same purchase', () => {
    const game = createGameWith(1600);

    playCard(game, TV);
    playCard(game, TV);

    const ids = loans(game).map(loan => loan.loanId);
    expect(ids).toEqual([1, 2]);
  });

  it('should pay the schedule it announced and then stop charging', () => {
    const game = createGameWith(1600);
    const quote = game.quoteCashLoan(1200)!;
    game.borrow(1200);
    const start = player(game).totalCash;

    playTurns(game, quote.months * 4);

    const months = player(game).history.filter(e => e.kind === 'payday');
    expect(loans(game)).toEqual([]);
    expect(-months.reduce((sum, m) => sum + m.instalments!, 0)).toBe(quote.total);
    expect(months.reduce((sum, m) => sum + m.interest!, 0)).toBe(quote.total - 1200);
    expect(player(game).totalCash).toBe(start + quote.months * 800 - quote.total);
    expect(player(game).history.filter(e => e.kind === 'loanEnd').length).toBe(1);
  });

  it('should count the capital down payment by payment', () => {
    const game = createGameWith(1600);
    game.borrow(6000);
    const [loan] = loans(game);
    expect([loan.principal, loan.duration]).toEqual([6000, 12]);

    playTurns(game, 4);

    expect(loan.principal).toBe(6000 - (-loan.value - 60));
    expect(loan.duration).toBe(11);
  });

  it('should refresh the monthly totals as soon as a loan ends', () => {
    const game = createGameWith(1600);
    playCard(game, TV); // three instalments
    playTurns(game, 10);

    game.startNewTurn(); // third payday, the card is still open

    expect(game.totalExpenses$.value).toBe(-800);
  });

  it('should lower the capital and shorten the term on a partial repayment', () => {
    const game = createGameWith(1600);
    game.borrow(6000);
    const [loan] = loans(game);
    const instalment = loan.value;
    const cash = player(game).totalCash;

    expect(game.prepay(loan.loanId!, 3000)).toBe(true);

    expect(loan.principal).toBe(3000);
    expect(loan.value).toBe(instalment);
    expect(loan.duration).toBeLessThan(12);
    expect(player(game).totalCash).toBe(cash - 3000);
    expect(player(game).history.at(-1)).toEqual(expect.objectContaining({ kind: 'prepay', cashChange: -3000 }));
  });

  it('should close the contract when all the capital is repaid, without future interest', () => {
    const game = createGameWith(1600);
    game.borrow(6000);
    const [loan] = loans(game);

    expect(game.payOffLoan(loan.loanId!)).toBe(true);

    expect(loans(game)).toEqual([]);
    expect(player(game).totalCash).toBe(1600);
    expect(game.totalExpenses$.value).toBe(-800);
  });

  it('should refuse a repayment it cannot take', () => {
    const game = createGameWith(1600);
    game.borrow(6000);
    const [loan] = loans(game);
    player(game).totalCash = 100;

    const refused = [101, 6001, 0, -5, 1.5, NaN].map(amount => game.prepay(loan.loanId!, amount));
    expect(refused).toEqual([false, false, false, false, false, false]);
    expect(game.prepay(99, 100)).toBe(false);
    expect(game.payOffLoan(loan.loanId!)).toBe(false);
    openCard(game, FEE);
    expect(game.prepay(loan.loanId!, 50)).toBe(false);
    expect(loan.principal).toBe(6000);
  });

  it('should repay a contract in full with exactly the money it takes', () => {
    const game = createGameWith(1600);
    game.borrow(6000);
    player(game).totalCash = 6000;

    expect(game.payOffLoan(loans(game)[0].loanId!)).toBe(true);
    expect(player(game).totalCash).toBe(0);
  });
});
