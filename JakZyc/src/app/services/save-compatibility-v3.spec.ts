import saveFrom027 from '../testing/fixtures/save-v3-0.2.7.json';
import { SAVE_VERSION } from '../models/save-game.model';
import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { createGame, FakeRandom, MemoryStorage, playTurns, SeededRandom } from '../testing/game-test-setup';
import { SAVE_KEY, V3_SAVE_BACKUP_KEY } from './save.service';

// The fixture was written by the released 0.2.7 engine: two players in the middle of their first year,
// loans, things and an open card.
describe('a save from 0.2.7', () => {
  const original = JSON.stringify(saveFrom027);
  const open = (random: { random(lower: number, upper?: number): number } = new FakeRandom()) => {
    const storage = new MemoryStorage();
    storage.setItem(SAVE_KEY, original);

    return { storage, game: createGame(random, {}, storage).game };
  };

  it('should resume with the same money, loans, things and open card', () => {
    const { game } = open();

    game.players.forEach((player, seat) => expect(player).toEqual(saveFrom027.seats[seat].player));
    expect(game.turnPending$.value).toBe(true);
    expect(game.currentEvent$.value).toEqual(saveFrom027.currentEvent);
    expect(game.saveProblem$.value).toBeNull();
    expect(game.loadedOldSave).toBe(false);
  });

  it('should keep a copy of the save before writing the new format', () => {
    const { storage, game } = open();

    game.finishTurn(DialogResultEnum.Accept);

    expect(storage.getItem(V3_SAVE_BACKUP_KEY)).toBe(original);
    expect(JSON.parse(storage.getItem(SAVE_KEY)!).version).toBe(SAVE_VERSION);
  });

  it('should plan offers only for what is left of the year, and play on', () => {
    const { game } = open(new SeededRandom(6));
    game.players.forEach(p => p.goal = { ...p.goal!, price: 10000000 });
    game.finishTurn(DialogResultEnum.Accept);

    playTurns(game, 2);

    game.players.forEach(player => {
      const week = player.age.month * 4 + (player.age.day - 1) / 7;
      expect(player.buybackPlan!.year).toBe(player.age.year);
      player.buybackPlan!.weeks.forEach(planned => expect(planned).toBeGreaterThan(week));
    });
    playTurns(game, 100);
    expect(game.players.every(p => Number.isInteger(p.totalCash))).toBe(true);
  });
});
