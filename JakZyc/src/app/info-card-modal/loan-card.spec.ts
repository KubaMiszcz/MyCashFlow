import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { PlnPipePipe } from '../pipes/pln.pipe';
import { GameService } from '../services/game.service';
import { createGame, loans, openCard, playCard, setSalary } from '../testing/game-test-setup';
import { FEE, GIFT, STUDIO, TV } from '../testing/test-cards';
import { InfoCardModalComponent } from './info-card-modal.component';

// The card opened by a click on a position of a list: a loan is repaid from it, a thing can be sold.
describe('the card of a loan', () => {
  let game: GameService;
  let fixture: ComponentFixture<InfoCardModalComponent>;

  beforeEach(() => {
    game = createGame(undefined, { imports: [NgbModule], declarations: [InfoCardModalComponent, PlnPipePipe] }).game;
    setSalary(game, 5000);
    fixture = TestBed.createComponent(InfoCardModalComponent);
    fixture.detectChanges();
  });

  afterEach(() => TestBed.inject(NgbModal).dismissAll());

  const player = () => game.player$.value;
  const dialog = () => document.querySelector('ngb-modal-window') as HTMLElement | null;
  const render = () => {
    TestBed.tick();
    fixture.detectChanges();
  };
  const flat = (element: Element) => element.textContent!.replace(/\s+/g, ' ').trim();
  const repayButtons = () => Array.from(dialog()!.querySelectorAll<HTMLButtonElement>('.repay'));
  const click = (element: HTMLElement) => {
    element.click();
    render();
  };
  /** A closed window leaves the page a moment later. */
  const settle = async () => {
    await new Promise(resolve => setTimeout(resolve, 50));
    render();
  };

  /** The case from the playtest: 4474 borrowed, 4417 still owed, 2226 on the account. */
  const playtestLoan = () => {
    game.borrow(4474);
    const loan = loans(game)[0];
    loan.principal = 4417;
    player().totalCash = 2226;
    game.showInfoCard(loan);
    render();

    return loan;
  };

  it('should offer 20 % and 40 % when the cash does not cover the whole capital', () => {
    playtestLoan();

    expect(repayButtons().map(b => b.disabled)).toEqual([false, false, true, true, true]);
    expect(flat(repayButtons()[0])).toContain('20% · 883 PLN');
    expect(flat(repayButtons()[1])).toContain('40% · 1767 PLN');
    expect(flat(dialog()!)).toContain('Na koncie: 2226 PLN');
  });

  it('should put the shares and the way back in two columns, with what each one leaves', () => {
    const loan = playtestLoan();
    const next = game.quotePrepayment(loan.loanId!, 883)!;

    const cells = Array.from(dialog()!.querySelectorAll('.repayments > .col')).map(flat);

    expect(dialog()!.querySelector('.repayments')!.classList).toContain('row-cols-2');
    expect(cells.length).toBe(6);
    expect(cells.map(c => c.split(' ')[0])).toEqual(['20%', '40%', '60%', '80%', '100%', 'Wróć']);
    expect(cells[0]).toContain(`rata: ${next.instalment} PLN`);
    expect(cells[0]).toContain('zostanie: 3534 PLN');
    expect(cells[4]).toContain('cały kredyt');
  });

  it('should repay the chosen share at once, keep the term and close', async () => {
    const loan = playtestLoan();
    const next = game.quotePrepayment(loan.loanId!, 1767)!;
    const months = loan.duration;

    click(repayButtons()[1]);
    await settle();

    expect(player().totalCash).toBe(2226 - 1767);
    expect([loan.principal, -loan.value, loan.duration]).toEqual([2650, next.instalment, months]);
    expect(game.totalExpenses$.value).toBe(-2500 - next.instalment);
    expect(player().history.at(-1)).toMatchObject({ kind: 'prepay', cashChange: -1767 });
    expect(dialog()).toBeNull();
  });

  it('should repay the whole loan with the 100 % button', () => {
    const loan = playtestLoan();
    TestBed.inject(NgbModal).dismissAll();
    player().totalCash = 5000;
    game.showInfoCard(loan);
    render();

    click(repayButtons()[4]);

    expect(loans(game)).toEqual([]);
    expect(player().totalCash).toBe(5000 - 4417);
    expect(player().history.at(-1)).toMatchObject({ kind: 'payoff', cashChange: -4417 });
  });

  it('should repay only once when a button is clicked twice', () => {
    playtestLoan();
    const button = repayButtons()[0];

    button.click();
    button.click();
    render();

    expect(player().totalCash).toBe(2226 - 883);
    expect(player().history.filter(h => h.kind === 'prepay').length).toBe(1);
  });

  it('should go back without repaying anything, with the button or with Escape', async () => {
    playtestLoan();
    click(dialog()!.querySelector<HTMLButtonElement>('.back')!);
    await settle();
    expect(dialog()).toBeNull();

    game.showInfoCard(loans(game)[0]);
    render();
    dialog()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();

    expect(dialog()).toBeNull();
    expect(player().totalCash).toBe(2226);
  });

  it('should give the focus to the way back, so that Enter repays nothing', async () => {
    playtestLoan();
    await fixture.whenStable();

    expect(document.activeElement?.classList).toContain('back');
    expect(dialog()!.querySelector('.ok')).toBeNull();
  });

  it('should only repay a small remainder in full', () => {
    game.borrow(999);
    game.showInfoCard(loans(game)[0]);
    render();

    expect(repayButtons().length).toBe(1);
    expect(flat(repayButtons()[0])).toContain('100% · 999 PLN');

    click(repayButtons()[0]);
    expect(loans(game)).toEqual([]);
  });

  it('should repay only the chosen contract, even when another one has the same name', () => {
    game.borrow(2000);
    game.borrow(2000);
    const [first, second] = loans(game);
    expect(second.name).toBe(first.name);
    player().totalCash = 5000;
    game.showInfoCard(second);
    render();

    click(repayButtons()[4]);

    expect(loans(game)).toEqual([first]);
    expect(player().totalCash).toBe(3000);
  });

  it('should keep the thing and its income when its loan is repaid', () => {
    setSalary(game, 20000);
    player().totalCash = 150000 - 10000;
    playCard(game, STUDIO); // 10000 borrowed
    player().totalCash = 500000;
    const incomes = [...player().incomes];
    const assets = [...player().assets];
    game.showInfoCard(loans(game)[0]);
    render();

    click(repayButtons().at(-1)!);

    expect(loans(game)).toEqual([]);
    expect(player().incomes).toEqual(incomes);
    expect(player().assets).toEqual(assets);
  });

  it('should sell a thing only after a second click', () => {
    playCard(game, GIFT);
    game.showInfoCard(player().assets[0]);
    render();
    const sell = () => dialog()!.querySelector<HTMLButtonElement>('.sell')!;
    expect(flat(sell())).toBe('Sprzedaj za 800 PLN');

    click(sell());
    expect(player().assets.length).toBe(1);
    click(sell());

    expect(player().assets).toEqual([]);
    expect(player().totalCash).toBe(5800);
  });

  // a sole button of a footer is stretched by the global style
  it('should have OK alone in the footer of a position that cannot be sold or repaid', () => {
    game.showInfoCard(player().incomes[0]);
    render();

    const footer = dialog()!.querySelector('.modal-footer')!;

    expect(Array.from(footer.children).map(flat)).toEqual(['OK']);
    expect(footer.children[0].classList).not.toContain('col-4');
  });

  it('should not offer to repay the loan of a thing bought on credit from the card of the thing', () => {
    playCard(game, TV);
    game.showInfoCard(player().assets[0]);
    render();

    expect(repayButtons()).toEqual([]);
    expect(dialog()!.querySelector('.sell')).not.toBeNull();
  });

  it('should allow no repayment while a card is open', () => {
    game.borrow(2000);
    openCard(game, FEE);
    game.showInfoCard(loans(game)[0]);
    render();

    expect(repayButtons().every(b => b.disabled)).toBe(true);
    expect(flat(dialog()!)).toContain('Teraz nie można spłacać');
  });
});
