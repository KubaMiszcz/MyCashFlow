import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { createGame, setSalary } from '../testing/game-test-setup';
import { NavBarComponent } from './nav-bar.component';

describe('navigation bar', () => {
  it('should name the player, show the date and no longer move time', () => {
    const { game } = createGame(undefined, {
      imports: [NgbModule],
      declarations: [NavBarComponent],
      providers: [{ provide: Router, useValue: {} }],
      schemas: [NO_ERRORS_SCHEMA],
    });
    setSalary(game, 2000);
    const fixture = TestBed.createComponent(NavBarComponent);
    fixture.detectChanges();
    const bar = fixture.nativeElement as HTMLElement;
    const name = game.player$.value.name;

    expect(bar.querySelector('.player-link')!.getAttribute('aria-label')).toBe('Dane gracza: ' + name);
    expect(bar.querySelector('.player-name')!.textContent).toBe(name);
    for (const text of ['Jak żyć?', 'Gra', 'Bank', 'Raport', 'Pomoc', 'Data:']) {
      expect(bar.textContent).toContain(text);
    }
    expect(bar.querySelector('button')).toBeNull();

    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    expect(game.player$.value.turnsPlayed).toBe(0);
  });
});
