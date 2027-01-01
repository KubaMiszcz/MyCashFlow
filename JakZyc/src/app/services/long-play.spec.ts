import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { IncomeTypeEnum } from '../models/constants/income-type.enum';
import { createGame, MemoryStorage } from '../testing/game-test-setup';
import { GameService } from './game.service';

/** Repeatable pseudo-random numbers with the contract of RandomService. */
class SeededRandom {
  constructor(private state: number) { }

  next(): number {
    this.state = (this.state * 48271) % 2147483647;
    return this.state / 2147483647;
  }

  random(lower: number, upper?: number): number {
    const [a, b] = upper === undefined ? [0, lower] : [lower, upper];
    return Number.isInteger(a) && Number.isInteger(b) ? a + Math.floor(this.next() * (b - a + 1)) : a + this.next() * (b - a);
  }
}

describe('long play', () => {

  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

  /** Things that have to stay true after any sequence of moves. */
  const check = (game: GameService, startingCash: number[], context: string) => {
    game.players.forEach((player, seat) => {
      expect(player.totalCash).withContext(context + ' cash vs history')
        .toBeCloseTo(startingCash[seat] + sum(player.history.map(e => e.cashChange)), 6);
      player.expenses.filter(e => e.type === IncomeTypeEnum.Loan).forEach(loan => {
        expect(loan.duration! >= 1 && loan.duration! <= 12).withContext(context + ' loan duration').toBeTrue();
      });
      const ids = player.expenses.filter(e => e.type === IncomeTypeEnum.Loan).map(e => e.loanId);
      expect(new Set(ids).size).withContext(context + ' loan ids').toBe(ids.length);
    });
    expect(game.totalExpenses$.value).withContext(context + ' totals').toBe(sum(game.player$.value.expenses.map(e => e.value)));
    expect(game.totalAssets$.value).withContext(context + ' assets').toBe(sum(game.player$.value.assets.map(e => e.value)));
    expect(game.saveProblem$.value).withContext(context + ' save').toBeNull();
  };

  [{ seed: 11, players: 1 }, { seed: 23, players: 3 }, { seed: 47, players: 8 }].forEach(({ seed, players }) => {
    it(`should stay consistent through 600 random turns with reloads (${players} players)`, () => {
      const random = new SeededRandom(seed);
      const storage = new MemoryStorage();
      let game = createGame(random as any, {}, storage).game;
      game.startNewGame(players);
      const startingCash = game.players.map(p => p.totalCash);

      for (let turn = 1; turn <= 600; turn++) {
        expect(game.startNewTurn()).toBeTrue();
        if (random.next() < 0.05) {
          game = createGame(random as any, {}, storage).game; // reload with the card open
        }
        const rejected = game.currentEvent$.value.isRejectable && random.next() < 0.8;
        expect(game.finishTurn(rejected ? DialogResultEnum.Reject : DialogResultEnum.Accept)).toBeTrue();

        const loan = game.player$.value.expenses.find(e => e.type === IncomeTypeEnum.Loan);
        if (loan && random.next() < 0.1) {
          game.payOffLoan(loan.loanId!);
        }
        if (turn % 50 === 0) {
          check(game, startingCash, 'turn ' + turn);
        }
      }

      expect(sum(game.players.map(p => p.turnsPlayed))).toBe(600);
    });
  });
});
