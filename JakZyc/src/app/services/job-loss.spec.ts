import { createGameWith, playCard, playTurns } from '../testing/game-test-setup';
import { JOB_LOSS, STUDIO } from '../testing/test-cards';
import { GameService } from './game.service';

describe('losing a job', () => {

  const player = (game: GameService) => game.player$.value;

  it('should stop the salary for the drawn number of paydays and then bring it back', () => {
    const game = createGameWith(2000);
    playCard(game, JOB_LOSS); // two months

    expect(game.totalIncomes$.value).toBe(0);
    playTurns(game, 3); // first payday without a salary
    expect(player(game).totalCash).toBe(1000);
    playTurns(game, 4); // second one
    expect(player(game).totalCash).toBe(0);
    expect(game.totalIncomes$.value).toBe(2000);
    playTurns(game, 4);

    expect(player(game).totalCash).toBe(1000);
    expect(player(game).history.filter(e => e.withoutSalary).length).toBe(2);
    expect(player(game).job.name).toBeTruthy();
  });

  it('should leave other incomes, costs and the credit limit in place', () => {
    const game = createGameWith(2000);
    player(game).totalCash = 150000;
    playCard(game, STUDIO);
    const limit = game.creditLimit();

    playCard(game, JOB_LOSS);

    expect(game.totalIncomes$.value).toBe(1500);
    expect(game.totalExpenses$.value).toBe(-1000);
    expect(game.creditLimit()).toBe(limit);
  });

  it('should not bankrupt someone over one missed salary', () => {
    const game = createGameWith(2000);
    player(game).totalCash = 0;
    playCard(game, { ...JOB_LOSS, months: 1 });

    playTurns(game, 3);

    expect(player(game).status).toBe('playing');
    expect(player(game).totalCash).toBeGreaterThanOrEqual(0); // the emergency loan
  });
});
