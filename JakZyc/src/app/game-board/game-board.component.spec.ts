import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { SALARY_EVENT_ID } from '../models/event.model';
import { GameService } from '../services/game.service';
import { createGame, playCard, setSalary } from '../testing/game-test-setup';
import { JOB_LOSS } from '../testing/test-cards';
import { GameBoardComponent } from './game-board.component';

describe('game board', () => {
  let game: GameService;
  let fixture: ComponentFixture<GameBoardComponent>;

  beforeEach(() => {
    game = createGame(undefined, { declarations: [GameBoardComponent], schemas: [NO_ERRORS_SCHEMA] }).game;
    setSalary(game, 2000);
    fixture = TestBed.createComponent(GameBoardComponent);
    fixture.detectChanges();
  });

  const salaryRow = () => fixture.componentInstance.incomes.find(i => i.relatedEventId === SALARY_EVENT_ID)!;

  it('should list the salary while the player has a job', () => {
    expect(salaryRow().value).toBe(2000);
  });

  it('should show the salary as suspended while unemployed, so that the rows add up to the total', () => {
    playCard(game, JOB_LOSS);
    fixture.detectChanges();

    expect(salaryRow().value).toBe(0);
    expect(salaryRow().name).toContain('wstrzymana');
    expect(fixture.componentInstance.totalIncomes).toBe(0);
    // what the player is owed after finding a job is not touched
    expect(game.player$.value.incomes.find(i => i.relatedEventId === SALARY_EVENT_ID)!.value).toBe(2000);
  });
});
