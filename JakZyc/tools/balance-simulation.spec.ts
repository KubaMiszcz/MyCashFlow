/*
 * Balance simulation of the economy engine. Not part of the test suite.
 * To run: copy this file to src/app/zz-balance-simulation.spec.ts, run
 * `npx ng test --watch=false --include=src/app/zz-balance-simulation.spec.ts`, read the SIM lines,
 * delete the copy. Same seeds give the same results; it takes a few minutes.
 *
 * A dream is never won here (its price is out of reach), so that one run measures every dream of the
 * catalog: "money" is the first week with cash less the capital owed at the price or above, "selling" the
 * first week in which selling every thing at that moment would get there.
 */
import { dreamFunds, loansOf, monthlyInstalments, netWorth, outstandingPrincipal, saleValueOfAll } from './finance/balance';
import { drawOfferWeeks } from './finance/buyback';
import { costOf } from './finance/card-payment';
import { DialogResultEnum } from './models/constants/dialog-result.enum';
import { ALL_EVENTS_LIST, IEvent } from './models/event.model';
import { GAME_GOALS_LIST } from './models/goal.model';
import { JOBS_LIST } from './models/job.model';
import { IPlayer } from './models/player.model';
import { GameSettingsService } from './services/game-settings.service';
import { GameService } from './services/game.service';
import { HelperService } from './services/helper.service';
import { SaveService } from './services/save.service';

const GAMES = 200;
const MONTH = 4;
const YEAR = 48;
const HORIZON = 10 * YEAR;
/** The first weeks of play, to see whether the strategies already look different. */
const EARLY = 16;
const GOALS = GAME_GOALS_LIST.map(goal => goal.price);
/** Dozorca, Magazynier, Nauczyciel matematyki, Dyrektor firmy. */
const JOBS = [1, 7, 3, 5];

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

const mean = (values: number[]) => values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
const reserve = (game: GameService) => 3 * -game.totalExpenses$.value;
const affordable = (card: IEvent, game: GameService) => game.player$.value.totalCash - costOf(card) >= reserve(game);

/** Expected to pay off: a monthly income, or a resale value above the price. */
const worthwhile = (card: IEvent) =>
  (card.incomeOutcomes ? mean(card.incomeOutcomes) : card.monthlyProfit ?? 0) > 0
  || (!!card.valueOutcomes && 0.8 * mean(card.valueOutcomes) > costOf(card));

const isSpeculation = (id: number) => !!ALL_EVENTS_LIST.find(c => c.id === id)?.valueOutcomes;

/** Speculative items bring money only when sold. */
const sellSpeculations = (game: GameService) => {
  game.player$.value.assets
    .filter(a => isSpeculation(a.relatedEventId!))
    .forEach(a => game.sellAsset(a.assetId!));
};

/** An offer to buy back is taken at the value or above; a thing that earns, only at a quarter above. */
const goodOffer = (card: IEvent, game: GameService) => {
  const player = game.player$.value;
  const earns = player.incomes.some(i => i.assetId === card.assetId);

  return card.value >= card.assetValue! * (earns ? 1.25 : 1);
};

const collectible = (card: IEvent) => (card.type === 'Mały Hajs' || card.type === 'Duży Hajs')
  && !!card.asset && !card.valueOutcomes && !card.incomeOutcomes && !card.monthlyProfit;

/** Buys things of unknown value, borrowing on the card when it has to, and sells them the same week. */
const flip = (card: IEvent, game: GameService) => {
  if (!card.valueOutcomes) {
    return false;
  }
  const offer = game.cardLoan();
  if (offer) {
    game.borrowForCard(offer.minimum);
  }

  return true;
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
  prepaying: { accept: () => false, between: prepayFromSurplus },
  smallDeals: { accept: (card, game) => !!card.cashOnly && worthwhile(card) && affordable(card, game), between: sellSpeculations },
  sensible: { accept: (card, game) => worthwhile(card) && affordable(card, game), between: sellSpeculations },
  leveraged: {
    accept: (card, game) => worthwhile(card)
      && (affordable(card, game) || monthlyInstalments(game.player$.value) < 0.3 * game.player$.value.job.salary),
    between: sellSpeculations,
  },
  collector: { accept: (card, game) => collectible(card) && affordable(card, game) },
  flipper: {
    accept: flip,
    between: game => {
      sellSpeculations(game);
      prepayFromSurplus(game);
    },
  },
  impulsive: { accept: () => true },
};

/** To cover a shortfall: first what costs money or brings the least for its value. */
const sellToStayAfloat = (game: GameService, player: IPlayer) => {
  const yieldOf = (assetId: number, value: number) =>
    [...player.incomes, ...player.expenses].filter(i => i.assetId === assetId).reduce((s, i) => s + i.value, 0) / value;

  while (player.insolvent && player.status === 'playing') {
    const [worst] = [...player.assets].sort((a, b) => yieldOf(a.assetId!, a.value) - yieldOf(b.assetId!, b.value));
    if (!worst || !game.sellAsset(worst.assetId!)) {
      break;
    }
  }
};

