import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { GameService } from '../services/game.service';
import { createGameWith, loans, playCard } from '../testing/game-test-setup';
import { GIFT, STUDIO, TV } from '../testing/test-cards';
import { InfoCardModalComponent } from './info-card-modal.component';

describe('the information card of a position', () => {

  const openDialog = (game: GameService) => {
    const modal = { open: () => ({ close: () => { } }) } as unknown as NgbModal;
    const card = new InfoCardModalComponent(game, modal);
    card.ngOnInit();
    return card;
  };

  const gameWithTwoTvLoans = () => {
    const game = createGameWith(1600);
    playCard(game, TV);
    playCard(game, TV);
    game.player$.value.totalCash = 5000;
    return game;
  };

  it('should repay only the chosen contract, even when another one has the same name', () => {
    const game = gameWithTwoTvLoans();
    const [first, second] = loans(game);
    expect(second.name).toBe(first.name);
    const card = openDialog(game);

    game.showInfoCard(second);
    card.onPayLoan();

    expect(loans(game)).toEqual([first]);
    expect(game.player$.value.totalCash).toBe(5000 - 1000);
  });

  it('should charge only once when the payoff is requested again', () => {
    const game = gameWithTwoTvLoans();
    const card = openDialog(game);
    game.showInfoCard(loans(game)[0]);

    card.onPayLoan();
    card.onPayLoan();

    expect(loans(game).length).toBe(1);
    expect(game.player$.value.totalCash).toBe(5000 - 1000);
  });

  it('should update monthly expenses and notify the screens immediately', () => {
    const game = gameWithTwoTvLoans();
    const card = openDialog(game);
    let updates = 0;
    game.player$.subscribe(() => updates++);

    game.showInfoCard(loans(game)[0]);
    card.onPayLoan();

    expect(game.totalExpenses$.value).toBe(-800 - 339);
    expect(updates).toBe(2);
  });

  it('should keep the asset and its income when its loan is repaid', () => {
    const game = createGameWith(1600);
    game.player$.value.totalCash = 150000 - 10000;
    playCard(game, STUDIO); // 10000 borrowed
    game.player$.value.totalCash = 500000;
    const card = openDialog(game);
    const incomes = [...game.player$.value.incomes];
    const assets = [...game.player$.value.assets];

    game.showInfoCard(loans(game)[0]);
    card.onPayLoan();

    expect(loans(game)).toEqual([]);
    expect(game.player$.value.incomes).toEqual(incomes);
    expect(game.player$.value.assets).toEqual(assets);
  });

  it('should refuse a payoff the button does not allow', () => {
    const game = createGameWith(1600);
    playCard(game, TV);
    game.player$.value.totalCash = 999;
    const card = openDialog(game);

    game.showInfoCard(loans(game)[0]);
    expect(card.isLoanPayable).toBe(false);
    card.onPayLoan();

    expect(loans(game).length).toBe(1);
    expect(game.player$.value.totalCash).toBe(999);
  });

  it('should sell a thing only after a second click', () => {
    const game = createGameWith(1600);
    playCard(game, GIFT);
    const card = openDialog(game);
    game.showInfoCard(game.player$.value.assets[0]);
    expect(card.salePrice).toBe(800);

    card.onSell();
    expect(game.player$.value.assets.length).toBe(1);
    card.onSell();

    expect(game.player$.value.assets).toEqual([]);
    expect(game.player$.value.totalCash).toBe(2400);
  });

  it('should offer no sale for a position that is not a thing', () => {
    const game = createGameWith(1600);
    const card = openDialog(game);

    game.showInfoCard(game.player$.value.incomes[0]);

    expect(card.salePrice).toBeNull();
  });
});
