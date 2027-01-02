import { availableCredit } from '../finance/balance';
import { drawBuyback } from '../finance/buyback';
import { drawCard } from '../finance/deck';
import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { EVENT_TYPES_LIST } from '../models/event-type.model';
import { ALL_EVENTS_LIST, BUYBACK_EVENT_ID } from '../models/event.model';
import { createEmptyPlayer, IPlayer } from '../models/player.model';
import { createGame, createGameWith, loans, MemoryStorage, playCard, SeededRandom } from '../testing/game-test-setup';
import { CAR, COINS, GIFT, STUDIO, TV } from '../testing/test-cards';
import { GameSettingsService } from './game-settings.service';
import { GameService } from './game.service';

const rules = new GameSettingsService().buyback;

const owner = (...values: number[]): IPlayer => ({
  ...createEmptyPlayer(),
  assets: values.map((value, i) => ({ name: `rzecz ${i + 1}`, value, assetId: i + 1, paid: value / 2 })),
});

/** Puts a drawn offer for the first thing on the table, at the given position of the share list. */
const offer = (game: GameService, share: number) => {
  game.startNewTurn();
  const card = drawBuyback(ALL_EVENTS_LIST, game.player$.value, { ...rules, chancePercent: 100 },
    (lower, upper) => upper === rules.shares.length - 1 ? rules.shares.indexOf(share) : lower)!;
  game.currentEvent$.next(card);

  return card;
};

describe('an offer to buy back a thing', () => {
  it('should offer 90 % to 140 % of the real value in steps of 5, each about as often', () => {
    const random = new SeededRandom(3);
    const count = new Map<number, number>();
    for (let i = 0; i < 11000; i++) {
      const card = drawBuyback(ALL_EVENTS_LIST, owner(1000), { ...rules, chancePercent: 100 },
        (a, b) => random.random(a, b))!;
      count.set(card.value, (count.get(card.value) ?? 0) + 1);
    }

    expect([...count.keys()].sort((a, b) => a - b))
      .toEqual([900, 950, 1000, 1050, 1100, 1150, 1200, 1250, 1300, 1350, 1400]);
    count.forEach(times => expect(Math.abs(times - 1000)).toBeLessThan(120));
  });

  it('should be one event in twenty, which is one offer in about 57 weeks', () => {
    const random = new SeededRandom(11);
    const player = owner(1000);
    const weeks = 60000;
    let offers = 0;
    for (let week = 0; week < weeks; week++) {
      const card = drawCard(ALL_EVENTS_LIST.filter(e => e.id > 0), EVENT_TYPES_LIST, player,
        (a, b) => random.random(a, b), { repeatGap: 12, buyback: rules });
      offers += card.id === BUYBACK_EVENT_ID ? 1 : 0;
    }

    expect(weeks / offers).toBeGreaterThan(50);
    expect(weeks / offers).toBeLessThan(65);
  });

  it('should not come without anything to sell', () => {
    const roll = () => 100;

    expect(drawBuyback(ALL_EVENTS_LIST, createEmptyPlayer(), rules, roll)).toBeNull();
    const unsellable = { ...owner(), assets: [{ name: 'kurs', value: 500, assetId: 1, unsellable: true }] };
    expect(drawBuyback(ALL_EVENTS_LIST, unsellable, rules, roll)).toBeNull();
  });

  it('should pay the offered price, remove the thing and its income, and keep the loan', () => {
    const game = createGameWith(20000);
    playCard(game, STUDIO); // 150000, mostly on credit
    const debt = loans(game)[0].principal;
    const cash = game.player$.value.totalCash;
    const limit = game.creditLimit();
    const card = offer(game, 120);

    expect(card.value).toBe(180000);
    expect(game.cardPlan()).toEqual({ cost: 0, fromCash: 0, loan: 0, possible: true });
    expect(game.finishTurn(DialogResultEnum.Accept)).toBe(true);

    const player = game.player$.value;
    expect(player.totalCash).toBe(cash + 180000);
    expect(player.assets).toEqual([]);
    expect(player.incomes.length).toBe(1);
    expect(loans(game)[0].principal).toBe(debt);
    // 80 % of the value and ten incomes of the sold flat are gone from the limit
    expect(game.creditLimit()).toBe(limit - 120000 - 15000);
    expect(availableCredit(player, game.settings.credit)).toBeGreaterThanOrEqual(0);
    expect(player.history.at(-1)).toEqual(expect.objectContaining({ kind: 'sale', cashChange: 180000, accepted: true }));
  });

  it('should change nothing when turned down', () => {
    const game = createGameWith(10000);
    playCard(game, CAR);
    const assets = [...game.player$.value.assets];
    const cash = game.player$.value.totalCash;
    offer(game, 140);

    expect(game.finishTurn(DialogResultEnum.Reject)).toBe(true);

    expect(game.player$.value.assets).toEqual(assets);
    expect(game.player$.value.totalCash).toBe(cash);
  });

  it('should cover presents, and remember what was paid for a thing', () => {
    const game = createGameWith(1600);
    playCard(game, GIFT);

    const card = offer(game, 90);

    expect([card.value, card.assetValue, card.paid]).toEqual([900, 1000, 0]);
  });

  it('should keep the offer through a reload', () => {
    const storage = new MemoryStorage();
    const { game, random } = createGame(undefined, {}, storage);
    playCard(game, GIFT);
    game.players.forEach(p => p.goal = { ...p.goal!, price: 10000000 });
    random.enqueue(30, 100, 0, 7); // an event, an offer, the first thing, 125 %
    game.startNewTurn();
    const shown = game.currentEvent$.value;
    expect([shown.id, shown.value]).toEqual([BUYBACK_EVENT_ID, 1250]);

    const resumed = createGame(undefined, {}, storage).game;

    expect(resumed.turnPending$.value).toBe(true);
    expect(resumed.currentEvent$.value).toEqual(shown);
    expect(resumed.finishTurn(DialogResultEnum.Accept)).toBe(true);
    expect(resumed.player$.value.assets).toEqual([]);
  });

  it('should belong to the player whose turn it is', () => {
    const game = createGameWith(1600);
    game.startNewGame(2);
    game.players.forEach(p => p.goal = { ...p.goal!, price: 10000000 });
    playCard(game, GIFT); // the first player's
    game.confirmHandover();

    const other = drawBuyback(ALL_EVENTS_LIST, game.player$.value, { ...rules, chancePercent: 100 }, a => a);

    expect(other).toBeNull();
  });
});

describe('a thing of unknown value', () => {
  it('should get a lasting value when bought and say what it is', () => {
    const storage = new MemoryStorage();
    const game = createGameWith(1600, undefined, storage);
    playCard(game, COINS); // pays 500, the first outcome is 900

    const player = game.player$.value;
    expect(player.assets.map(a => [a.value, a.paid])).toEqual([[900, 500]]);
    expect(player.appraisal).toEqual({ name: COINS.name, paid: 500, value: 900 });
    expect(createGame(undefined, {}, storage).game.player$.value.assets[0].value).toBe(900);

    playCard(game, TV);
    expect(game.player$.value.appraisal).toBeNull();
    expect(game.player$.value.assets[0].value).toBe(900);
  });
});
