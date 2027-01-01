import { createGameWith, loans, openCard, playCard, playTurns } from '../testing/game-test-setup';
import { CAR, COINS, COURSE, FEE, GIFT, STUDIO, TV } from '../testing/test-cards';
import { GameService } from './game.service';

describe('assets and cash flows', () => {

  const player = (game: GameService) => game.player$.value;
  const values = (items: { value: number }[]) => items.map(item => item.value);
  const rich = () => {
    const game = createGameWith(1600);
    player(game).totalCash = 500000; // below the price of the dream
    return game;
  };

  it('should record an asset at its purchase price and its flow separately', () => {
    const game = rich();

    [STUDIO, CAR, COINS].forEach(card => playCard(game, card));

    expect(values(player(game).assets)).toEqual([150000, 5000, 900]);
    expect(values(player(game).incomes)).toEqual([1600, 1500]);
    expect(values(player(game).expenses)).toEqual([-800, -500]);
    expect(game.totalAssets$.value).toBe(155900);
    expect(game.totalIncomes$.value).toBe(3100);
    expect(game.totalExpenses$.value).toBe(-1300);
  });

  it('should record the price, not the price with interest, when a loan pays for it', () => {
    const game = createGameWith(1600);

    playCard(game, TV);

    expect(values(player(game).assets)).toEqual([1000]);
  });

  it('should show the price and the monthly flow on the card of each item', () => {
    const game = rich();
    playCard(game, STUDIO);
    const [asset] = player(game).assets;
    const [, rent] = player(game).incomes;

    expect(game.describeItem(asset)).toEqual(expect.objectContaining({ value: 150000, monthlyProfit: 1500 }));
    expect(game.describeItem(rent).value).toBe(1500);
  });

  it('should sell a thing for 80 % of its value, once', () => {
    const game = createGameWith(1600);
    playCard(game, GIFT);
    const [gift] = player(game).assets;

    expect(game.getSalePrice(gift)).toBe(800);
    expect(game.sellAsset(gift.assetId!)).toBe(true);
    expect(game.sellAsset(gift.assetId!)).toBe(false);

    expect(player(game).totalCash).toBe(2400);
    expect(player(game).assets).toEqual([]);
    expect(player(game).history.at(-1)).toEqual(expect.objectContaining({ kind: 'sale', cashChange: 800 }));
  });

  it('should end the income or the upkeep of a sold thing and keep its loan', () => {
    const game = createGameWith(1600);
    playCard(game, { ...CAR, value: 5000 }); // bought partly on credit
    const debt = loans(game)[0].principal;

    game.sellAsset(player(game).assets[0].assetId!);

    expect(game.totalExpenses$.value).toBe(-800 + loans(game)[0].value);
    expect(loans(game)[0].principal).toBe(debt);
  });

  it('should tell apart two copies of the same thing', () => {
    const game = rich();
    playCard(game, STUDIO);
    playCard(game, STUDIO);

    game.sellAsset(player(game).assets[0].assetId!);

    expect(player(game).assets.length).toBe(1);
    expect(values(player(game).incomes)).toEqual([1600, 1500]);
  });

  it('should not sell what is not property, or while a card is open', () => {
    const game = createGameWith(1600);
    playCard(game, COURSE);
    playCard(game, GIFT);

    expect(player(game).assets.length).toBe(1);
    openCard(game, FEE);
    expect(game.sellAsset(player(game).assets[0].assetId!)).toBe(false);
  });

  it('should not change the price of a thing as time passes', () => {
    const game = createGameWith(1600);
    playCard(game, GIFT);

    playTurns(game, 40);

    expect(game.getSalePrice(player(game).assets[0])).toBe(800);
  });
});
