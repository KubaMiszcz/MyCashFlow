import { availableCredit, loansOf, outstandingPrincipal } from '../finance/balance';
import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { IncomeTypeEnum } from '../models/constants/income-type.enum';
import { createGame, MemoryStorage, SeededRandom } from '../testing/game-test-setup';
import { GameService } from './game.service';

describe('long play', () => {

  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

  /** Things that have to stay true after any sequence of moves. */
  const check = (game: GameService, startingCash: number[], context: string) => {
    game.players.forEach((player, seat) => {
      expect(player.totalCash, context + ' cash vs history')
        .toBe(startingCash[seat] + sum(player.history.map(e => e.cashChange)));
      loansOf(player).forEach(loan => {
        expect(loan.principal! > 0 && loan.duration! >= 1 && loan.value < 0, context + ' loan ' + JSON.stringify(loan)).toBe(true);
      });
      const ids = loansOf(player).map(e => e.loanId);
      expect(new Set(ids).size, context + ' loan ids').toBe(ids.length);
      const assetIds = player.assets.map(a => a.assetId);
      expect(new Set(assetIds).size, context + ' asset ids').toBe(assetIds.length);
      [...player.incomes, ...player.expenses].filter(i => i.assetId !== undefined).forEach(flow =>
        expect(assetIds, context + ' flow without its thing').toContain(flow.assetId));
      player.expenses.filter(e => e.type === IncomeTypeEnum.Subscription)
        .forEach(s => expect(s.duration! >= 1, context + ' subscription').toBe(true));
      expect(availableCredit(player, game.settings.credit)).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(player.totalCash) && Number.isInteger(outstandingPrincipal(player)), context + ' whole złoty').toBe(true);
    });
    expect(game.totalExpenses$.value, context + ' totals').toBe(sum(game.player$.value.expenses.map(e => e.value)));
    expect(game.saveProblem$.value, context + ' save').toBeNull();
  };

  [{ seed: 11, players: 1 }, { seed: 23, players: 2 }, { seed: 31, players: 4 }, { seed: 47, players: 8 }]
    .forEach(({ seed, players }) => {
      it(`should stay consistent through 2000 random moves with reloads (${players} players)`, () => {
        const random = new SeededRandom(seed);
        const storage = new MemoryStorage();
        let game = createGame(random, {}, storage).game;
        let startingCash: number[] = [];
        let games = 0;
        let cards = 0;
        const newGame = () => {
          game.startNewGame(players);
          game.players.forEach(p => p.goal = { ...p.goal!, price: 60000 });
          startingCash = game.players.map(p => p.totalCash);
          games++;
        };
        newGame();

        for (let move = 1; move <= 2000; move++) {
          if (game.isOver) {
            check(game, startingCash, 'end of game ' + games);
            expect(game.startNewTurn()).toBe(false);
            newGame();
          }
          game.confirmHandover();
          const player = game.player$.value;

          // something done with money between the weeks
          const roll = random.next();
          const loan = loansOf(player)[0];
          if (roll < 0.05) {
            game.borrow(random.random(100, 20000));
          } else if (roll < 0.1 && loan) {
            game.prepay(loan.loanId!, random.random(1, loan.principal!));
          } else if (roll < 0.13 && loan) {
            game.payOffLoan(loan.loanId!);
          } else if ((roll < 0.18 || player.insolvent) && player.assets.length) {
            game.sellAsset(player.assets[0].assetId!);
          }
          if (game.isOver || game.handover$.value || player.insolvent) {
            continue;
          }

          expect(game.startNewTurn()).toBe(true);
          if (game.turnPending$.value) {
            cards++;
            if (random.next() < 0.05) {
              game = createGame(random, {}, storage).game; // reload with the card open
            }
            const possible = game.cardPlan().possible;
            const rejected = game.currentEvent$.value.isRejectable && (!possible || random.next() < 0.6);
            expect(game.finishTurn(rejected ? DialogResultEnum.Reject : DialogResultEnum.Accept),
              'move ' + move + ' ' + game.currentEvent$.value.name).toBe(true);
          }
          if (move % 100 === 0) {
            check(game, startingCash, 'move ' + move);
          }
        }

        expect(cards).toBeGreaterThan(1000);
      }, 30000); // thousands of moves: near the 5 s default on a slower machine
    });
});