const quantile = (values: number[], q: number) =>
  values.length ? [...values].sort((a, b) => a - b)[Math.min(values.length - 1, Math.floor(q * values.length))] : 0;
const median = (values: number[]) => quantile(values, 0.5);
const percent = (values: boolean[]) => values.length ? Math.round(100 * values.filter(Boolean).length / values.length) : 0;
const print = (parts: (string | number)[]) => (globalThis as any).process.stdout.write(parts.join(' ; ') + '\n');

const newGame = (seed: number, jobId: number) => {
  const random = new SeededRandom(seed);
  const game = new GameService(new HelperService(), new GameSettingsService(), random, new SaveService(null));
  game.jobOffers.forEach((offer, i) => offer.salary = JOBS_LIST[i].salary);
  game.player$.value.goal = { id: 0, name: 'poza zasięgiem', description: '', price: 1e12 };
  game.chooseStartingJob(jobId);
  return game;
};

interface IResult {
  bankruptTurn: number;
  /** First week in which each dream was within reach, 0 for never. */
  money: number[];
  selling: number[];
  at5: { cash: number, funds: number, net: number, debt: number } | null;
  early: { funds: number, net: number, debt: number, instalments: number } | null;
  emergencies: number;
  jobLosses: number;
  insolventWeeks: number;
  interest: number;
  offers: number;
  offersTaken: number;
  /** Offers shown in each month of the year. */
  offerMonths: number[];
  /** What the taken offers brought above a quick sale. */
  offerGain: number;
  /** Purchases nobody may refuse, per month of play. */
  impulsePerMonth: number;
}

const play = (name: string, strategy: IStrategy, jobId: number, seed: number): IResult => {
  const game = newGame(seed, jobId);
  const player = game.player$.value;
  const result: IResult = {
    bankruptTurn: 0, money: GOALS.map(() => 0), selling: GOALS.map(() => 0), at5: null, early: null,
    emergencies: 0, jobLosses: 0, insolventWeeks: 0, interest: 0, offers: 0, offersTaken: 0, offerMonths: Array(12).fill(0), offerGain: 0, impulsePerMonth: 0,
  };
  let impulses = 0;
  const measure = (turn: number) => {
    if (player.status !== 'playing' || player.insolvent) {
      return;
    }
    const funds = dreamFunds(player);
    const sold = funds + saleValueOfAll(player, game.settings.saleShare);
    GOALS.forEach((price, i) => {
      if (!result.money[i] && funds >= price) {
        result.money[i] = turn;
      }
      if (!result.selling[i] && sold >= price) {
        result.selling[i] = turn;
      }
    });
  };

  for (let turn = 1; turn <= HORIZON && player.status === 'playing'; turn++) {
    strategy.between?.(game);
    sellToStayAfloat(game, player);
    if (!game.startNewTurn()) {
      break;
    }
    measure(turn);
    if (game.turnPending$.value) {
      const card = game.currentEvent$.value;
      if (card.effect === 'jobLoss') {
        result.jobLosses++;
      }
      const offer = card.effect === 'buyback';
      const accept = !card.isRejectable
        || ((offer && name !== 'impulsive' ? goodOffer(card, game) : strategy.accept(card, game)) && game.cardPlan().possible);
      if (card.type === 'Zakupki') {
        impulses += costOf(card);
      }
      if (offer) {
        result.offers++;
        result.offerMonths[player.age.month]++;
        if (accept) {
          result.offersTaken++;
          result.offerGain += card.value - 0.8 * card.assetValue!;
        }
      }
      game.finishTurn(accept ? DialogResultEnum.Accept : DialogResultEnum.Reject);
    }
    measure(turn);

    if (player.insolvent) {
      result.insolventWeeks++;
    }
    if (turn === EARLY) {
      result.early = {
        funds: dreamFunds(player), net: netWorth(player), debt: outstandingPrincipal(player),
        instalments: 100 * monthlyInstalments(player) / player.job.salary,
      };
    }
    if (turn === 5 * YEAR) {
      result.at5 = { cash: player.totalCash, funds: dreamFunds(player), net: netWorth(player), debt: outstandingPrincipal(player) };
    }
    if ((player.status as string) === 'bankrupt') {
      result.bankruptTurn = turn;
    }
  }

  result.impulsePerMonth = impulses / Math.max(1, player.turnsPlayed / MONTH);
  result.emergencies = player.history.filter(e => e.loanKind === 'emergency').length;
  result.interest = player.history.reduce((sum, e) => sum + (e.interest ?? 0), 0);

  return result;
};

