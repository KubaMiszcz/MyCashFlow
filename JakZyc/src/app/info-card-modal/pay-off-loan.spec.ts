import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { IncomeTypeEnum } from '../models/constants/income-type.enum';
import { GameService } from '../services/game.service';
import { createGame, playCard } from '../testing/game-test-setup';
import { InfoCardModalComponent } from './info-card-modal.component';

const TV = 51; // 1000 PLN, financed: 12 instalments of 92, 1104 to pay off
const STUDIO_FLAT = 3; // 150000 PLN, earns 1500 a month

describe('paying a loan off early', () => {

  const loans = (game: GameService) => game.player$.value.expenses.filter(e => e.type === IncomeTypeEnum.Loan);

  const openCard = (game: GameService) => {
    const modal = { open: () => ({ close: () => { } }) } as unknown as NgbModal;
    const card = new InfoCardModalComponent(game, modal);
    card.ngOnInit();
    return card;
  };

  const gameWithTwoTvLoans = () => {
    const { game } = createGame();
    playCard(game, TV);
    playCard(game, TV);
    game.player$.value.totalCash = 5000;
    return game;
  };

  it('should repay only the chosen contract, even when another one has the same name', () => {
    const game = gameWithTwoTvLoans();
    const [first, second] = loans(game);
    expect(second.name).toBe(first.name);
    const card = openCard(game);

    game.showInfoCard(second);
    card.onPayLoan();

    expect(loans(game)).toEqual([first]);
    expect(game.player$.value.totalCash).toBe(5000 - 1104);
  });

  it('should charge only once when the payoff is requested again', () => {
    const game = gameWithTwoTvLoans();
    const card = openCard(game);
    game.showInfoCard(loans(game)[0]);

    card.onPayLoan();
    card.onPayLoan();

    expect(loans(game).length).toBe(1);
    expect(game.player$.value.totalCash).toBe(5000 - 1104);
  });

  it('should update monthly expenses and notify the screens immediately', () => {
    const game = gameWithTwoTvLoans();
    const card = openCard(game);
    let updates = 0;
    game.player$.subscribe(() => updates++);

    game.showInfoCard(loans(game)[0]);
    card.onPayLoan();

    expect(game.totalExpenses$.value).toBe(-892);
    expect(updates).toBe(2);
  });

  it('should keep the asset and its income when its loan is repaid', () => {
    const { game } = createGame();
    playCard(game, STUDIO_FLAT);
    game.player$.value.totalCash = 500000;
    const card = openCard(game);
    const incomes = [...game.player$.value.incomes];
    const assets = [...game.player$.value.assets];

    game.showInfoCard(loans(game)[0]);
    card.onPayLoan();

    expect(loans(game)).toEqual([]);
    expect(game.player$.value.incomes).toEqual(incomes);
    expect(game.player$.value.assets).toEqual(assets);
  });

  it('should refuse a payoff the button does not allow', () => {
    const { game } = createGame();
    playCard(game, TV);
    game.player$.value.totalCash = 1104; // not more than the amount left
    const card = openCard(game);

    game.showInfoCard(loans(game)[0]);
    expect(card.isLoanPayable).toBe(false);
    card.onPayLoan();

    expect(loans(game).length).toBe(1);
    expect(game.player$.value.totalCash).toBe(1104);
  });
});
