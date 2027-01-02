import { drawOfferCount, drawOfferWeeks, dueOffer } from '../finance/buyback';
import { BIRTHDAY_EVENT_IDS, BUYBACK_EVENT_ID, SHORTFALL_EVENT_ID } from '../models/event.model';
import { createGame, createGameWith, MemoryStorage, playCard, playTurns, SeededRandom } from '../testing/game-test-setup';
import { GIFT } from '../testing/test-cards';
import { GameSettingsService } from './game-settings.service';
import { GameService } from './game.service';

const rules = new GameSettingsService().buyback;

/** Rolls the given values one after another. */
const rolls = (...values: number[]) => () => values.shift()!;

describe('the yearly number of offers to buy', () => {
  it('should be one, plus one at 50 %, plus one at 25 % after that success or 50 % after a miss', () => {
    // [first draw, second draw]; a draw succeeds up to its chance
    expect(drawOfferCount(rules, rolls(50, 25))).toBe(3);
    expect(drawOfferCount(rules, rolls(50, 26))).toBe(2);
    expect(drawOfferCount(rules, rolls(51, 50))).toBe(2);
    expect(drawOfferCount(rules, rolls(51, 51))).toBe(1);
  });

  it('should come out as 25 %, 62.5 % and 12.5 %, 1.875 a year', () => {
    const random = new SeededRandom(5);
    const years = 80000;
    const count = [0, 0, 0, 0];
    for (let i = 0; i < years; i++) {
      count[drawOfferCount(rules, (a, b) => random.random(a, b))]++;
    }

    expect(count[0]).toBe(0);
    expect(count[1] / years).toBeCloseTo(0.25, 2);
    expect(count[2] / years).toBeCloseTo(0.625, 2);
    expect(count[3] / years).toBeCloseTo(0.125, 2);
    expect((count[1] + 2 * count[2] + 3 * count[3]) / years).toBeCloseTo(1.875, 2);
  });

  it('should fall on different months, every month and every week of it as likely', () => {
    const random = new SeededRandom(8);
    const months = new Array(12).fill(0);
    const weeksOfMonth = new Array(4).fill(0);
    let offers = 0;
    for (let i = 0; i < 48000; i++) {
      const weeks = drawOfferWeeks(rules, (a, b) => random.random(a, b));
      expect(new Set(weeks.map(w => Math.floor(w / 4))).size).toBe(weeks.length);
      weeks.forEach(w => {
        months[Math.floor(w / 4)]++;
        weeksOfMonth[w % 4]++;
        offers++;
      });
    }

    months.forEach(times => expect(times / offers).toBeCloseTo(1 / 12, 2));
    weeksOfMonth.forEach(times => expect(times / offers).toBeCloseTo(1 / 4, 2));
  });

  it('should move an offer to a later week of the same month only', () => {
    expect(dueOffer([6], 5)).toBeUndefined();
    expect(dueOffer([6], 6)).toBe(6);
    expect(dueOffer([6], 7)).toBe(6);
    expect(dueOffer([6], 8)).toBeUndefined();
  });
});

