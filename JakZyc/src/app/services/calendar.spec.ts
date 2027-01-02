import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';

import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { PlayerCardComponent } from '../player-card/player-card.component';
import { PlayerInfoPageComponent } from '../player-info-page/player-info-page.component';
import { createGame, dreamOutOfReach, playTurns } from '../testing/game-test-setup';
import { GameSettingsService } from './game-settings.service';

const thisYear = new Date().getFullYear();

describe('calendar', () => {

  const navBar = () => {
    const bar = TestBed.runInInjectionContext(() => new NavBarComponent());
    bar.ngOnInit();
    return bar;
  };

  it('should count the days left to the next payday', () => {
    const { game } = createGame();
    dreamOutOfReach(game);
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
    dreamOutOfReach(game);
    const bar = navBar();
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
    dreamOutOfReach(game);
    const page = new PlayerInfoPageComponent(game, { navigate: () => Promise.resolve(true) } as unknown as Router);
    page.ngOnInit();
    const bar = navBar();

    page.player.age.year = 40;
    page.onSavePlayerInfo();

    expect(bar.currentDate.year).toBe(thisYear);
  });

  it('should keep the previous age when the age field is left empty', () => {
    const { game } = createGame();
    dreamOutOfReach(game);
    const page = new PlayerInfoPageComponent(game, { navigate: () => Promise.resolve(true) } as unknown as Router);
    page.ngOnInit();

    page.player.age.year = null as unknown as number;
    page.onSavePlayerInfo();

    expect(game.player$.value.age.year).toBe(20);
  });
});
