import { TestBed } from '@angular/core/testing';

import { PlnPipePipe } from '../pipes/pln.pipe';
import { createGame, FakeRandom, playCard, playTurns } from '../testing/game-test-setup';
import { buildReport } from './financial-report';
import { ReportPageComponent } from './report-page.component';

const TV = 51;
const CINEMA = 27;

describe('financial report', () => {

  it('should describe a new game without any history', () => {
    const { game } = createGame();

    expect(buildReport(game.player$.value)).toEqual({
      cash: 1600, monthlyIncomes: 1600, monthlyExpenses: -800, monthlyBalance: 800,
      loans: [], leftToPay: 0, instalmentShare: 0, months: [], recent: null,
    });
  });

  it('should sum up loans, months and recent changes from what happened', () => {
    const { game } = createGame();
    playCard(game, TV); // a loan of 12 x 92
    playCard(game, CINEMA);
    playTurns(game, 2); // the first payday

    const report = buildReport(game.player$.value);

    expect(report.loans).toEqual([{ name: 'Kredyt na 1100 za Tv (11mcy)', instalment: 92, monthsLeft: 11, leftToPay: 1012 }]);
    expect(report.instalmentShare).toBe(6);
    expect(report.monthlyBalance).toBe(708);
    expect(report.months).toEqual([{ month: 1, cashAtEnd: 2258, change: 658 }]);
    expect(report.recent).toEqual({
      months: 1, cashChange: 658, paydays: 708, cards: -50, payoffs: 0, newInstalments: 92, loansFinished: 0,
      biggestSpending: [{ label: 'Kino', amount: 50 }],
    });
  });

  it('should cover only the last three months in the recent changes', () => {
    const { game } = createGame();
    playCard(game, CINEMA);
    playTurns(game, 19); // five months

    const report = buildReport(game.player$.value);

    expect(report.months.map(m => m.month)).toEqual([1, 2, 3, 4, 5]);
    expect(report.recent).toEqual(jasmine.objectContaining({ months: 3, cards: 0, paydays: 2400, biggestSpending: [] }));
  });

  it('should render on its own screen', () => {
    const { game } = createGame(new FakeRandom(), { declarations: [ReportPageComponent, PlnPipePipe] });
    playCard(game, TV);

    const fixture = TestBed.createComponent(ReportPageComponent);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent!;
    expect(text).toContain('Kredyt na 1100 za Tv');
    expect(text).toContain('Co się zmieniło');
  });
});