describe('the plan of offers in a game', () => {
  /** A game past its first week, with one thing and the given weeks planned. */
  const withThing = (...weeks: number[]) => {
    const game = createGameWith(20000);
    playCard(game, GIFT); // week 1 of the first year
    game.player$.value.buybackPlan!.weeks = weeks;

    return game;
  };
  const weekAfter = (game: GameService) => {
    playTurns(game, 1);

    return game.currentEvent$.value;
  };
  const plan = (game: GameService) => game.player$.value.buybackPlan!;

  it('should be made at the first turn, and again for every new year', () => {
    const { game } = createGame(new SeededRandom(21));
    game.players.forEach(p => p.goal = { ...p.goal!, price: 10000000 });
    expect(game.player$.value.buybackPlan).toBeUndefined();

    const years = new Set<number>();
    for (let week = 0; week < 48 * 3; week++) {
      playTurns(game, 1);
      game.player$.value.insolvent = false;
      years.add(plan(game).year);
      expect(plan(game).year).toBe(game.player$.value.age.year);
    }

    expect(years.size).toBe(4);
  });

  it('should keep the plan through a reload instead of drawing it again', () => {
    const storage = new MemoryStorage();
    const { game } = createGame(new SeededRandom(4), {}, storage);
    game.players.forEach(p => p.goal = { ...p.goal!, price: 10000000 });
    playTurns(game, 1);
    const made = { ...plan(game) };

    const resumed = createGame(new SeededRandom(999), {}, storage).game;

    expect(plan(resumed)).toEqual(made);
    playTurns(resumed, 1);
    expect(plan(resumed).year).toBe(made.year);
    expect(plan(resumed).weeks).toEqual(made.weeks.filter(w => w > 2));
  });

  it('should replace the drawn card in the planned week, once', () => {
    const game = withThing(2);

    expect(weekAfter(game).id).toBe(BUYBACK_EVENT_ID);
    expect(plan(game).weeks).toEqual([]);
    expect(weekAfter(game).id).not.toBe(BUYBACK_EVENT_ID);
  });

  it('should pass without an offer when there is nothing to buy, and not come back', () => {
    const game = createGameWith(20000);
    playTurns(game, 1);
    game.player$.value.buybackPlan!.weeks = [2];

    expect(weekAfter(game).id).not.toBe(BUYBACK_EVENT_ID);
    expect(plan(game).weeks).toEqual([]);
  });

  it('should wait out a week of insolvency', () => {
    const game = withThing(4); // the first week of the second month, a payday
    const player = game.player$.value;
    player.assets[0].value = 100000;
    player.totalCash = -320000; // more than the bank lends, less than a sale would cover
    player.age = { ...player.age, month: 0, day: 22 };

    playTurns(game, 1);
    expect(game.currentEvent$.value.id).toBe(SHORTFALL_EVENT_ID);
    expect(plan(game).weeks).toEqual([4]);

    player.insolvent = false;
    player.totalCash = 50000;
    expect(weekAfter(game).id).toBe(BUYBACK_EVENT_ID);
    expect(plan(game).weeks).toEqual([]);
  });

  it('should leave the birthday its week and come in the next one', () => {
    const game = withThing();
    const player = game.player$.value;
    player.age = { ...player.age, month: 11, day: 22 };
    // the first turn of the new year draws its own plan; with the lowest rolls: weeks 0, 4, 8
    const birthday = weekAfter(game);

    expect(BIRTHDAY_EVENT_IDS).toContain(birthday.id);
    expect(plan(game).weeks).toEqual([0, 4, 8]);
    expect(weekAfter(game).id).toBe(BUYBACK_EVENT_ID);
    expect(plan(game).weeks).toEqual([4, 8]);
  });

  it('should plan only what is left of the year for a game saved before there were plans', () => {
    const game = createGameWith(20000);
    const player = game.player$.value;
    player.turnsPlayed = 30;
    player.age = { ...player.age, month: 7, day: 8 }; // the next week is week 30 of the year

    playTurns(game, 1);
    // the lowest rolls plan weeks 0, 4 and 8: all behind
    expect(plan(game).weeks).toEqual([]);
    expect(plan(game).year).toBe(player.age.year);
  });

  it('should give each player their own plan', () => {
    const { game } = createGame(new SeededRandom(13));
    game.startNewGame(2);
    game.players.forEach(p => p.goal = { ...p.goal!, price: 10000000 });
    for (let turn = 0; turn < 120; turn++) {
      playTurns(game, 1);
      game.players.forEach(p => p.insolvent = false);
    }

    const [first, second] = game.players.map(p => p.buybackPlan!);
    expect(first).not.toBe(second);
    expect(first.weeks).not.toBe(second.weeks);
  });
});
