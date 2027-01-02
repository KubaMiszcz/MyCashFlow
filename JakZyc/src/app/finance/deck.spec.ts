import { EventTypeEnum } from '../models/constants/event-type.enum';
import { IncomeTypeEnum } from '../models/constants/income-type.enum';
import { EVENT_TYPES_LIST } from '../models/event-type.model';
import { ALL_EVENTS_LIST } from '../models/event.model';
import { createEmptyPlayer } from '../models/player.model';
import { SeededRandom } from '../testing/game-test-setup';
import { FEE, JOB_LOSS, STREAMING } from '../testing/test-cards';
import { drawCard, drawCategory, eligibleCards } from './deck';

const deck = ALL_EVENTS_LIST.filter(e => e.id > 0 || e.type === EventTypeEnum.Quiet);

/** Rolls the given numbers in order. */
const rolls = (...values: number[]) => () => values.shift()!;

describe('drawing the card of a turn', () => {

  it('should give every category its share of the rolls', () => {
    const count: Record<string, number> = {};
    for (let hit = 1; hit <= 100; hit++) {
      const type = drawCategory(EVENT_TYPES_LIST, rolls(hit));
      count[type] = (count[type] ?? 0) + 1;
    }

    expect(count).toEqual({
      [EventTypeEnum.SmallDeal]: 15,
      [EventTypeEnum.BigDeal]: 10,
      [EventTypeEnum.Event]: 35,
      [EventTypeEnum.Purchase]: 15,
      [EventTypeEnum.Quiet]: 25,
    });
  });

  it('should keep those shares however many cards a category holds', () => {
    const random = new SeededRandom(5);
    const count: Record<string, number> = {};
    const turns = 20000;
    for (let turn = 0; turn < turns; turn++) {
      const card = drawCard(deck, EVENT_TYPES_LIST, createEmptyPlayer(), (a, b) => random.random(a, b));
      count[card.type!] = (count[card.type!] ?? 0) + 1;
    }

    EVENT_TYPES_LIST.forEach(({ type, probabilityRate }) =>
      expect(Math.abs(100 * count[type] / turns - probabilityRate), type).toBeLessThan(1.5));
  });

  it('should show a quiet week when the drawn category has no card left', () => {
    const quietOnly = deck.filter(e => e.type === EventTypeEnum.Quiet);

    expect(drawCard(quietOnly, EVENT_TYPES_LIST, createEmptyPlayer(), rolls(1)).type).toBe(EventTypeEnum.Quiet);
  });

  it('should not bring back a card before its cooldown passes, unless nothing else is left', () => {
    const player = createEmptyPlayer();
    const washer = { ...FEE, id: 1, cooldown: 10 };
    const other = { ...FEE, id: 2 };
    player.turnsPlayed = 15;
    player.takenCards = { 1: 6 };

    expect(eligibleCards([washer, other], EventTypeEnum.Event, player)).toEqual([other]);
    expect(eligibleCards([washer], EventTypeEnum.Event, player)).toEqual([washer]);
    player.turnsPlayed = 16;
    expect(eligibleCards([washer, other], EventTypeEnum.Event, player)).toEqual([washer, other]);
  });

  it('should not repeat a subscription that is still running, nor a one-time offer', () => {
    const player = createEmptyPlayer();
    player.expenses = [{ name: 'x', value: -50, type: IncomeTypeEnum.Subscription, relatedEventId: STREAMING.id, duration: 2 }];
    const training = { ...FEE, id: 3, once: true };
    player.takenCards = { 3: 1 };

    expect(eligibleCards([STREAMING], EventTypeEnum.Purchase, player)).toEqual([]);
    expect(eligibleCards([training], EventTypeEnum.Event, player)).toEqual([]);
  });

  it('should not take the job away from someone who has none', () => {
    const player = createEmptyPlayer();
    player.unemployedPaydays = 1;
    const loss = { ...JOB_LOSS, requiresJob: true };

    expect(eligibleCards([loss], EventTypeEnum.Event, player)).toEqual([]);
  });

  it('should draw the length of a job loss from one to three months', () => {
    const catalog = [{ ...JOB_LOSS, months: undefined }];
    // category 30 = events, card 1, then the months
    const months = [1, 2, 3].map(m => drawCard(catalog, EVENT_TYPES_LIST, createEmptyPlayer(), rolls(30, 1, m)).months);

    expect(months).toEqual([1, 2, 3]);
    expect(catalog[0].months).toBeUndefined();
  });
});
