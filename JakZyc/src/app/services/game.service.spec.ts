import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { EventTypeEnum } from '../models/constants/event-type.enum';
import { IncomeTypeEnum } from '../models/constants/income-type.enum';
import { ALL_EVENTS_LIST } from '../models/event.model';
import { createGame } from '../testing/game-test-setup';
import { GameService } from './game.service';

// These tests pin down how the engine behaves today; they do not state that every rule is final.
describe('GameService', () => {

  const player = (game: GameService) => game.player$.value;

  const resolve = (game: GameService, eventId: number, result = DialogResultEnum.Accept) => {
    game.currentEvent$.next({ ...ALL_EVENTS_LIST.find(e => e.id === eventId)! });
    game.finishTurn(result);
  };

  const playTurns = (game: GameService, count: number) => {
    for (let i = 0; i < count; i++) {
      game.startNewTurn();
    }
  };

  describe('new game', () => {
    it('should not rename catalog events while initialising', () => {
      const namesBefore = ALL_EVENTS_LIST.map(e => e.name);

      createGame();

      expect(ALL_EVENTS_LIST.map(e => e.name)).toEqual(namesBefore);
    });

    it('should create the same player for the same rolls', () => {
      const { game } = createGame();

      expect(player(game).job.name).toBe('Dozorca');
      expect(player(game).job.salary).toBe(1600);
      expect(player(game).totalCash).toBe(1600);
      expect(player(game).age).toEqual({ year: 20, month: 0, day: 1 });
      expect(player(game).incomes.map(i => i.value)).toEqual([1600]);
      expect(player(game).expenses.map(i => i.value)).toEqual([-800]);
      expect(game.currentEvent$.value.name).toBe('Szkolenie1');
    });
  });

  describe('time', () => {
    it('should advance one week per turn without a payday inside the month', () => {
      const { game } = createGame();

      playTurns(game, 3);

      expect(player(game).age).toEqual({ year: 20, month: 0, day: 22 });
      expect(player(game).totalCash).toBe(1600);
    });

    it('should settle incomes and expenses on the fourth turn', () => {
      const { game } = createGame();

      playTurns(game, 4);

      expect(player(game).age).toEqual({ year: 20, month: 1, day: 1 });
      expect(player(game).totalCash).toBe(2400);
    });

    it('should start a new year with a birthday gift', () => {
      const { game } = createGame();
      player(game).age = { year: 20, month: 11, day: 22 };

      game.startNewTurn();

      expect(player(game).age).toEqual({ year: 21, month: 0, day: 1 });
      expect(game.currentEvent$.value.id).toBe(-3);
      expect(game.currentEvent$.value.value).toBe(400);
    });
  });

  describe('resolving an event', () => {
    it('should change nothing when an offer is rejected', () => {
      const { game } = createGame();

      resolve(game, 1, DialogResultEnum.Reject);

      expect(player(game).totalCash).toBe(1600);
      expect(player(game).assets).toEqual([]);
    });

    it('should apply the value of a one time event to cash', () => {
      const { game } = createGame();

      resolve(game, 26);

      expect(player(game).totalCash).toBe(1550);
    });

    it('should pay for a purchase in cash when it costs less than half of it', () => {
      const { game } = createGame();

      resolve(game, 49);

      expect(player(game).totalCash).toBe(1500);
      expect(player(game).assets.map(a => a.name)).toEqual(['Toster']);
    });

    it('should finance a purchase with a loan otherwise, and count down its instalments', () => {
      const { game } = createGame();

      resolve(game, 51);

      const loan = player(game).expenses[1];
      expect(player(game).totalCash).toBe(1600);
      expect(loan.type).toBe(IncomeTypeEnum.Loan);
      expect(loan.value).toBe(-92);
      expect(loan.duration).toBe(12);

      playTurns(game, 4);

      expect(loan.duration).toBe(11);
      expect(player(game).totalCash).toBe(1600 + 1600 - 800 - 92);
    });

    it('should add a monthly income for a profitable deal and refresh the totals', () => {
      const { game } = createGame();
      player(game).totalCash = 100000;

      resolve(game, 1);

      expect(player(game).totalCash).toBe(90000);
      expect(game.totalIncomes$.value).toBe(2600);
    });
  });

  describe('drawing events', () => {
    it('should map a roll to an event category by its weight', () => {
      const { game, random } = createGame();
      const typeFor = (roll: number) => {
        random.enqueue(roll);
        return game['drawEventType']().type;
      };

      expect(typeFor(12)).toBe(EventTypeEnum.SmallDeal);
      expect(typeFor(14)).toBe(EventTypeEnum.BigDeal);
      expect(typeFor(20)).toBe(EventTypeEnum.Event);
      expect(typeFor(25)).toBe(EventTypeEnum.Purchase);
    });

    // Known defect, to be fixed in E1.3.8: a category is drawn for every catalog entry, not once per turn.
    it('should currently draw a category separately for every catalog entry', () => {
      const { game, random } = createGame();
      const roll = spyOn(random, 'random').and.callThrough();

      game.startNewTurn();

      expect(roll).toHaveBeenCalledTimes(game.eventList.length + 1);
    });
  });
});
