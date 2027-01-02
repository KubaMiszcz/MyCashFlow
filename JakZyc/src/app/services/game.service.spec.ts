import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { IncomeTypeEnum } from '../models/constants/income-type.enum';
import { ALL_EVENTS_LIST } from '../models/event.model';
import { JOBS_LIST } from '../models/job.model';
import { createGame, createGameWith, loans, openCard, playCard, playTurns } from '../testing/game-test-setup';
import { COINS, COURSE, FEE, GADGET, OFFER, STREAMING, STUDIO, TV, WINDFALL } from '../testing/test-cards';
import { GameService } from './game.service';

describe('GameService', () => {

  const player = (game: GameService) => game.player$.value;

  describe('new game', () => {
    it('should not rename catalog events while initialising', () => {
      const namesBefore = ALL_EVENTS_LIST.map(e => e.name);

      createGame();

      expect(ALL_EVENTS_LIST.map(e => e.name)).toEqual(namesBefore);
    });

    it('should create the same player for the same rolls', () => {
      const { game } = createGame();
      const salary = 3700; // 80 % of the catalog salary is below the minimum wage

      expect(player(game).job.name).toBe(JOBS_LIST[0].name);
      expect(player(game).job.salary).toBe(salary);
      expect(player(game).totalCash).toBe(salary);
      expect(player(game).age).toEqual({ year: 20, month: 0, day: 1 });
      expect(player(game).incomes.map(i => i.value)).toEqual([salary]);
      expect(player(game).expenses.map(i => i.value)).toEqual([-salary / 2]);
      expect(player(game).status).toBe('playing');
    });
  });

  describe('drawn salary', () => {
    it('should stay within a fifth of the catalog and never below the minimum wage', () => {
      JOBS_LIST.forEach((job, index) => {
        [0.8, 1, 1.2].forEach(roll => {
          const { game, random } = createGame();
          random.enqueue(0, index, roll);
          game.startNewGame();

          const salary = player(game).job.salary;
          expect(salary, job.name).toBeGreaterThanOrEqual(3700);
          expect(salary, job.name).toBeLessThanOrEqual(Math.max(3700, job.salary * 1.2));
          expect(salary % 100, job.name).toBe(0);
        });
      });
    });
  });

  describe('time', () => {
    it('should advance one week per turn without a payday inside the month', () => {
      const game = createGameWith(1600);

      playTurns(game, 3);

      expect(player(game).age).toEqual({ year: 20, month: 0, day: 22 });
      expect(player(game).totalCash).toBe(1600);
    });

    it('should settle incomes and expenses on the fourth turn', () => {
      const game = createGameWith(1600);

      playTurns(game, 4);

      expect(player(game).age).toEqual({ year: 20, month: 1, day: 1 });
      expect(player(game).totalCash).toBe(2400);
    });

    it('should start a new year with a birthday gift', () => {
      const game = createGameWith(1600);
      player(game).age = { year: 20, month: 11, day: 22 };

      game.startNewTurn();

      expect(player(game).age).toEqual({ year: 21, month: 0, day: 1 });
      expect(game.currentEvent$.value.id).toBe(-3);
      expect(game.currentEvent$.value.value).toBe(400);
    });

    it('should let a quiet week pass like any other turn', () => {
      const { game, random } = createGame();
      // the yearly plan of offers is drawn first; this test is about the category roll only
      player(game).buybackPlan = { year: player(game).age.year, weeks: [] };
      random.enqueue(100); // the last quarter of the category roll

      game.startNewTurn();

      expect(game.currentEvent$.value.name).toBe('Spokojny tydzień');
      expect(game.cardPlan()).toEqual({ cost: 0, fromCash: 0, loan: 0, possible: true });
      expect(game.finishTurn(DialogResultEnum.Accept)).toBe(true);
      expect(player(game).age.day).toBe(8);
    });
  });

  describe('resolving a card', () => {
    it('should change nothing when an offer is rejected', () => {
      const game = createGameWith(1600);

      playCard(game, OFFER, DialogResultEnum.Reject);

      expect(player(game).totalCash).toBe(1600);
      expect(player(game).assets).toEqual([]);
    });

    it('should apply the value of a one time event to cash', () => {
      const game = createGameWith(1600);

      playCard(game, FEE);
      playCard(game, WINDFALL);

      expect(player(game).totalCash).toBe(1600 - 50 + 500);
    });

    it('should pay for a purchase from the account when the money is there', () => {
      const game = createGameWith(1600);

      playCard(game, GADGET);

      expect(player(game).totalCash).toBe(700);
      expect(loans(game)).toEqual([]);
      expect(player(game).assets.map(a => [a.name, a.value])).toEqual([['Gadżet', 900]]);
    });

    it('should borrow only what is missing', () => {
      const game = createGameWith(600);

      playCard(game, GADGET);

      expect(player(game).totalCash).toBe(0);
      expect(loans(game).map(l => [l.borrowed, l.loanKind, l.rate])).toEqual([[300, 'purchase', 0.1]]);
    });

    it('should borrow the whole price of a purchase made on instalments', () => {
      const game = createGameWith(1600);

      playCard(game, TV);

      const [loan] = loans(game);
      expect(player(game).totalCash).toBe(1600);
      expect(loan.type).toBe(IncomeTypeEnum.Loan);
      expect([loan.borrowed, loan.value, loan.duration]).toEqual([1000, -339, 3]);
    });

    it('should charge the account for a cost of life even below zero', () => {
      const game = createGameWith(1600);
      player(game).totalCash = 20;

      playCard(game, FEE);

      expect(player(game).totalCash).toBe(-30);
      expect(loans(game)).toEqual([]);
      expect(player(game).status).toBe('playing');
    });

    it('should not let an offer be taken without the means to pay for it', () => {
      const game = createGameWith(1600);
      openCard(game, { ...OFFER, value: 100000 });

      expect(game.cardPlan().possible).toBe(false);
      expect(game.finishTurn(DialogResultEnum.Accept)).toBe(false);
      expect(game.turnPending$.value).toBe(true);
      expect(game.finishTurn(DialogResultEnum.Reject)).toBe(true);
      expect(player(game).totalCash).toBe(1600);
    });

    it('should never lend money for a small opportunity', () => {
      const game = createGameWith(1600);
      player(game).totalCash = 499;
      openCard(game, COINS);

      expect(game.cardPlan()).toEqual({ cost: 500, fromCash: 500, loan: 0, possible: false });
    });

    it('should tell what a speculative purchase is worth only after it is made', () => {
      const game = createGameWith(1600);
      game['randomService'].random = () => 1;
      openCard(game, COINS);

      game.finishTurn(DialogResultEnum.Accept);

      expect(player(game).totalCash).toBe(1100);
      expect(player(game).assets[0].value).toBe(300);
    });

    it('should add a monthly income for a profitable deal and refresh the totals', () => {
      const game = createGameWith(1600);
      player(game).totalCash = 200000;

      playCard(game, STUDIO);

      expect(player(game).totalCash).toBe(50000);
      expect(game.totalIncomes$.value).toBe(3100);
    });

    it('should pay for a training once and add the income it turns out to give', () => {
      const game = createGameWith(1600);
      game['randomService'].random = () => 1;

      playCard(game, COURSE);

      expect(player(game).totalCash).toBe(1300);
      expect(player(game).incomes.map(i => i.value)).toEqual([1600, 60]);
      expect(player(game).assets).toEqual([]);
      expect(player(game).takenCards[COURSE.id]).toBe(1);
    });

    it('should charge a subscription at every payday until it runs out', () => {
      const game = createGameWith(1600);
      playCard(game, STREAMING);
      expect(game.totalExpenses$.value).toBe(-850);

      playTurns(game, 11); // three paydays

      expect(game.totalExpenses$.value).toBe(-800);
      expect(player(game).totalCash).toBe(1600 + 3 * 800 - 3 * 50);
    });
  });
});
