import { Router } from '@angular/router';

import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { ALL_EVENTS_LIST } from '../models/event.model';
import { GAME_GOALS_LIST } from '../models/goal.model';
import { JOBS_LIST } from '../models/job.model';
import { PlayerInfoPageComponent } from '../player-info-page/player-info-page.component';
import { createGame, createGameWith, MemoryStorage } from '../testing/game-test-setup';
import { GameService } from './game.service';

const snapshot = () => JSON.stringify([ALL_EVENTS_LIST, JOBS_LIST, GAME_GOALS_LIST]);
const catalogs = snapshot(); // taken before any game is created

const openPlayerPage = (game: GameService) => {
  const page = new PlayerInfoPageComponent(game, { navigate: () => Promise.resolve(true) } as unknown as Router);
  page.ngOnInit();
  return page;
};

const select = (id: number) => ({ target: { value: String(id) } });

describe('player state', () => {

  it('should not write the drawn salary or costs into the catalogs', () => {
    createGame();

    expect(snapshot()).toBe(catalogs);
  });

  it('should keep a custom goal and the chosen job out of the catalogs', () => {
    const { game } = createGame();
    const page = openPlayerPage(game);

    page.selectJob(select(5));
    page.selectGoal(select(1));
    page.player.job.salary = 1;
    page.player.goal!.name = 'mój cel';
    page.player.goal!.price = 123;
    page.onSavePlayerInfo();

    expect(snapshot()).toBe(catalogs);
    expect(game.player$.value.goal!.name).toBe('mój cel');
  });

  it('should keep a dream picked from the list after a reload', () => {
    const storage = new MemoryStorage();
    const { game } = createGame(undefined, {}, storage);
    const picked = GAME_GOALS_LIST[3];

    openPlayerPage(game).selectGoal(select(picked.id));

    expect(createGame(undefined, {}, storage).game.player$.value.goal).toEqual(picked);
  });

  it('should not leave a character without a name', () => {
    const { game } = createGame();
    const page = openPlayerPage(game);

    page.player.name = '   ';
    page.onSavePlayerInfo();

    expect(game.player$.value.name).toBe('Gracz 1');
  });

  it('should keep the drawn salary when the drawn job is selected again', () => {
    const { game } = createGame();
    const page = openPlayerPage(game);
    const drawn = page.player.job.salary;

    page.selectJob(select(5));
    page.selectJob(select(1));

    expect(page.player.job.salary).toBe(drawn);
  });

  it('should give every game its own player, including nested objects', () => {
    const first = createGame().game.player$.value;
    first.job.salary = 1;
    first.goal!.name = 'zmieniony';
    first.age.year = 99;
    first.incomes[0].value = 1;

    const second = createGame().game.player$.value;

    expect(second).not.toBe(first);
    expect(second.job.salary).toBe(3700);
    expect(second.goal!.name).toBe(GAME_GOALS_LIST[0].name);
    expect(second.age.year).toBe(20);
    expect(second.incomes.map(i => i.value)).toEqual([second.job.salary]);
    expect(second.expenses.length).toBe(1);
    expect(second.assets).toEqual([]);
  });

  it('should leave the catalogs untouched after events are resolved', () => {
    const { game } = createGame();

    for (let turn = 0; turn < 8; turn++) {
      game.startNewTurn();
      game.finishTurn(DialogResultEnum.Accept);
    }

    expect(snapshot()).toBe(catalogs);
  });
  it('should show the player\'s own salary and living costs on the information cards', () => {
    const game = createGameWith(1600);
    const [salary] = game.player$.value.incomes;
    const [costs] = game.player$.value.expenses;

    expect(game.describeItem(salary)).toEqual(expect.objectContaining({ name: 'Wypłata', value: 1600, monthlyProfit: 1600 }));
    expect(game.describeItem(costs)).toEqual(expect.objectContaining({ name: 'Wydatki domowe', value: -800, monthlyProfit: -800 }));
  });

  it('should show the catalog price on the information card of a purchase', () => {
    const { game } = createGame();

    const card = game.describeItem({ name: 'Nowy toster', value: 150, relatedEventId: 201 });

    expect(card.value).toBe(150);
    expect(card).not.toBe(ALL_EVENTS_LIST.find(e => e.id === 201)!);
  });

});
