import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlnPipePipe } from '../pipes/pln.pipe';
import { GameService } from '../services/game.service';
import { createGame, setSalary } from '../testing/game-test-setup';
import { PlayerCardComponent } from './player-card.component';

describe('the way to the dream on the board', () => {
  let game: GameService;
  let fixture: ComponentFixture<PlayerCardComponent>;

  beforeEach(() => {
    game = createGame(undefined, { declarations: [PlayerCardComponent, PlnPipePipe] }).game;
    setSalary(game, 2000);
    game.player$.value.goal = { ...game.player$.value.goal!, price: 8000 };
    fixture = TestBed.createComponent(PlayerCardComponent);
    fixture.componentInstance.player = game.player$.value;
    fixture.detectChanges();
  });

  const text = (selector: string) =>
    (fixture.nativeElement as HTMLElement).querySelector(selector)?.textContent?.trim();
  const progress = () => fixture.componentInstance.goalProgress;

  it('should compare the cash with the price', () => {
    expect(text('.goal-amounts')).toBe('2000 PLN z 8000 PLN');
    expect(progress()).toBe(25);
    expect(text('.goal-debt')).toBeUndefined();
  });

  it('should not move forward on borrowed money, and should say why', () => {
    game.borrow(6000);
    fixture.detectChanges();

    expect(text('.goal-amounts')).toBe('2000 PLN z 8000 PLN');
    expect(progress()).toBe(25);
    expect(text('.goal-debt')).toContain('6000 PLN');
  });

  it('should show an empty bar when the debt is bigger than the cash', () => {
    game.borrow(6000);
    game.player$.value.totalCash = 100;
    fixture.detectChanges();

    expect(text('.goal-amounts')).toBe('-5900 PLN z 8000 PLN');
    expect(progress()).toBe(0);
  });
});
