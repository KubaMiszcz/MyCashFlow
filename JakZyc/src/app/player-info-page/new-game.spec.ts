import { Router } from '@angular/router';

import { createGame, playTurns } from '../testing/game-test-setup';
import { PlayerInfoPageComponent } from './player-info-page.component';

describe('new game button', () => {

  const playedPage = () => {
    const { game } = createGame();
    playTurns(game, 4);
    const page = new PlayerInfoPageComponent(game, {} as Router);
    page.ngOnInit();
    return { game, page };
  };

  it('should keep the current game when the player does not confirm', () => {
    const { game, page } = playedPage();
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    page.onNewGame();

    expect(game.player$.value.turnsPlayed).toBe(4);
  });

  it('should stop following the game once the page is left', () => {
    const { game, page } = playedPage();
    const shown = page.player;

    page.ngOnDestroy();
    game.startNewGame();

    expect(page.player).toBe(shown);
  });

  it('should start a party for several with the chosen turn length, a year by default', () => {
    const { game, page } = playedPage();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    page.selectPlayerCount({ target: { value: '3' } });
    expect(page.newTurnLength).toBe(48);

    page.selectTurnLength({ target: { value: '12' } });
    page.onNewGame();

    expect(game.players.length).toBe(3);
    expect(game.turnLength).toBe(12);
  });

  it('should start over and refresh the form after confirmation', () => {
    const { game, page } = playedPage();
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    page.onNewGame();

    expect(game.player$.value.turnsPlayed).toBe(0);
    expect(page.player).toBe(game.player$.value);
    expect(page.jobList).toBe(game.jobOffers);
    expect(page.isEditionDisabled()).toBe(false);
  });
});
