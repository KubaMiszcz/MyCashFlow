import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { PlnPipePipe } from '../pipes/pln.pipe';
import { GameService } from '../services/game.service';
import { createGame, playCard, playTurns, setSalary } from '../testing/game-test-setup';
import { FEE, WINDFALL } from '../testing/test-cards';
import { GameOverlayComponent } from './game-overlay.component';

describe('handover and end of game screens', () => {
  let game: GameService;
  let fixture: ComponentFixture<GameOverlayComponent>;
  const router = { navigate: vi.fn() };

  beforeEach(() => {
    game = createGame(undefined, {
      declarations: [GameOverlayComponent, PlnPipePipe],
      providers: [{ provide: Router, useValue: router }],
    }).game;
  });

  const start = (players: number) => {
    game.startNewGame(players, 1);
    for (let seat = 0; seat < players; seat++) {
      game.selectSeat(seat);
      setSalary(game, 2000);
      game.players[seat].name = ['Ala', 'Olek'][seat];
    }
    game.selectSeat(0);
    fixture = TestBed.createComponent(GameOverlayComponent);
    fixture.detectChanges();
  };

  const screen = (selector: string) => (fixture.nativeElement as HTMLElement).querySelector(selector) as HTMLElement | null;
  const click = (selector: string) => {
    screen(selector)!.click();
    fixture.detectChanges();
  };

  it('should cover nothing during a turn', () => {
    start(2);

    expect(screen('.game-overlay')).toBeNull();
  });

  it('should ask the next player to take over', () => {
    start(2);
    playCard(game, FEE);
    fixture.detectChanges();

    expect(screen('.handover')!.textContent).toContain('Teraz gra: Olek');
    click('.take-over');

    expect(screen('.game-overlay')).toBeNull();
    expect(game.handover$.value).toBeNull();
  });

  it('should leave Enter to a dialog that lies on top of the handover', () => {
    start(2);
    playCard(game, FEE);
    fixture.detectChanges();
    const open = vi.spyOn(TestBed.inject(NgbModal), 'hasOpenModals').mockReturnValue(true);
    const enter = () => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));

    enter();
    expect(game.handover$.value).not.toBeNull();

    open.mockReturnValue(false);
    enter();
    expect(game.handover$.value).toBeNull();
  });

  it('should show who has dropped out, with the numbers', () => {
    start(2);
    playTurns(game, 6);
    game.players[0].totalCash = -100000;
    playTurns(game, 1);
    fixture.detectChanges();

    const text = screen('.handover')!.textContent!;
    expect(text).toContain('Ala: bankructwo');
    expect(text).toContain('Teraz gra: Olek');
  });

  it('should congratulate the winner and offer a new game', () => {
    start(2);
    game.players[0].goal = { ...game.players[0].goal!, name: 'Rower', price: 2500 };
    playCard(game, WINDFALL);
    fixture.detectChanges();

    expect(screen('.end-screen')!.textContent).toContain('Ala: marzenie spełnione!');
    expect(screen('.end-screen')!.textContent).toContain('Rower (2500 PLN)');
    click('.see-board');
    expect(screen('.end-screen')).toBeNull();
    click('.show-result');
    click('.new-game');

    expect(game.isOver).toBe(false);
    expect(game.players.length).toBe(2);
    expect(screen('.game-overlay')).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/player-info']);
  });

  it('should show the result of the next party even when the last one was put aside', () => {
    start(1);
    const win = () => {
      game.player$.value.goal = { ...game.player$.value.goal!, price: 2500 };
      playCard(game, WINDFALL);
      fixture.detectChanges();
    };
    win();
    click('.see-board');
    game.startNewGame(); // from the player page
    setSalary(game, 2000);
    fixture.detectChanges();

    win();

    expect(screen('.end-screen')).not.toBeNull();
  });

  it('should show a bankruptcy with what led to it', () => {
    start(1);
    playTurns(game, 3);
    game.player$.value.totalCash = -100000;
    playTurns(game, 1);
    fixture.detectChanges();

    const text = screen('.end-screen')!.textContent!;
    expect(text).toContain('Koniec gry: bankructwo');
    expect(text).toContain('Co obciążało budżet');
  });
});
