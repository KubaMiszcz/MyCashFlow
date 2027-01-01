import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';

import { EventTypeEnum } from '../models/constants/event-type.enum';

import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { PlayerCardComponent } from '../player-card/player-card.component';
import { PlayerInfoPageComponent } from '../player-info-page/player-info-page.component';
import { createGame, FakeRandom, playTurns } from '../testing/game-test-setup';
import { GameService } from './game.service';
import { GameSettingsService } from './game-settings.service';

const thisYear = new Date().getFullYear();

describe('calendar', () => {

  const navBar = (game: GameService) => {
    const bar = new NavBarComponent(game);
    bar.ngOnInit();
    return bar;
  };

  it('should count the days left to the next payday', () => {
    const { game } = createGame();
    const card = new PlayerCardComponent(game, TestBed.inject(GameSettingsService));
    card.player = game.player$.value;
    card.ngOnInit();
    const messages = [card.salaryMessage];

    for (let i = 0; i < 4; i++) {
      playTurns(game, 1);
      messages.push(card.salaryMessage);
    }

    expect(messages).toEqual(['WYPŁATA!', 'wypłata za 21 dni', 'wypłata za 14 dni', 'wypłata za 7 dni', 'WYPŁATA!']);
  });

  it('should move through weeks, months and years', () => {
    const { game } = createGame();
    const bar = navBar(game);
    const dates: string[] = [];

    for (let turn = 1; turn <= 49; turn++) {
      playTurns(game, 1);
      if ([3, 4, 47, 48, 49].includes(turn)) {
        const { year, month, day } = bar.currentDate;
        dates.push(`${year - thisYear}/${month}/${day}`);
      }
    }

    expect(dates).toEqual(['0/0/22', '0/1/1', '0/11/22', '1/0/1', '1/0/8']);
    expect(game.player$.value.age.year).toBe(21);
  });

  it('should not move the calendar when the starting age is edited', () => {
    const { game } = createGame();
    const page = new PlayerInfoPageComponent(game, { navigate: () => Promise.resolve(true) } as unknown as Router);
    page.ngOnInit();
    const bar = navBar(game);

    page.player.age.year = 40;
    page.onSavePlayerInfo();

    expect(bar.currentDate.year).toBe(thisYear);
  });

  it('should keep the previous age when the age field is left empty', () => {
    const { game } = createGame();
    const page = new PlayerInfoPageComponent(game, { navigate: () => Promise.resolve(true) } as unknown as Router);
    page.ngOnInit();

    page.player.age.year = null as unknown as number;
    page.onSavePlayerInfo();

    expect(game.player$.value.age.year).toBe(20);
  });

  it('should still draw a card when the drawn category has none', () => {
    const random = new FakeRandom();
    const { game } = createGame(random);
    const catalog = game.eventList;
    // one roll per catalog entry that matches nothing; later rolls fall back to the lowest one
    random.enqueue(...catalog.map(entry => entry.type === EventTypeEnum.SmallDeal ? 25 : 1));

    game.startNewTurn();

    expect(game.currentEvent$.value.name).toBeTruthy();
  });
});
