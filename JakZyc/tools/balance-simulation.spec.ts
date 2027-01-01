/*
 * Balance simulation of the economy engine. Not part of the test suite.
 * To run: copy this file to src/app/zz-balance-simulation.spec.ts, run
 * `npx ng test --watch=false --include=**\/zz-balance-simulation.spec.ts`, read the SIM lines,
 * delete the copy. Same seeds give the same results.
 */
import { loansOf, netWorth, monthlyInstalments } from './finance/balance';
import { costOf } from './finance/card-payment';
import { DialogResultEnum } from './models/constants/dialog-result.enum';
import { IEvent } from './models/event.model';
import { JOBS_LIST } from './models/job.model';
import { GameSettingsService } from './services/game-settings.service';
import { GameService } from './services/game.service';
import { HelperService } from './services/helper.service';
import { SaveService } from './services/save.service';

const GAMES = 200;
const YEAR = 48;
const HORIZON = 10 * YEAR;
const THRESHOLDS = [50000, 100000, 200000, 500000, 1000000];
/** Dozorca w sklepie, Nauczyciel matematyki, Dyrektor firmy: the lowest, a middle and the highest pay. */
const JOBS = [1, 3, 5];

class SeededRandom {
  constructor(private state: number) { }

  next(): number {
    let t = (this.state += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Same contract as RandomService. */
  random(lower: number, upper?: number): number {
    const [a, b] = upper === undefined ? [0, lower] : [lower, upper];
    return Number.isInteger(a) && Number.isInteger(b)
      ? a + Math.floor(this.next() * (b - a + 1))
      : a + this.next() * (b - a);
  }
}

interface IStrategy {
  accept: (card: IEvent, game: GameService) => boolean;
  between?: (game: GameService) => void;
}

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
const expenses = (game: GameService) => -game.totalExpenses$.value;
const reserve = (game: GameService) => 3 * expenses(game);
const affordable = (card: IEvent, game: GameService) => game.player$.value.totalCash - costOf(card) >= reserve(game);

/** Expected to pay off: a monthly income, or a resale value above the price. */
const worthwhile = (card: IEvent) =>
  (card.incomeOutcomes ? mean(card.incomeOutcomes) : card.monthlyProfit ?? 0) > 0
  || (!!card.valueOutcomes && 0.8 * mean(card.valueOutcomes) > costOf(card));

/** Speculative items bring money only when sold. */
const sellSpeculations = (game: GameService) => {
  const player = game.player$.value;
  player.assets
    .filter(a => a.relatedEventId! >= 300 && a.relatedEventId! < 311)
    .forEach(a => game.sellAsset(a.assetId!));
};

const prepayFromSurplus = (game: GameService) => {
  const player = game.player$.value;
  const [loan] = loansOf(player).sort((a, b) => b.rate! - a.rate!);
  const spare = player.totalCash - reserve(game);
  if (loan && spare >= 100) {
    game.prepay(loan.loanId!, Math.min(loan.principal!, spare));
  }
};

const STRATEGIES: { [name: string]: IStrategy } = {
  careful: { accept: () => false },
  sensible: { accept: (card, game) => worthwhile(card) && affordable(card, game), between: sellSpeculations },
  prepaying: {
    accept: (card, game) => worthwhile(card) && affordable(card, game),
    between: game => { sellSpeculations(game); prepayFromSurplus(game); },
  },
  leveraged: {
    accept: (card, game) => worthwhile(card)
      && (affordable(card, game) || monthlyInstalments(game.player$.value) < 0.3 * game.player$.value.job.salary),
    between: sellSpeculations,
  },
  impulsive: { accept: () => true },
};

const quantile = (values: number[], q: number) =>
  values.length ? [...values].sort((a, b) => a - b)[Math.min(values.length - 1, Math.floor(q * values.length))] : 0;
const median = (values: number[]) => quantile(values, 0.5);
const percent = (values: boolean[]) => values.length ? Math.round(100 * values.filter(Boolean).length / values.length) : 0;

const newGame = (seed: number, jobId: number) => {
  const random = new SeededRandom(seed);
  const game = new GameService(new HelperService(), new GameSettingsService(), random, new SaveService(null));
  game.jobOffers.forEach((offer, i) => offer.salary = JOBS_LIST[i].salary);
  game.chooseStartingJob(jobId);
  return game;
};

describe('balance simulation', () => {
  const categories: { [type: string]: number } = {};

  Object.entries(STRATEGIES).forEach(([name, strategy]) => {
    JOBS.forEach(jobId => {
      it(`${name} ${jobId}`, () => {
        const job = JOBS_LIST.find(j => j.id === jobId)!;
        const games: any[] = [];

        for (let seed = 1; seed <= GAMES; seed++) {
          const game = newGame(seed * 7919 + jobId, jobId);
          const player = game.player$.value;
          player.goal!.price = 1e12; // never won: the thresholds are measured instead
          const result = {
            cashAfterYear: 0, cashAfterFive: 0, netAfterFive: 0, bankruptTurn: 0, jobLosses: 0,
            peakShare: 0, reached: THRESHOLDS.map(() => 0), oneOff: 0, months: 0,
          };

          for (let turn = 1; turn <= HORIZON && player.status === 'playing'; turn++) {
            strategy.between?.(game);
            while (player.insolvent && player.assets.length) {
              game.sellAsset(player.assets[0].assetId!);
            }
            if (!game.startNewTurn()) {
              break;
            }
            if (game.turnPending$.value) {
              const card = game.currentEvent$.value;
              categories[card.type!] = (categories[card.type!] ?? 0) + 1;
              if (card.effect === 'jobLoss') {
                result.jobLosses++;
              }
              const accept = !card.isRejectable || (strategy.accept(card, game) && game.cardPlan().possible);
              if (accept && !card.isRejectable) {
                result.oneOff += costOf(card);
              }
              game.finishTurn(accept ? DialogResultEnum.Accept : DialogResultEnum.Reject);
            }

            result.peakShare = Math.max(result.peakShare, 100 * monthlyInstalments(player) / job.salary);
            THRESHOLDS.forEach((threshold, i) => {
              if (!result.reached[i] && player.totalCash >= threshold) {
                result.reached[i] = turn;
              }
            });
            if (turn === YEAR) {
              result.cashAfterYear = player.totalCash;
            }
            if (turn === 5 * YEAR) {
              result.cashAfterFive = player.totalCash;
              result.netAfterFive = netWorth(player);
            }
            if ((player.status as string) === 'bankrupt') {
              result.bankruptTurn = turn;
            }
          }

          result.months = player.turnsPlayed / 4;
          games.push({ ...result, emergencies: player.history.filter(e => e.loanKind === 'emergency').length });
        }

        const alive5 = games.filter(g => !g.bankruptTurn || g.bankruptTurn > 5 * YEAR);
        const alive1 = games.filter(g => !g.bankruptTurn || g.bankruptTurn > YEAR);
        const losses = (filter: (n: number) => boolean) => percent(games.filter(g => filter(g.jobLosses)).map(g => !!g.bankruptTurn));
        console.log([
          'SIM', name, job.name, job.salary,
          `bankrupt 1y ${percent(games.map(g => !!g.bankruptTurn && g.bankruptTurn <= YEAR))}%`,
          `5y ${percent(games.map(g => !!g.bankruptTurn && g.bankruptTurn <= 5 * YEAR))}%`,
          `10y ${percent(games.map(g => !!g.bankruptTurn))}%`,
          `median bankrupt month ${median(games.filter(g => g.bankruptTurn).map(g => Math.ceil(g.bankruptTurn / 4)))}`,
          `cash 1y ${median(alive1.map(g => g.cashAfterYear))}`,
          `cash 5y p10 ${quantile(alive5.map(g => g.cashAfterFive), 0.1)} median ${median(alive5.map(g => g.cashAfterFive))} p90 ${quantile(alive5.map(g => g.cashAfterFive), 0.9)}`,
          `net 5y ${median(alive5.map(g => g.netAfterFive))}`,
          `emergency any ${percent(games.map(g => g.emergencies > 0))}% mean ${mean(games.map(g => g.emergencies)).toFixed(1)}`,
          `peak instalment/salary median ${Math.round(median(games.map(g => g.peakShare)))}%`,
          `mandatory one-off per month ${Math.round(mean(games.map(g => g.oneOff / Math.max(1, g.months))))}`,
          `job losses mean ${mean(games.map(g => g.jobLosses)).toFixed(1)} bankrupt with 0: ${losses(n => n === 0)}% with 3+: ${losses(n => n >= 3)}%`,
          ...THRESHOLDS.map((t, i) => `reach ${t / 1000}k ${percent(games.map(g => !!g.reached[i]))}% month ${median(games.filter(g => g.reached[i]).map(g => Math.ceil(g.reached[i] / 4)))}`),
        ].join(' ; '));
        expect(games.length).toBe(GAMES);
      });
    });
  });

  it('categories', () => {
    const total = Object.values(categories).reduce((a, b) => a + b, 0);
    console.log('SIM ; categories ; ' + Object.entries(categories)
      .map(([type, n]) => `${type} ${(100 * n / total).toFixed(1)}%`).join(' ; '));
  });

  it('what borrowed money alone can buy in the first week', () => {
    JOBS.forEach(jobId => {
      const game = newGame(1, jobId);
      const player = game.player$.value;
      const most = player.totalCash + game.availableCredit();
      player.goal!.price = most;

      game.borrow(game.availableCredit());

      console.log(`SIM ; borrowed win ; ${player.job.name} ; any dream up to ${most} is won at once`);
      expect(player.status).toBe('won');
    });
  });
});