const months = (turns: number[]) => median(turns.map(turn => Math.ceil(turn / MONTH)));

describe('balance simulation', () => {

  it('schedule of offers', () => {
    const random = new SeededRandom(2027);
    const rules = new GameSettingsService().buyback;
    const years = 1000000;
    const count = [0, 0, 0, 0];
    const months = Array(12).fill(0);
    const weeks = Array(4).fill(0);
    for (let year = 0; year < years; year++) {
      const planned = drawOfferWeeks(rules, (a, b) => random.random(a, b));
      count[planned.length]++;
      planned.forEach(week => {
        months[Math.floor(week / 4)]++;
        weeks[week % 4]++;
      });
    }
    const all = months.reduce((a, b) => a + b, 0);
    const share = (n: number, of: number) => (100 * n / of).toFixed(2) + '%';

    print(['SIM', 'schedule', `1: ${share(count[1], years)}`, `2: ${share(count[2], years)}`, `3: ${share(count[3], years)}`,
      `mean ${(all / years).toFixed(3)}`, `months ${months.map(m => share(m, all)).join(' ')}`,
      `weeks ${weeks.map(w => share(w, all)).join(' ')}`]);
    expect(count[0]).toBe(0);
  });

  Object.entries(STRATEGIES).forEach(([name, strategy]) => {
    JOBS.forEach(jobId => {
      it(`${name} ${jobId}`, () => {
        const job = JOBS_LIST.find(j => j.id === jobId)!;
        const games = Array.from({ length: GAMES }, (_, i) => play(name, strategy, jobId, (i + 1) * 7919 + jobId));
        const alive5 = games.map(g => g.at5!).filter(Boolean);
        const early = games.map(g => g.early!).filter(Boolean);
        const reached = (key: 'money' | 'selling') => GOALS.map((_, i) => {
          const turns = games.map(g => g[key][i]).filter(Boolean);
          return `${percent(games.map(g => !!g[key][i]))}%/${turns.length ? months(turns) : '-'}`;
        }).join(' ');
        // job losses: how often a game with many of them ends badly or slowly, against one with few
        const group = (filter: (losses: number) => boolean) => {
          const some = games.filter(g => filter(g.jobLosses));
          const to50 = some.map(g => g.money[1]).filter(Boolean);
          return `n=${some.length} bankrupt ${percent(some.map(g => !!g.bankruptTurn))}% 50k month ${to50.length ? months(to50) : '-'}`;
        };

        print(['SIM', 'outcome', name, job.name, job.salary,
          `bankrupt 5y/10y ${percent(games.map(g => !!g.bankruptTurn && g.bankruptTurn <= 5 * YEAR))}%/${percent(games.map(g => !!g.bankruptTurn))}%`,
          `5y cash p10/med/p90 ${quantile(alive5.map(a => a.cash), 0.1)}/${median(alive5.map(a => a.cash))}/${quantile(alive5.map(a => a.cash), 0.9)}`,
          `funds ${median(alive5.map(a => a.funds))}`, `net ${median(alive5.map(a => a.net))}`, `debt ${median(alive5.map(a => a.debt))}`,
          `emergency ${percent(games.map(g => g.emergencies > 0))}% mean ${mean(games.map(g => g.emergencies)).toFixed(1)}`,
          `insolvent ever ${percent(games.map(g => g.insolventWeeks > 0))}%`,
          `interest mean ${Math.round(mean(games.map(g => g.interest)))}`,
        ]);
        print(['SIM', 'offers', name, job.name, `offered ${mean(games.map(g => g.offers)).toFixed(1)}`,
          `taken ${mean(games.map(g => g.offersTaken)).toFixed(1)}`,
          `by month ${games[0].offerMonths.map((_, m) => games.reduce((sum, g) => sum + g.offerMonths[m], 0)).join(' ')}`, `gain ${Math.round(mean(games.map(g => g.offerGain)))}`,
          `impulse/month ${Math.round(mean(games.map(g => g.impulsePerMonth)))}`]);
        print(['SIM', 'goals', name, job.name, `money ${reached('money')}`, `selling ${reached('selling')}`]);
        print(['SIM', 'early', name, job.name,
          `funds ${median(early.map(e => e.funds))}`, `net ${median(early.map(e => e.net))}`, `debt ${median(early.map(e => e.debt))}`,
          `instalments ${Math.round(median(early.map(e => e.instalments)))}%`]);
        print(['SIM', 'jobloss', name, job.name, `mean ${mean(games.map(g => g.jobLosses)).toFixed(1)}`,
          `0-2: ${group(n => n <= 2)}`, `5+: ${group(n => n >= 5)}`]);
        expect(games.length).toBe(GAMES);
      }, 600000);
    });
  });
});
