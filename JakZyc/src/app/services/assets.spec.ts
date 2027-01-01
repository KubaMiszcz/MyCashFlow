import { createGame, playCard } from '../testing/game-test-setup';
import { GameService } from './game.service';

const STUDIO_FLAT = 3; // costs 150000, earns 1500 a month
const CAR = 12; // costs 5000, costs 500 a month
const COIN_COLLECTION = 70; // costs 5000, no monthly flow
const TV = 51; // costs 1000, bought with a loan here

describe('assets and cash flows', () => {

  const gameWith = (cash: number, ...cards: number[]): GameService => {
    const { game } = createGame();
    game.player$.value.totalCash = cash;
    cards.forEach(card => playCard(game, card));
    return game;
  };

  const values = (items: { value: number }[]) => items.map(item => item.value);

  it('should record an asset at its purchase price and its flow separately', () => {
    const game = gameWith(1000000, STUDIO_FLAT, CAR, COIN_COLLECTION);
    const player = game.player$.value;

    expect(values(player.assets)).toEqual([150000, 5000, 5000]);
    expect(values(player.incomes)).toEqual([1600, 1500]);
    expect(values(player.expenses)).toEqual([-800, -500]);
    expect(game.totalAssets$.value).toBe(160000);
    expect(game.totalIncomes$.value).toBe(3100);
    expect(game.totalExpenses$.value).toBe(-1300);
  });

  it('should record the price, not the price with interest, when a loan pays for it', () => {
    const game = gameWith(1600, TV);

    expect(values(game.player$.value.assets)).toEqual([1000]);
  });

  it('should show the price and the monthly flow on the card of each item', () => {
    const game = gameWith(1000000, STUDIO_FLAT);
    const [asset] = game.player$.value.assets;
    const [, rent] = game.player$.value.incomes;

    expect(game.describeItem(asset)).toEqual(jasmine.objectContaining({ value: 150000, monthlyProfit: 1500 }));
    expect(game.describeItem(rent)).toEqual(jasmine.objectContaining({ value: 150000, monthlyProfit: 1500 }));
  });
});
