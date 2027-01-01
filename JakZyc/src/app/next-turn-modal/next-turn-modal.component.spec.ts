import { ComponentFixture, discardPeriodicTasks, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { EventCardComponent } from '../event-card/event-card.component';
import { ALL_EVENTS_LIST } from '../models/event.model';
import { PlnPipePipe } from '../pipes/pln.pipe';
import { GameService } from '../services/game.service';
import { createGame, FakeRandom } from '../testing/game-test-setup';
import { NextTurnModalComponent } from './next-turn-modal.component';

const ANIMATION_MS = 3000;
const CINEMA = 27; // mandatory, -50

describe('next turn modal', () => {
  let game: GameService;
  let fixture: ComponentFixture<NextTurnModalComponent>;

  beforeEach(() => {
    game = createGame(new FakeRandom(), {
      imports: [NgbModule],
      declarations: [NextTurnModalComponent, EventCardComponent, PlnPipePipe],
    }).game;
    fixture = TestBed.createComponent(NextTurnModalComponent);
    fixture.detectChanges();
  });

  afterEach(() => TestBed.inject(NgbModal).dismissAll());

  const dialog = () => document.querySelector('ngb-modal-window') as HTMLElement | null;
  const buttons = () => Array.from(dialog()!.querySelectorAll('button')) as HTMLButtonElement[];
  const button = (label: string) => buttons().find(b => b.textContent!.trim() === label)!;
  const cash = () => game.player$.value.totalCash;

  const render = (ms = 0) => {
    tick(ms);
    fixture.detectChanges();
  };

  const startTurn = (eventId?: number) => {
    game.startNewTurn();
    if (eventId) {
      game.currentEvent$.next({ ...ALL_EVENTS_LIST.find(e => e.id === eventId)! });
    }
    render();
  };

  const finish = () => {
    TestBed.inject(NgbModal).dismissAll();
    flush();
    discardPeriodicTasks();
  };

  const press = (target: HTMLElement, key: string) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, bubbles: true }));
    render(500);
  };

  it('should stay open and unresolved on Escape, other keys and backdrop clicks', fakeAsync(() => {
    startTurn(CINEMA);
    render(ANIMATION_MS);

    press(button('OK'), 'Escape');
    press(button('OK'), 'KeyA');
    dialog()!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    dialog()!.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    dialog()!.click();
    render(500);

    expect(dialog()).not.toBeNull();
    expect(cash()).toBe(1600);
    finish();
  }));

  it('should offer only explicit decision buttons, with no close cross', fakeAsync(() => {
    startTurn();
    render(ANIMATION_MS);

    expect(buttons().map(b => b.textContent!.trim())).toEqual(['Odrzuć', 'OK']);
    finish();
  }));

  it('should not put the keyboard focus on a decision button', fakeAsync(() => {
    startTurn();
    render(ANIMATION_MS);

    expect(document.activeElement?.tagName).not.toBe('BUTTON');
    finish();
  }));

  it('should not accept a decision before the card is revealed', fakeAsync(() => {
    startTurn(CINEMA);

    button('OK').click();
    render(100);

    expect(button('OK').disabled).toBeTrue();
    expect(cash()).toBe(1600);
    render(ANIMATION_MS);
    expect(button('OK').disabled).toBeFalse();
    finish();
  }));

  it('should resolve a card once on a double click and close', fakeAsync(() => {
    startTurn(CINEMA);
    render(ANIMATION_MS);

    const ok = button('OK');
    ok.click();
    ok.click();
    render(1000);

    expect(cash()).toBe(1550);
    expect(dialog()).toBeNull();
    flush();
  }));

  it('should show the same card again after a reload', fakeAsync(() => {
    startTurn(CINEMA);
    render(ANIMATION_MS);
    TestBed.inject(NgbModal).dismissAll();
    render(1000);
    fixture.destroy();
    game.updatePlayerInfo(game.player$.value); // stores the card set up above

    fixture = TestBed.createComponent(NextTurnModalComponent);
    fixture.detectChanges();
    render();
    render(ANIMATION_MS);

    expect(dialog()!.textContent).toContain('Kino');
    finish();
  }));

  it('should leave no animation timer behind when destroyed', fakeAsync(() => {
    startTurn();

    fixture.destroy();
    TestBed.inject(NgbModal).dismissAll();
    tick(1000); // lets the window's own closing transition finish
    // fakeAsync fails the test if the drawing animation interval is still scheduled here
  }));
});
