import { SAVE_VERSION } from '../models/save-game.model';
import saveFrom026 from '../testing/fixtures/save-v1-0.2.6.json';
import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { createGame, FakeRandom, MemoryStorage, playTurns } from '../testing/game-test-setup';
import { OLD_SAVE_BACKUP_KEY, SAVE_KEY } from './save.service';

// The fixture was written by the 0.2.6 code on Angular 12, before the migration.
describe('saves written before the new economy', () => {

  const original = JSON.stringify(saveFrom026);

  const open = (storage = new MemoryStorage(), fill = true) => {
    if (fill) {
      storage.setItem(SAVE_KEY, original);
    }

    return { storage, game: createGame(new FakeRandom(), {}, storage).game };
  };

  it('should load the whole party with its money, history and open card', () => {
    const { game } = open();

    expect(game.saveProblem$.value).toBeNull();
    expect(game.loadedOldSave).toBe(true);
    expect(game.players.map(p => [p.totalCash, p.turnsPlayed, p.assets.length])).toEqual([[2308, 5, 1], [15083, 4, 1], [2350, 4, 0]]);
    expect(game.players.map(p => p.status)).toEqual(['playing', 'playing', 'playing']);
    expect(game.currentSeat).toBe(0);
    expect(game.turnPending$.value).toBe(true);
    expect(game.currentEvent$.value.name).toBe('Kolekcja monet');
  });

  it('should keep the dreams the games were started with', () => {
    const { game } = open();

    expect(game.players.map(p => [p.goal!.id, p.goal!.name, p.goal!.price]))
      .toEqual((saveFrom026 as any).seats.map((s: any) => [s.player.goal.id, s.player.goal.name, s.player.goal.price]));
  });

  it('should keep the terms of loans already taken', () => {
    const { game } = open();

    const loans = game.players.flatMap(p => p.expenses.filter(e => e.loanKind));
    const before = (saveFrom026 as any).seats.flatMap((s: any) => s.player.expenses.filter((e: any) => e.type === 'Kredyt'));

    expect(loans.length).toBe(before.length);
    loans.forEach((loan, i) => {
      expect([loan.value, loan.duration]).toEqual([before[i].value, before[i].duration]);
      expect([loan.principal, loan.rate, loan.loanKind]).toEqual([-before[i].value * before[i].duration, 0, 'legacy']);
      expect(loan.name).not.toMatch(/\(\d+mc/);
    });
  });

  it('should charge an old loan as before until it ends', () => {
    const { game } = open();
    game.finishTurn(DialogResultEnum.Reject);
    const player = game.players[0];
    const [loan] = player.expenses.filter(e => e.loanKind);
    const months = loan.duration!;
    const instalment = -loan.value;
    player.totalCash = 100000;

    playTurns(game, months * 4 * 3); // three players take turns

    const paid = -player.history.slice(-1000).reduce((sum, e) => sum + (e.instalments ?? 0), 0);
    expect(paid).toBe(instalment * months);
    expect(player.expenses.filter(e => e.loanKind === 'legacy')).toEqual([]);
  });

  it('should let the open card be resolved and the game go on', () => {
    const { game } = open();

    expect(game.finishTurn(DialogResultEnum.Reject)).toBe(true);
    expect(game.currentSeat).toBe(1);
    game.confirmHandover();
    expect(game.startNewTurn()).toBe(true);
  });

  it('should give an item for an old card that is accepted', () => {
    const { game } = open();
    const player = game.players[0];
    player.totalCash = 100000;

    game.finishTurn(DialogResultEnum.Accept);

    expect(player.assets.at(-1)!.name).toBe('Kolekcja monet');
    expect(new Set(player.assets.map(a => a.assetId)).size).toBe(player.assets.length);
  });

  it('should keep a copy of the old save before writing the new format', () => {
    const { storage, game } = open();
    expect(storage.getItem(SAVE_KEY)).toBe(original); // reading alone changes nothing

    game.finishTurn(DialogResultEnum.Reject);

    expect(storage.getItem(OLD_SAVE_BACKUP_KEY)).toBe(original);
    expect(JSON.parse(storage.getItem(SAVE_KEY)!).version).toBe(SAVE_VERSION);
    expect(open(storage, false).game.loadedOldSave).toBe(false);
  });
});
