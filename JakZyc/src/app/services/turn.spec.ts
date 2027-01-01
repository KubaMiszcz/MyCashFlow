import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { ALL_EVENTS_LIST } from '../models/event.model';
import { createGame, playTurns } from '../testing/game-test-setup';
import { GameService } from './game.service';

const CINEMA = 27; // mandatory, -50

describe('turn integrity', () => {

  const player = (game: GameService) => game.player$.value;
  const show = (game: GameService, eventId: number) =>
    game.currentEvent$.next({ ...ALL_EVENTS_LIST.find(e => e.id === eventId)! });

  it('should not start another turn before the current one is resolved', () => {
    const { game } = createGame();
    let cardsShown = 0;
    game.showNextTurnModalE$.subscribe(() => cardsShown++);

    for (let i = 0; i < 5; i++) {
      game.startNewTurn();
    }

    expect(player(game).age.day).toBe(8);
    expect(player(game).totalCash).toBe(1600);
    expect(cardsShown).toBe(1);
  });

  it('should apply the effects of a card only once', () => {
    const { game } = createGame();
    game.startNewTurn();
    show(game, CINEMA);

    game.finishTurn(DialogResultEnum.Accept);
    game.finishTurn(DialogResultEnum.Accept);

    expect(player(game).totalCash).toBe(1550);
  });

  it('should ignore a decision when no turn is open', () => {
    const { game } = createGame();
    show(game, CINEMA);

    game.finishTurn(DialogResultEnum.Accept);

    expect(player(game).totalCash).toBe(1600);
  });

  it('should keep a mandatory card open when it is rejected', () => {
    const { game } = createGame();
    game.startNewTurn();
    show(game, CINEMA);

    game.finishTurn(DialogResultEnum.Reject);
    game.startNewTurn();

    expect(player(game).age.day).toBe(8);
    game.finishTurn(DialogResultEnum.Accept);
    expect(player(game).totalCash).toBe(1550);
  });

  it('should pay the salary once per month', () => {
    const { game } = createGame();

    playTurns(game, 4);
    game.finishTurn(DialogResultEnum.Accept);

    expect(player(game).totalCash).toBe(2400);
  });
});
