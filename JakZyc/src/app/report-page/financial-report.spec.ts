import { TestBed } from '@angular/core/testing';

import { PlnPipePipe } from '../pipes/pln.pipe';
import { GameService } from '../services/game.service';
import { createGame, createGameWith, FakeRandom, playCard, playTurns, setSalary } from '../testing/game-test-setup';
import { FEE, TV } from '../testing/test-cards';
import { ChartComponent } from '../chart/chart.component';
import { buildReport } from './financial-report';
import { ReportPageComponent } from './report-page.component';

describe('financial report', () => {

  const report = (game: GameService) => buildReport(game.player$.value, game.settings.credit, game.settings.saleShare);

  it('should describe a new game without any history', () => {
    const game = createGameWith(1600);

    game.player$.value.goal = { ...game.player$.value.goal!, name: 'Rower', price: 5000 };

    expect(report(game)).toEqual({
      dream: { name: 'Rower', price: 5000, funds: 1600, missing: 3400 },
      cash: 1600, monthlyIncomes: 1600, monthlyExpenses: -800, monthlyBalance: 800,
      loans: [], debt: 0, leftToPay: 0, monthlyInstalments: 0, instalmentShare: 0, interestPaid: 0, interestAhead: 0, emergencyLoans: { count: 0, total: 0 },
      assets: 0, netWorth: 1600, liquidationValue: 1600, creditLimit: 16000, availableCredit: 16000, months: [], recent: null,
      series: { cash: [], monthlyChange: [], netWorth: [], debt: [] },
    });
  });

  it('should leave borrowed money out of the way to the dream', () => {
    const game = createGameWith(1600);
    game.player$.value.goal = { ...game.player$.value.goal!, price: 5000 };

    game.borrow(10000);

    expect(report(game).cash).toBe(11600);
    expect(report(game).dream).toEqual(expect.objectContaining({ funds: 1600, missing: 3400 }));
  });

  it('should sum up loans, months and recent changes from what happened', () => {
    const game = createGameWith(1600);
    playCard(game, TV); // three instalments of 339
    playCard(game, FEE);
    playTurns(game, 2); // the first payday

    const result = report(game);

    expect(result.loans).toEqual([{
      name: 'Kredyt na zakupy: Telewizor na raty', rate: 0.1, instalment: 339, monthsLeft: 2, principal: 669, leftToPay: 678,
    }]);
    expect(result).toEqual(expect.objectContaining({
      debt: 669, leftToPay: 678, monthlyInstalments: 339, instalmentShare: 21, interestPaid: 8, interestAhead: 9,
      monthlyBalance: 461, assets: 1000, netWorth: 2011 + 1000 - 669, liquidationValue: 2011 + 800 - 669,
      creditLimit: 16800, availableCredit: 16131,
    }));
    expect(result.months).toEqual([{ month: 1, cashAtEnd: 2011, change: 411, debtAtEnd: 669, netWorthAtEnd: 2342 }]);
    expect(result.series.cash.map(p => p.x)).toEqual([1, 2, 3, 4]);
    expect(result.series.cash.at(-1)).toEqual({ x: 4, y: 2011 });
    expect(result.series.debt).toEqual([{ x: 1, y: 1000 }, { x: 2, y: 1000 }, { x: 3, y: 1000 }, { x: 4, y: 669 }]);
    expect(result.series.netWorth.at(-1)).toEqual({ x: 4, y: 2342 });
    expect(result.series.monthlyChange).toEqual([{ x: 1, y: 411 }]);
    expect(result.recent).toEqual({
      months: 1, cashChange: 411, paydays: 461, cards: -50, payoffs: 0, borrowed: 0, sales: 0, newInstalments: 339,
      loansFinished: 0, biggestSpending: [{ label: 'Opłata', amount: 50 }],
    });
  });

  it('should show borrowing, prepaying and selling apart from the cards', () => {
    const game = createGameWith(1600);
    playCard(game, TV);
    game.borrow(2000);
    game.prepay(2, 500);
    game.sellAsset(1);

    expect(report(game).recent).toEqual(expect.objectContaining({ borrowed: 2000, payoffs: -500, sales: 800 }));
  });

  it('should count the loans the bank granted by itself', () => {
    const game = createGameWith(1600);
    playTurns(game, 3);
    game.player$.value.totalCash = -1000;
    playTurns(game, 1); // the payday leaves 200 missing; a tenth of the limit is lent

    expect(report(game).emergencyLoans).toEqual({ count: 1, total: 1600 });
  });

  it('should cover only the last three months in the recent changes', () => {
    const game = createGameWith(1600);
    playCard(game, FEE);
    playTurns(game, 19); // five months

    const result = report(game);

    expect(result.months.map(m => m.month)).toEqual([1, 2, 3, 4, 5]);
    expect(result.recent).toEqual(expect.objectContaining({ months: 3, cards: 0, paydays: 2400, biggestSpending: [] }));
  });

  it('should not make up debt or net worth for weeks saved without them', () => {
    const game = createGameWith(1600);
    playTurns(game, 3);
    const old = game.player$.value.history;
    old.forEach(entry => { delete entry.debtAfter; delete entry.netWorthAfter; });
    playTurns(game, 2);

    const result = report(game);

    expect(result.series.cash.map(p => p.x)).toEqual([1, 2, 3, 4, 5]);
    expect(result.series.debt.map(p => p.x)).toEqual([4, 5]);
    expect(result.series.netWorth.map(p => p.x)).toEqual([4, 5]);
  });

  it('should keep the bars readable and the lines whole in a long game', () => {
    const game = createGameWith(1600);
    playTurns(game, 400);

    const result = report(game);

    expect(result.months.length).toBe(100);
    expect(result.series.monthlyChange.length).toBe(24);
    expect(result.series.monthlyChange.at(-1)!.x).toBe(100);
    expect(result.series.cash.length).toBe(400);
  });

  it('should render on its own screen', () => {
    const { game } = createGame(new FakeRandom(), { declarations: [ReportPageComponent, ChartComponent, PlnPipePipe] });
    setSalary(game, 1600);
    playCard(game, TV);

    const fixture = TestBed.createComponent(ReportPageComponent);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent!;
    expect(text).toContain('Kredyt na zakupy: Telewizor na raty');
    expect(text).toContain('Co się zmieniło');
    expect((fixture.nativeElement as HTMLElement).querySelector('.missing-history')).toBeNull();
    const charts = (fixture.nativeElement as HTMLElement).querySelectorAll('app-chart svg');
    expect(charts.length).toBe(4);
    expect(text).toContain('Majątek netto');
  });
});
