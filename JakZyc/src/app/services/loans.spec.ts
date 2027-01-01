import { IncomeTypeEnum } from '../models/constants/income-type.enum';
import { createGame, playCard, playTurns } from '../testing/game-test-setup';
import { GameService } from './game.service';

const TV = 51; // 1000 PLN, financed: 12 instalments of 92
const TOASTER_PRICE_TOO_HIGH_FOR_CASH = 53; // Lapek, 2000 PLN

describe('loans', () => {

  const loans = (game: GameService) => game.player$.value.expenses.filter(e => e.type === IncomeTypeEnum.Loan);

  it('should give every loan contract its own id, also for the same purchase', () => {
    const { game } = createGame();

    playCard(game, TV);
    playCard(game, TV);

    const ids = loans(game).map(loan => (loan as { loanId?: number }).loanId);
    expect(ids.length).toBe(2);
    expect(ids.every(id => typeof id === 'number')).toBeTrue();
    expect(ids[0]).not.toBe(ids[1]);
  });

  it('should stop charging a loan after its last instalment', () => {
    const { game } = createGame();
    playCard(game, TV);

    playTurns(game, 47); // twelfth payday, together with a birthday gift of 400
    const cashAfterLastInstalment = game.player$.value.totalCash;
    playTurns(game, 4);

    expect(cashAfterLastInstalment).toBe(1600 + 12 * (800 - 92) + 400);
    expect(loans(game)).toEqual([]);
    expect(game.player$.value.totalCash).toBe(cashAfterLastInstalment + 800);
  });

  it('should remove only the finished contract when a similar one is still running', () => {
    const { game } = createGame();
    playCard(game, TV);
    playTurns(game, 7); // two paydays
    game.player$.value.totalCash = 1600; // not enough to buy the second one outright
    playCard(game, TV);

    playTurns(game, 39); // up to the twelfth payday

    expect(loans(game).map(loan => loan.duration)).toEqual([2]);
    expect(game.totalExpenses$.value).toBe(-892);
  });

  it('should refresh the monthly totals as soon as a loan ends', () => {
    const { game } = createGame();
    playCard(game, TV);
    playTurns(game, 46);

    game.startNewTurn(); // twelfth payday, the card is still open

    expect(game.totalExpenses$.value).toBe(-800);
  });

  it('should not collect spaces in the loan name while it is being repaid', () => {
    const { game } = createGame();
    playCard(game, TOASTER_PRICE_TOO_HIGH_FOR_CASH);
    expect(loans(game)[0].name).toBe('Kredyt na 2200 za Lapek (12mcy)');

    playTurns(game, 31);

    expect(loans(game)[0].name).toBe('Kredyt na 2200 za Lapek (4mce)');
  });
});
