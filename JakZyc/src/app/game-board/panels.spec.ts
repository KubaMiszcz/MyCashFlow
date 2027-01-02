import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { BoardSummaryComponent } from '../board-summary/board-summary.component';
import { CashTableComponent } from '../cash-table/cash-table.component';
import { PlayerCardComponent } from '../player-card/player-card.component';
import { PlnPipePipe } from '../pipes/pln.pipe';
import { SaleNoticeModalComponent } from '../sale-notice-modal/sale-notice-modal.component';
import { GameService } from '../services/game.service';
import { createGame, playCard, playTurns, setSalary } from '../testing/game-test-setup';
import { FEE, GIFT, TV } from '../testing/test-cards';
import { GameBoardComponent } from './game-board.component';

describe('the short board of a phone and the dialogs of its panels', () => {
  let game: GameService;
  let fixture: ComponentFixture<GameBoardComponent>;

  beforeEach(() => {
    game = createGame(undefined, {
      imports: [NgbModule],
      declarations: [
        GameBoardComponent, BoardSummaryComponent, PlayerCardComponent, CashTableComponent, SaleNoticeModalComponent,
        PlnPipePipe,
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).game;
    // neither animations nor frames of jsdom, which came late or not at all on the CI machine
    TestBed.inject(NgbConfig).animation = false;
    vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) => setTimeout(() => frame(0)));
    setSalary(game, 2000);
    playCard(game, GIFT); // a bike worth 1000
    playCard(game, TV); // 1000 on a loan
    fixture = TestBed.createComponent(GameBoardComponent);
    render();
  });

  afterEach(() => {
    TestBed.inject(NgbModal).dismissAll();
    vi.unstubAllGlobals();
  });

  const render = () => {
    TestBed.tick();
    fixture.detectChanges();
  };
  /** A dialog goes away a moment later: Escape waits for a frame, which takes longer on a busy machine. */
  const leftOpen = (expected: () => HTMLElement[]) => vi.waitFor(() => {
    render();
    expect(dialogs(), expect.getState().currentTestName).toEqual(expected());
  }, { timeout: 3000 });
  const flat = (element: Element) => element.textContent!.replace(/\s+/g, ' ').trim();
  const tile = (name: string) => (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.tile.' + name)!;
  const dialogs = () => Array.from(document.querySelectorAll<HTMLElement>('ngb-modal-window'));
  const panel = () => document.querySelector<HTMLElement>('ngb-modal-window.panel-modal')!;
  const click = (element: Element) => {
    (element as HTMLElement).click();
    render();
  };

  it('should sum up the four panels', () => {
    const cash = game.player$.value.totalCash;

    expect(flat(tile('player'))).toContain(`${cash} PLN`);
    expect(flat(tile('player'))).toContain('Cel:');
    expect(flat(tile('expenses'))).toContain('w tym raty:');
    expect(flat(tile('incomes'))).toContain('w tym wypłata: 2000 PLN');
    expect(flat(tile('assets'))).toContain('do sprzedania za: 1600 PLN');
  });

  it.each([
    ['player', 'Gracz', 'app-player-card'],
    ['expenses', 'Wydatki', 'app-cash-table'],
    ['incomes', 'Przychody', 'app-cash-table'],
    ['assets', 'Majątek', 'app-cash-table'],
  ])('should show the whole %s panel in a dialog with OK', async (name, title, component) => {
    click(tile(name));

    expect(dialogs().length).toBe(1);
    expect(flat(panel().querySelector('.modal-title')!)).toBe(title);
    expect(panel().querySelector(component)).not.toBeNull();
    expect(Array.from(panel().querySelector('.modal-footer')!.children).map(flat)).toEqual(['OK']);

    click(panel().querySelector('.ok')!);
    await leftOpen(() => []);
  });

  it('should close the dialog with Escape and open it again', async () => {
    click(tile('assets'));
    // a dialog listens to keys from its first rendering on, and takes the focus right after
    await vi.waitFor(() => {
      render();
      expect(document.activeElement).toBe(panel().querySelector('.ok'));
    }, { timeout: 3000 });

    panel().querySelector('.ok')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await leftOpen(() => []);

    click(tile('assets'));
    expect(dialogs().length).toBe(1);
  });

  it('should sell from the dialog once, and show the new numbers everywhere', async () => {
    click(tile('assets'));
    click(panel().querySelector('.pick input')!);
    const sell = panel().querySelector<HTMLButtonElement>('.sell-assets')!;
    expect(flat(sell)).toBe('Wyprzedaj majątek za 800 zł');

    sell.click();
    sell.click();
    render();

    expect(game.player$.value.history.filter(h => h.kind === 'sale').length).toBe(1);
    expect(dialogs().length).toBe(2);
    expect(flat(tile('assets'))).toContain('do sprzedania za: 800 PLN');
    expect(flat(panel())).toContain('Majątek: 1000 PLN');

    click(document.querySelector('ngb-modal-window.above-overlay .ok')!);
    await leftOpen(() => [panel()]);
  });

  it('should open the card of a position over the dialog of the panel', () => {
    const opened: string[] = [];
    game.showInfoCardE$.subscribe(item => opened.push(item.name));
    click(tile('assets'));

    click(panel().querySelector('tbody tr')!);

    expect(opened).toEqual([game.player$.value.assets[0].name]);
    expect(panel()).not.toBeNull();
  });

  it('should not leave the panel of one player open for the next one', async () => {
    game.startNewGame(2, 1);
    render();
    click(tile('player'));

    playTurns(game, 1);

    expect(game.handover$.value).not.toBeNull();
    await leftOpen(() => []);
  });

  it('should close its dialog when the board is left', async () => {
    click(tile('expenses'));

    fixture.destroy();

    await vi.waitFor(() => expect(dialogs()).toEqual([]), { timeout: 3000 });
  });

  it('should warn on the tile when the account is below zero', () => {
    game.player$.value.totalCash = 0;
    playCard(game, FEE);
    render();

    expect(flat(tile('player'))).toContain('Konto na minusie');
  });
});
