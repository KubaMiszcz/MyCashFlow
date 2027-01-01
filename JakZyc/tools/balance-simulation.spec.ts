/*
 * Balance simulation for the E1.4 concept audit. Not part of the test suite.
 * To run: copy this file to src/app/zz-balance-simulation.spec.ts, run
 * `npx ng test --watch=false --browsers=ChromeHeadless`, read the SIM lines, delete the copy.
 * Same seeds give the same results.
 */
import { DialogResultEnum } from './models/constants/dialog-result.enum';
import { EventTypeEnum } from './models/constants/event-type.enum';
import { IEvent } from './models/event.model';
import { JOBS_LIST } from './models/job.model';
import { GameSettingsService } from './services/game-settings.service';
import { GameService } from './services/game.service';
import { HelperService } from './services/helper.service';
import { SaveService } from './services/save.service';

const GAMES = 100;
const MONTHS = [12, 60];

class SeededRandom {
  constructor(private state: number) { }

  next(): number {
    let t = (this.state += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Same contract as RandomService (and lodash). */
  random(lower: number, upper?: number): number {
    const [a, b] = upper === undefined ? [0, lower] : [lower, upper];
    return Number.isInteger(a) && Number.isInteger(b)
      ? a + Math.floor(this.next() * (b - a + 1))
      : a + this.next() * (b - a);
  }
}

type Weights = { [type: string]: number };

/** null = the draw the game uses today; otherwise one category per turn with these weights. */
const VARIANTS: { name: string; weights: Weights | null }[] = [
  { name: 'A-today', weights: null },
  { name: 'B-nominal', weights: { small: 12, big: 2, event: 6, purchase: 6, empty: 0 } },
  { name: 'C-proposed', weights: { small: 15, big: 10, event: 35, purchase: 15, empty: 25 } },
];

const STRATEGIES: { [name: string]: (card: IEvent, cash: number) => boolean } = {
  rejectAll: () => false,
  careful: (card, cash) => (card.monthlyProfit ?? 0) > 0 && cash / 2 > card.value,
  acceptAll: () => true,
};

function useWeights(game: GameService, random: SeededRandom, weights: Weights): void {
  const types: [string, EventTypeEnum | null][] = [
    ['small', EventTypeEnum.SmallDeal], ['big', EventTypeEnum.BigDeal], ['event', EventTypeEnum.Event],
    ['purchase', EventTypeEnum.Purchase], ['empty', null],
  ];
  const total = types.reduce((sum, [key]) => sum + weights[key], 0);

  (game as any).drawEvent = (): IEvent => {
    let hit = random.next() * total;
    const [, type] = types.find(([key]) => (hit -= weights[key]) < 0)!;
    if (type === null) {
      return { id: 0, name: 'quiet week', description: '', value: 0, type: EventTypeEnum.Event };
    }
    const list = game.eventList.filter(e => e.type === type);
    return { ...list[random.random(list.length - 1)] };
  };
}

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const share = (values: boolean[]) => Math.round(100 * values.filter(Boolean).length / values.length);

describe('balance simulation', () => {
  VARIANTS.forEach(variant => {
    Object.keys(STRATEGIES).forEach(strategy => {
      JOBS_LIST.filter(job => [1, 3, 9, 5].includes(job.id)).forEach(job => {
        it(`${variant.name} ${strategy} ${job.name}`, () => {
          const results = MONTHS.map(() => ({ cash: [] as number[], balance: [] as number[] }));

          for (let seed = 1; seed <= GAMES; seed++) {
            const random = new SeededRandom(seed * 7919 + job.id);
            const game = new GameService(new HelperService(), new GameSettingsService(), random, new SaveService(null));
            game.jobOffers = JOBS_LIST.map(j => ({ ...j }));
            game.chooseStartingJob(job.id);
            if (variant.weights) {
              useWeights(game, random, variant.weights);
            }

            for (let turn = 1; turn <= MONTHS[MONTHS.length - 1] * 4; turn++) {
              game.startNewTurn();
              const card = game.currentEvent$.value;
              const accept = !card.isRejectable || STRATEGIES[strategy](card, game.player$.value.totalCash);
              game.finishTurn(accept ? DialogResultEnum.Accept : DialogResultEnum.Reject);

              const checkpoint = MONTHS.indexOf(turn / 4);
              if (checkpoint >= 0) {
                results[checkpoint].cash.push(game.player$.value.totalCash);
                results[checkpoint].balance.push(game.totalIncomes$.value + game.totalExpenses$.value);
              }
            }
          }

          const row = results.map((r, i) => [MONTHS[i], median(r.cash), share(r.cash.map(c => c < 0)),
            median(r.balance), share(r.balance.map(b => b < 0))].join(';'));
          console.log(`SIM;${variant.name};${strategy};${job.name};${job.salary};${row.join(';')}`);
          expect(results[0].cash.length).toBe(GAMES);
        });
      });
    });
  });
});
