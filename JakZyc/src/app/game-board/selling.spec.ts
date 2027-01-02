import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { CashTableComponent } from '../cash-table/cash-table.component';
import { PlnPipePipe } from '../pipes/pln.pipe';
import { SaleNoticeModalComponent } from '../sale-notice-modal/sale-notice-modal.component';
import { GameService } from '../services/game.service';
import { createGame, loans, openCard, playCard, playTurns, setSalary } from '../testing/game-test-setup';
import { FEE, GIFT, STUDIO, TV } from '../testing/test-cards';
import { GameBoardComponent } from './game-board.component';

describe('selling from the list of things', () => {
  let game: GameService;
  let fixture: ComponentFixture<GameBoardComponent>;
  let opened: string[];

  beforeEach(() => {
    game = createGame(undefined, {
      imports: [NgbModule],
      declarations: [GameBoardComponent, CashTableComponent, SaleNoticeModalComponent, PlnPipePipe],
      schemas: [NO_ERRORS_SCHEMA],
    }).game;
    setSalary(game, 20000); // enough to be lent the price of the flat
    playCard(game, GIFT); // a bike worth 1000
    playCard(game, TV); // 1000 on a loan
    playCard(game, STUDIO); // 150000 with an income of 1500, mostly on a loan
    opened = [];
    game.showInfoCardE$.subscribe(item => opened.push(item.name));
    fixture = TestBed.createComponent(GameBoardComponent);
    render();
  });

  afterEach(() => TestBed.inject(NgbModal).dismissAll());

  const player = () => game.player$.value;
  const render = () => {
    TestBed.tick();
    fixture.detectChanges();
  };
  const board = () => fixture.nativeElement as HTMLElement;
  const flat = (element: Element) => element.textContent!.replace(/\s+/g, ' ').trim();
  const boxes = () => Array.from(board().querySelectorAll<HTMLInputElement>('.pick input'));
  const button = () => board().querySelector<HTMLButtonElement>('.sell-assets')!;
  const dialogs = () => Array.from(document.querySelectorAll<HTMLElement>('ngb-modal-window'));
  const click = (element: HTMLElement) => {
    element.click();
    render();
  };
  const settle = async () => {
    await new Promise(resolve => setTimeout(resolve, 50));
    render();
  };

  it('should have a box by every thing that can be sold and no other way of marking it', () => {
    player().assets.push({ name: 'kurs', value: 500, assetId: 99, unsellable: true });
    render();

    expect(boxes().map(b => b.getAttribute('aria-label')))
      .toEqual(player().assets.slice(0, 3).map(a => 'Zaznacz do sprzedaży: ' + a.name));
    expect(board().querySelector('.sell-icon')).toBeNull();
    expect(flat(button())).toBe('Sprzedaj składniki majątku');
  });

  it('should say on the button what the ticked things bring', () => {
    click(boxes()[0]);
    expect(flat(button())).toBe('Sprzedaj składniki majątku za 800 zł');
    click(boxes()[2]);
    expect(flat(button())).toBe('Sprzedaj składniki majątku za 120800 zł');
    click(boxes()[0]);
    click(boxes()[2]);

    expect(flat(button())).toBe('Sprzedaj składniki majątku');
  });

  it('should tick without opening the card of the thing, which a click on the row still does', () => {
    click(boxes()[0]);
    click(board().querySelector<HTMLElement>('.pick')!);
    expect(opened).toEqual([]);

    click(boxes()[0].closest('tr')!);

    expect(opened).toEqual([player().assets[0].name]);
  });

  it('should only explain what to do when nothing is ticked', () => {
    click(button());

    expect(dialogs().length).toBe(1);
    expect(flat(dialogs()[0])).toContain('Zaznacz elementy do sprzedania na karcie majątku i kliknij Sprzedaj');
    expect(dialogs()[0].querySelector('.fa-question-circle')).not.toBeNull();
    expect(Array.from(dialogs()[0].querySelector('.modal-footer')!.children).map(flat)).toEqual(['OK']);
    expect(player().assets.length).toBe(3);
  });

  it('should sell what is ticked at once and list what it brought', () => {
    const cash = player().totalCash;
    const debt = loans(game).map(l => l.principal);
    const [bike, tv, flatName] = player().assets.map(a => a.name);
    click(boxes()[0]);
    click(boxes()[2]);

    click(button());

    expect(player().assets.map(a => a.name)).toEqual([tv]);
    expect(player().incomes.length).toBe(1);
    expect(player().totalCash).toBe(cash + 800 + 120000);
    expect(loans(game).map(l => l.principal)).toEqual(debt);
    expect(player().history.filter(h => h.kind === 'sale').map(h => h.cashChange)).toEqual([800, 120000]);
    expect(Array.from(dialogs()[0].querySelectorAll('.sold li')).map(flat))
      .toEqual([`${bike}800 PLN`, `${flatName}120000 PLN`]);
    expect(flat(dialogs()[0].querySelector('.total')!)).toBe('Otrzymujesz120800 PLN');
    expect(flat(button())).toBe('Sprzedaj składniki majątku');
  });

  it('should sell once and keep the list when the button is clicked twice', () => {
    click(boxes()[0]);
    const pressed = button();

    pressed.click();
    pressed.click();
    render();

    expect(player().history.filter(h => h.kind === 'sale').length).toBe(1);
    expect(dialogs().length).toBe(1);
    expect(flat(dialogs()[0])).toContain('Sprzedane');
  });

  it('should close the list with OK', async () => {
    click(boxes()[0]);
    click(button());

    click(dialogs()[0].querySelector<HTMLElement>('.ok')!);
    await settle();

    expect(dialogs()).toEqual([]);
  });

  it('should forget the tick of a thing that went another way', () => {
    click(boxes()[0]);
    click(boxes()[1]);

    game.sellAsset(player().assets[0].assetId!);
    render();

    expect(flat(button())).toBe('Sprzedaj składniki majątku za 800 zł');
    expect(boxes().map(b => b.checked)).toEqual([true, false]);
  });

  it('should help to get out of a shortfall', () => {
    player().totalCash = -500;
    player().insolvent = true;
    render();
    click(boxes()[0]);

    click(button());

    expect(player().totalCash).toBe(300);
    expect(player().insolvent).toBe(false);
  });

  it('should be closed while a card is open', () => {
    openCard(game, FEE);
    render();

    expect(button().disabled).toBe(true);
    expect(boxes().every(b => b.disabled)).toBe(true);
  });

  it('should not hand the ticks over to the next player', () => {
    game.startNewGame(2, 1);
    setSalary(game, 20000);
    playCard(game, GIFT); // the first player, thing number 1
    game.confirmHandover();
    playCard(game, GIFT); // the second player, also number 1
    game.confirmHandover();
    render();
    click(boxes()[0]);

    playCard(game, FEE);
    game.confirmHandover();
    render();

    expect(game.currentSeat).toBe(1);
    expect(boxes().map(b => b.checked)).toEqual([false]);
    expect(flat(button())).toBe('Sprzedaj składniki majątku');
  });

  it('should keep the list on top when a sale lets the device go on', () => {
    game.startNewGame(2, 4);
    setSalary(game, 2000); // a payday too small for the bank to cover the hole
    playCard(game, GIFT);
    playTurns(game, 2);
    player().assets[0].value = 100000;
    player().totalCash = -150000; // more than the bank lends, less than a sale would cover
    playTurns(game, 1); // the fourth week is a payday
    render();
    expect(player().insolvent).toBe(true);
    click(boxes()[0]);

    click(button());

    expect(game.handover$.value).toEqual({ from: 0 });
    expect(dialogs()[0].classList).toContain('above-overlay');
    expect(flat(dialogs()[0])).toContain('80000 PLN');
  });
});
