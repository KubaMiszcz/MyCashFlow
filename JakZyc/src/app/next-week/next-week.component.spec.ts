import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { GameService } from '../services/game.service';
import { createGame, setSalary } from '../testing/game-test-setup';
import { NextWeekComponent } from './next-week.component';

describe('next week under the board', () => {
  let game: GameService;
  let fixture: ComponentFixture<NextWeekComponent>;
  const router = { url: '/game' };

  beforeEach(() => {
    router.url = '/game';
    game = createGame(undefined, {
      imports: [NgbModule],
      declarations: [NextWeekComponent],
      providers: [{ provide: Router, useValue: router }],
      schemas: [NO_ERRORS_SCHEMA],
    }).game;
    setSalary(game, 2000);
    fixture = TestBed.createComponent(NextWeekComponent);
    fixture.detectChanges();
  });

  afterEach(() => TestBed.inject(NgbModal).dismissAll());

  const button = () => (fixture.nativeElement as HTMLElement).querySelector('.next-turn-btn') as HTMLButtonElement;
  const space = (target: Element = document.body, repeat = false) => {
    const event = new KeyboardEvent('keydown', { key: ' ', repeat, bubbles: true, cancelable: true });
    target.dispatchEvent(event);

    return event;
  };
  const turns = () => game.player$.value.turnsPlayed;

  it('should start a week with Space on the board and keep the page from scrolling', () => {
    const event = space();

    expect(turns()).toBe(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it('should not start another week while a card is open or while the key is held', () => {
    space();
    const event = space();
    expect(turns()).toBe(1);
    expect(event.defaultPrevented).toBe(false);

    game.finishTurn(game.currentEvent$.value.isRejectable ? DialogResultEnum.Reject : DialogResultEnum.Accept);
    space(document.body, true);

    expect(turns()).toBe(1);
  });

  it.each(['/player-info', '/bank', '/report', '/help'])('should not move time on %s', url => {
    router.url = url;
    fixture.detectChanges();

    expect(button().disabled).toBe(true);
    const event = space();
    fixture.componentInstance.nextTurn();

    expect(turns()).toBe(0);
    expect(event.defaultPrevented).toBe(false);
  });

  it('should not start a week under an open dialog', () => {
    vi.spyOn(TestBed.inject(NgbModal), 'hasOpenModals').mockReturnValue(true);

    space();

    expect(turns()).toBe(0);
  });

  it('should leave Space to a field being typed in', () => {
    const input = document.createElement('input');
    document.body.append(input);

    const event = space(input);
    input.remove();

    expect(turns()).toBe(0);
    expect(event.defaultPrevented).toBe(false);
  });
});
