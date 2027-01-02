import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { createGameWith, openCard, playTurns } from '../testing/game-test-setup';
import { FEE } from '../testing/test-cards';
import { GameService } from './game.service';

describe('turn integrity', () => {

  const player = (game: GameService) => game.player$.value;

  it('should not start another turn before the current one is resolved', () => {
    const game = createGameWith(1600);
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
    const game = createGameWith(1600);
    openCard(game, FEE);

    game.finishTurn(DialogResultEnum.Accept);
    game.finishTurn(DialogResultEnum.Accept);

    expect(player(game).totalCash).toBe(1550);
  });

  it('should ignore a decision when no turn is open', () => {
    const game = createGameWith(1600);
    game.currentEvent$.next({ ...FEE });

    game.finishTurn(DialogResultEnum.Accept);

    expect(player(game).totalCash).toBe(1600);
  });

  it('should keep a mandatory card open when it is rejected', () => {
    const game = createGameWith(1600);
    openCard(game, FEE);

    game.finishTurn(DialogResultEnum.Reject);
    game.startNewTurn();

    expect(player(game).age.day).toBe(8);
    game.finishTurn(DialogResultEnum.Accept);
    expect(player(game).totalCash).toBe(1550);
  });

  it('should pay the salary once per month', () => {
    const game = createGameWith(1600);

    playTurns(game, 4);
    game.finishTurn(DialogResultEnum.Accept);

    expect(player(game).totalCash).toBe(2400);
  });

  it('should refuse money operations while a card is open', () => {
    const game = createGameWith(1600);
    openCard(game, FEE);

    expect(game.canAct).toBe(false);
    expect(game.borrow(500)).toBe(false);
    expect(player(game).totalCash).toBe(1600);
  });
});
