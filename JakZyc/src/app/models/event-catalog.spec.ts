import { costOf } from '../finance/card-payment';
import { drawCard, eligibleCards } from '../finance/deck';
import { createGame, createGameWith, playCard, playTurns, SeededRandom } from '../testing/game-test-setup';
import { DialogResultEnum } from './constants/dialog-result.enum';
import { EventTypeEnum } from './constants/event-type.enum';
import { EVENT_TYPES_LIST } from './event-type.model';
import { ALL_EVENTS_LIST, IEvent } from './event.model';
import { createEmptyPlayer } from './player.model';

const { SmallDeal, BigDeal, Event: Happening, Purchase } = EventTypeEnum;

const cards = ALL_EVENTS_LIST.filter(e => e.id > 0);
const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
const offers = cards.filter(c => c.type === SmallDeal || c.type === BigDeal);
const earns = (c: IEvent) => c.incomeOutcomes ? mean(c.incomeOutcomes) : c.monthlyProfit ?? 0;

describe('the card catalog', () => {
  it('should give every card its own id', () => {
    expect(new Set(ALL_EVENTS_LIST.map(c => c.id)).size).toBe(ALL_EVENTS_LIST.length);
  });

  it('should let the player refuse only investments and speculations', () => {
    cards.forEach(card => {
      const offer = card.type === SmallDeal || card.type === BigDeal;
      expect(!!card.isRejectable, card.name).toBe(offer);
    });
  });

  it('should keep a big purchase voluntary, to be sold for 80 % or to a buyer for 90 to 140 %', () => {
    const car = cards.find(c => c.name === 'Używany samochód')!;
    const { saleShare, buyback } = createGame().game.settings;

    expect([car.isRejectable, car.asset, car.cashOnly]).toEqual([true, true, undefined]);
    expect(saleShare).toBe(0.8);
    expect(buyback.shares).toEqual([90, 95, 100, 105, 110, 115, 120, 125, 130, 135, 140]);
  });

  it('should keep losing the job about as likely among events as before new cards were added', () => {
    const happenings = cards.filter(c => c.type === Happening);
    const weight = (list: IEvent[]) => list.reduce((sum, c) => sum + (c.weight ?? 1), 0);
    const share = weight(happenings.filter(c => c.effect === 'jobLoss')) / weight(happenings);

    // 2 of 72 in 0.2.6
    expect(share).toBeGreaterThan(0.025);
    expect(share).toBeLessThan(0.035);
  });

  it('should price purchases above zero or start a subscription', () => {
    cards.filter(c => c.type === Purchase).forEach(card =>
      expect(card.value > 0 || card.effect === 'subscription', card.name).toBe(true));
  });

  it('should say the same number of months as it charges', () => {
    cards.filter(c => c.months).forEach(card => {
      const said = card.description.match(/(\d+) (miesięcy|miesiące)/);
      if (said) {
        expect(Number(said[1]), card.name).toBe(card.months);
      }
      if (/na rok/i.test(card.name + card.description)) {
        expect(card.months, card.name).toBe(12);
      }
    });
    // „pół roku, pierwszy miesiąc gratis”
    expect(cards.find(c => c.id === 216)!.months).toBe(5);
  });

  it('should name the range the value of a speculation can really have', () => {
    cards.filter(c => c.valueOutcomes).forEach(card => {
      const said = card.description.match(/od (\d+) do (\d+) zł/)!;
      expect(said, card.name).toBeTruthy();
      expect([Number(said[1]), Number(said[2])], card.name)
        .toEqual([Math.min(...card.valueOutcomes!), Math.max(...card.valueOutcomes!)]);
    });
  });

  it('should have offers in every price band', () => {
    [[100, 500], [500, 2000], [2000, 5000], [5000, 10000], [10000, 20000], [20000, 50000], [50000, 100000]]
      .forEach(([from, to]) => {
        const band = offers.filter(c => c.value > from && c.value <= to);
        expect(band.length, `${from}-${to}`).toBeGreaterThanOrEqual(3);
      });
  });

  it('should leave a real risk of loss and no sure profit in the new speculations', () => {
    cards.filter(c => c.valueOutcomes && c.id >= 320 && c.type !== Happening).forEach(card => {
      // sold at once for 80 %, on average nothing is gained
      expect(0.8 * mean(card.valueOutcomes!), card.name).toBeLessThan(card.value);
      expect(Math.min(...card.valueOutcomes!), card.name).toBeLessThan(card.value);
      expect(Math.max(...card.valueOutcomes!), card.name).toBeGreaterThan(card.value);
    });
  });

  it('should keep every monthly income below 2 % of the price', () => {
    offers.filter(c => c.asset).forEach(card => {
      const highest = card.incomeOutcomes ? Math.max(...card.incomeOutcomes) : card.monthlyProfit ?? 0;
      expect(highest, card.name).toBeLessThan(0.02 * card.value);
      if (highest > 0) {
        expect(earns(card), card.name).toBeGreaterThan(0);
      }
    });
  });

  it('should draw amounts inside their ranges, whatever the salary', () => {
    const random = new SeededRandom(7);
    const player = createEmptyPlayer();
    player.job.salary = 5000;
    const drawn = cards.filter(c => c.range || c.salaryPercent || c.monthlyRange);
    expect(drawn.length).toBeGreaterThan(20);

    drawn.forEach(card => {
      const seen = new Set<number>();
      for (let i = 0; i < 300; i++) {
        const copy = drawCard([card], EVENT_TYPES_LIST.map(t => ({ ...t, probabilityRate: t.type === card.type ? 100 : 0 })),
          player, (a, b) => random.random(a, b));
        const value = card.monthlyRange ? copy.monthlyProfit! : copy.value;
        seen.add(value);
        const ends = card.range ?? card.monthlyRange
          ?? card.salaryPercent!.map(p => Math.sign(card.value) * player.job.salary * p / 100);
        expect(value, card.name).toBeGreaterThanOrEqual(Math.min(...ends));
        expect(value, card.name).toBeLessThanOrEqual(Math.max(...ends));
        expect(Math.abs(value % 10), card.name).toBe(0);
        expect(costOf(copy), card.name).toBeGreaterThanOrEqual(0);
      }
      expect(seen.size, card.name).toBeGreaterThan(3);
    });
    expect(ALL_EVENTS_LIST.find(c => c.id === 501)!.value).toBe(-250);
  });

  it('should not show a card again for a while, unless the category has nothing else', () => {
    const player = createEmptyPlayer();
    const [first, second] = cards.filter(c => c.type === Happening);
    player.turnsPlayed = 20;
    player.seenCards = { [first.id]: 10 };

    expect(eligibleCards([first, second], Happening, player, 12)).toEqual([second]);
    expect(eligibleCards([first], Happening, player, 12)).toEqual([first]);
    player.turnsPlayed = 22;
    expect(eligibleCards([first, second], Happening, player, 12)).toEqual([first, second]);
  });

  it('should rarely repeat a card within twelve weeks of real play', () => {
    const { game } = createGame(new SeededRandom(17));
    game.players.forEach(p => p.goal = { ...p.goal!, price: 10000000 });
    const last = new Map<number, number>();
    let shown = 0;
    let repeats = 0;
    for (let week = 1; week <= 480 && game.startNewTurn(); week++) {
      const card = game.currentEvent$.value;
      if (card.id > 0) {
        shown++;
        repeats += week - (last.get(card.id) ?? -100) < 12 ? 1 : 0;
        last.set(card.id, week);
      }
      game.finishTurn(card.isRejectable ? DialogResultEnum.Reject : DialogResultEnum.Accept);
      game.player$.value.insolvent = false;
    }

    expect(shown).toBeGreaterThan(250);
    expect(repeats).toBe(0);
  });

  it('should pay an income for a while and leave it out of the credit limit', () => {
    const game = createGameWith(2000);
    const job = { ...ALL_EVENTS_LIST.find(c => c.id === 541)!, monthlyProfit: 500 };
    const limit = game.creditLimit();

    playCard(game, job);
    expect(game.creditLimit()).toBe(limit);
    expect(game.player$.value.incomes.map(i => [i.value, i.duration])).toEqual([[2000, undefined], [500, 3]]);
    expect(eligibleCards([job], Happening, game.player$.value)).toEqual([]);

    const cash = game.player$.value.totalCash;
    playTurns(game, 3); // the first payday
    expect(game.player$.value.totalCash - cash).toBeGreaterThanOrEqual(2000 + 500 - 1000);
    playTurns(game, 8);
    expect(game.player$.value.incomes.length).toBe(1);
    const paid = game.player$.value.history.filter(e => e.kind === 'payday').map(e => e.incomes);
    expect(paid).toEqual([2500, 2500, 2500]);
  });
});
