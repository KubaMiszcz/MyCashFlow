import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { CashTableComponent } from '../cash-table/cash-table.component';
import { PlnPipePipe } from '../pipes/pln.pipe';
import { GameService } from '../services/game.service';
import { createGame, loans, openCard, playCard, setSalary } from '../testing/game-test-setup';
import { FEE, GIFT, STUDIO, TV } from '../testing/test-cards';
import { SellAssetsModalComponent } from './sell-assets-modal.component';

describe('selling several things at once', () => {
  let game: GameService;
  let fixture: ComponentFixture<SellAssetsModalComponent>;

  beforeEach(() => {
    game = createGame(undefined, {
      imports: [NgbModule], declarations: [SellAssetsModalComponent, CashTableComponent, PlnPipePipe],
    }).game;
    setSalary(game, 20000); // enough to be lent the price of the flat
    playCard(game, GIFT); // a bike worth 1000
    playCard(game, TV); // 1000 on a loan
    playCard(game, STUDIO); // 150000 with an income of 1500, mostly on a loan
    fixture = TestBed.createComponent(SellAssetsModalComponent);
    fixture.detectChanges();
  });

  afterEach(() => TestBed.inject(NgbModal).dismissAll());

  const player = () => game.player$.value;
  const dialog = () => document.querySelector('ngb-modal-window') as HTMLElement | null;
  const inDialog = <T extends Element>(selector: string) => dialog()!.querySelector(selector) as unknown as T;
  const render = () => {
    TestBed.tick();
    fixture.detectChanges();
  };
  const open = () => {
    fixture.componentInstance.open();
    render();
  };
  const click = (element: Element) => {
    (element as HTMLElement).click();
    render();
  };
  const boxes = () => Array.from(dialog()!.querySelectorAll('.item input'));
  const sellButton = () => inDialog<HTMLButtonElement>('.sell-selected');
  const text = (selector: string) => inDialog<HTMLElement>(selector).textContent!.replace(/\s+/g, ' ').trim();

  it('should list every thing with its value and sale price, and sell nothing yet', () => {
    open();

    expect(boxes().length).toBe(3);
    expect(text('.item')).toContain('Wartość: 1000 PLN · za sprzedaż: 800 PLN');
    expect(sellButton().disabled).toBe(true);
    expect(sellButton().textContent).toContain('(0)');
  });

  it('should add up the chosen things and select them all at once', () => {
    open();

    click(boxes()[0]);
    click(boxes()[1]);
    expect([text('.selected-value'), text('.selected-price')]).toEqual(['2000 PLN', '1600 PLN']);
    expect(sellButton().textContent).toContain('(2)');

    click(inDialog<Element>('.select-all'));
    expect(text('.selected-price')).toBe('121600 PLN');
    click(inDialog<Element>('.select-all'));
    expect(sellButton().disabled).toBe(true);
  });

  it('should unfold the details of a thing', () => {
    open();

    click(dialog()!.querySelectorAll('.details')[2]);

    expect(text('.item-details')).toContain('Znika razem ze sprzedażą: 1500 PLN co miesiąc');
  });

  it('should sell exactly the chosen things, with their incomes, and keep the loans', () => {
    const cash = player().totalCash;
    const limit = game.creditLimit();
    const debt = loans(game).map(l => l.principal);
    const tv = player().assets[1];
    open();

    click(boxes()[0]);
    click(boxes()[2]);
    const button = sellButton();
    button.click();
    button.click();
    render();

    expect(player().assets).toEqual([tv]);
    expect(player().incomes.length).toBe(1);
    expect(player().totalCash).toBe(cash + 800 + 120000);
    expect(loans(game).map(l => l.principal)).toEqual(debt);
    // 80 % of 151000 and ten incomes of 1500 no longer count
    expect(game.creditLimit()).toBe(limit - 120800 - 15000);
    expect(player().history.filter(h => h.kind === 'sale').map(h => h.cashChange)).toEqual([800, 120000]);
  });

  it('should sell all or nothing', () => {
    const cash = player().totalCash;

    expect(game.sellAssets([1, 99])).toBe(false);
    expect(game.sellAssets([])).toBe(false);
    expect([player().totalCash, player().assets.length]).toEqual([cash, 3]);

    openCard(game, FEE);
    expect(game.sellAssets([1])).toBe(false);
    expect(player().assets.length).toBe(3);
  });

  it('should close on cancel without selling', () => {
    open();
    click(boxes()[0]);

    click(inDialog<Element>('.cancel'));

    expect(player().assets.length).toBe(3);
  });

  describe('the table of things', () => {
    const table = (forSale: boolean, list = player().assets) => {
      const view = TestBed.createComponent(CashTableComponent);
      view.componentRef.setInput('list', list);
      view.componentRef.setInput('forSale', forSale);
      view.detectChanges();

      return view.nativeElement as HTMLElement;
    };

    it('should mark what can be sold and open the same card from the mark as from the row', () => {
      const unsellable = { name: 'kurs', value: 500, assetId: 9, unsellable: true };
      const view = TestBed.createComponent(CashTableComponent);
      view.componentRef.setInput('list', [...player().assets, unsellable]);
      view.componentRef.setInput('forSale', true);
      view.detectChanges();
      const opened: string[] = [];
      view.componentInstance.rowClick.subscribe(item => opened.push(item.name));
      const element = view.nativeElement as HTMLElement;

      expect(element.querySelectorAll('.sell-icon').length).toBe(3);
      (element.querySelector('.sell-icon') as HTMLButtonElement).click();

      expect(opened).toEqual([player().assets[0].name]);
      expect(player().assets.length).toBe(3);
    });

    it('should have neither marks nor a footer in the tables of money', () => {
      const element = table(false);

      expect(element.querySelector('.sell-icon')).toBeNull();
      expect(element.querySelector('.card-footer')).toBeNull();
    });

    it('should not offer to sell when there is nothing to sell', () => {
      expect((table(true, []).querySelector('.sell-assets') as HTMLButtonElement).disabled).toBe(true);
    });
  });
});
