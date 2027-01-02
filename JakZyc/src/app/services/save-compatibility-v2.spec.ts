import saveFrom026 from '../testing/fixtures/save-v2-0.2.6.json';
import { availableCredit } from '../finance/balance';
import { SAVE_VERSION } from '../models/save-game.model';
import { buildReport } from '../report-page/financial-report';
import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { createGame, FakeRandom, MemoryStorage, playTurns } from '../testing/game-test-setup';
import { SAVE_KEY, V2_SAVE_BACKUP_KEY } from './save.service';

// The fixture was written by the released 0.2.6 engine: two players, 60 weeks, loans, things and an open card.
describe('a save from 0.2.6', () => {
  const original = JSON.stringify(saveFrom026);
  const open = (storage = new MemoryStorage(), fill = true) => {
    if (fill) {
      storage.setItem(SAVE_KEY, original);
    }

    return { storage, game: createGame(new FakeRandom(), {}, storage).game };
  };

  it('should resume with the same money, loans, things and open card, without an old-save notice', () => {
    const { game } = open();

    game.players.forEach((player, seat) => {
      const saved = saveFrom026.seats[seat].player;
      expect(player.totalCash).toBe(saved.totalCash);
      expect(player.expenses).toEqual(saved.expenses);
      expect(player.assets).toEqual(saved.assets);
      expect(player.seenCards).toEqual({});
    });
    expect(game.turnPending$.value).toBe(true);
    expect(game.currentEvent$.value).toEqual(saveFrom026.currentEvent);
    expect(game.loadedOldSave).toBe(false);
    expect(game.saveProblem$.value).toBeNull();
  });

  it('should keep a copy of the save before writing the new format', () => {
    const { storage, game } = open();
    expect(storage.getItem(SAVE_KEY)).toBe(original);

    game.finishTurn(DialogResultEnum.Accept);

    expect(storage.getItem(V2_SAVE_BACKUP_KEY)).toBe(original);
    expect(JSON.parse(storage.getItem(SAVE_KEY)!).version).toBe(SAVE_VERSION);
    expect(open(storage, false).game.players[0].history.length).toBeGreaterThan(30);
  });

  it('should play on, with the limit and the report worked out from what is there', () => {
    const { game } = open();
    game.players.forEach(p => p.goal = { ...p.goal!, price: 10000000 });
    game.finishTurn(DialogResultEnum.Accept);

    playTurns(game, 40);

    game.players.forEach(player => {
      expect(availableCredit(player, game.settings.credit)).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(player.totalCash)).toBe(true);
      expect(() => buildReport(player, game.settings.credit, game.settings.saleShare)).not.toThrow();
    });
  });
});
