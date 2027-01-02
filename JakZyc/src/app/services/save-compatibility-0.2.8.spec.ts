import saveFrom028 from '../testing/fixtures/save-v4-0.2.8.json';
import { createGame, loans, MemoryStorage, playTurns, SeededRandom } from '../testing/game-test-setup';
import { SAVE_KEY } from './save.service';

// The fixture was written by the released 0.2.8 engine: two players with monthly turns, the first one
// with a cash loan and two things, the second one half way through their month.
describe('a save from 0.2.8', () => {
  const open = () => {
    const storage = new MemoryStorage();
    storage.setItem(SAVE_KEY, JSON.stringify(saveFrom028));

    return createGame(new SeededRandom(9), {}, storage).game;
  };

  it('should resume with the same money, loans, things and turn', () => {
    const game = open();

    game.players.forEach((player, seat) => expect(player).toEqual(saveFrom028.seats[seat].player));
    expect([game.turnLength, game.currentSeat, game.weeksLeftInTurn]).toEqual([4, 1, 2]);
    expect(game.saveProblem$.value).toBeNull();
    expect(game.loadedOldSave).toBe(false);
  });

  it('should let the loan be repaid in part and the things be sold', () => {
    const game = open();
    game.players.forEach(p => p.goal = { ...p.goal!, price: 10000000 });
    playTurns(game, 2); // the second player's month ends
    game.confirmHandover();
    const player = game.player$.value;
    const loan = loans(game).at(-1)!;
    const owed = loan.principal!;
    const cash = player.totalCash;

    expect(game.prepay(loan.loanId!, Math.round(owed * 0.2))).toBe(true);
    expect(game.sellAssets(player.assets.map(a => a.assetId!))).toBe(true);

    expect(loan.principal).toBe(owed - Math.round(owed * 0.2));
    expect(player.totalCash).toBe(cash - Math.round(owed * 0.2) + 1600);
    expect(player.assets).toEqual([]);
  });
});
