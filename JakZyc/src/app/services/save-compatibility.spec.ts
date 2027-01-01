import saveFrom026 from '../testing/fixtures/save-v1-0.2.6.json';
import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { createGame, FakeRandom, MemoryStorage } from '../testing/game-test-setup';
import { SAVE_KEY } from './save.service';

// The fixture was written by the 0.2.6 code on Angular 12, before the migration.
describe('saves written before the migration', () => {

  const open = () => {
    const storage = new MemoryStorage();
    storage.setItem(SAVE_KEY, JSON.stringify(saveFrom026));

    return { storage, game: createGame(new FakeRandom(), {}, storage).game };
  };

  it('should load the whole party with its loans, history and open card', () => {
    const { game } = open();

    expect(game.saveProblem$.value).toBeNull();
    expect(game.players.map(p => [p.totalCash, p.turnsPlayed, p.assets.length])).toEqual([[2308, 5, 1], [15083, 4, 1], [2350, 4, 0]]);
    expect(game.currentSeat).toBe(0);
    expect(game.turnPending$.value).toBe(true);
    expect(game.currentEvent$.value.name).toBe('Kolekcja monet');
  });

  it('should let the open card be resolved and the game go on', () => {
    const { game } = open();

    expect(game.finishTurn(DialogResultEnum.Reject)).toBe(true);
    expect(game.currentSeat).toBe(1);
    expect(game.startNewTurn()).toBe(true);
  });
});
