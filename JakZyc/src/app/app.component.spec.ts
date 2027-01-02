import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AppComponent } from './app.component';
import { GAME_STORAGE, SAVE_KEY } from './services/save.service';
import { GameService } from './services/game.service';
import { MemoryStorage, playTurns } from './testing/game-test-setup';

@Component({ selector: 'app-nav-bar', template: '', standalone: false })
class NavBarStubComponent { }

@Component({ selector: 'app-footer', template: '', standalone: false })
class FooterStubComponent { }

@Component({ selector: 'app-info-card-modal', template: '', standalone: false })
class InfoCardModalStubComponent { }

@Component({ selector: 'app-game-overlay', template: '', standalone: false })
class GameOverlayStubComponent { }

describe('AppComponent', () => {
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule
      ],
      declarations: [
        AppComponent,
        NavBarStubComponent,
        FooterStubComponent,
        InfoCardModalStubComponent,
        GameOverlayStubComponent,
      ],
      providers: [{ provide: GAME_STORAGE, useValue: new MemoryStorage() }],
    }).compileComponents();

    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should start on the player info page', () => {
    TestBed.createComponent(AppComponent);
    expect(navigate).toHaveBeenCalledWith(['/player-info']);
  });

  it('should render the application layout', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    for (const selector of ['app-nav-bar', 'router-outlet', 'app-footer', 'app-info-card-modal', 'app-game-overlay']) {
      expect(compiled.querySelector(selector), selector).not.toBeNull();
    }
  });

  it('should go straight to the board when a started game is resumed', () => {
    playTurns(TestBed.inject(GameService), 1);

    TestBed.createComponent(AppComponent);

    expect(navigate).toHaveBeenCalledWith(['/game']);
  });

  it('should warn that a damaged save is kept and nothing is being saved', () => {
    TestBed.inject(GAME_STORAGE)!.setItem(SAVE_KEY, '{ not json');

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('.alert')!.textContent).toContain('uszkodzony');
  });

  it('should say whose turn it is only when several people play', () => {
    const game = TestBed.inject(GameService);
    const fixture = TestBed.createComponent(AppComponent);
    const banner = () => (fixture.nativeElement as HTMLElement).querySelector('.turn-of');
    fixture.detectChanges();
    expect(banner()).toBeNull();

    game.startNewGame(2, 1);
    playTurns(game, 1);
    fixture.detectChanges();

    expect(banner()!.textContent).toContain('(2 z 2)');
    expect(banner()!.textContent).not.toContain('do przekazania');

    game.startNewGame(2);
    playTurns(game, 1);
    fixture.detectChanges();
    expect(banner()!.textContent).toContain('(1 z 2) · tygodni do przekazania: 47');
  });
});
