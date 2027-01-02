import { FormsModule } from '@angular/forms';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlnPipePipe } from '../pipes/pln.pipe';
import { GameService } from '../services/game.service';
import { createGame, loans, openCard, playCard, playTurns, setSalary } from '../testing/game-test-setup';
import { CAR, FEE, GIFT, STUDIO } from '../testing/test-cards';
import { BankPageComponent } from './bank-page.component';

describe('bank page', () => {
  let game: GameService;
  let fixture: ComponentFixture<BankPageComponent>;

  beforeEach(() => {
    game = createGame(undefined, { imports: [FormsModule], declarations: [BankPageComponent, PlnPipePipe] }).game;
    setSalary(game, 2000);
    fixture = TestBed.createComponent(BankPageComponent);
    fixture.detectChanges();
  });

  const page = () => fixture.nativeElement as HTMLElement;
  const text = (selector: string) => page().querySelector(selector)!.textContent!.replace(/\s+/g, ' ').trim();
  const click = (selector: string) => {
    (page().querySelector(selector) as HTMLButtonElement).click();
    fixture.detectChanges();
  };

  it('should show the limit and what is left of it', () => {
    expect(text('.limit')).toBe('20000 PLN');
    expect(text('.available')).toBe('20000 PLN');
  });

  it('should show the terms first and lend only after a confirmation', () => {
    fixture.componentInstance.amount = 10000;
    fixture.detectChanges();
    expect(text('.quote')).toContain('Liczba rat: 24, po 471 PLN');

    click('.borrow');
    expect(loans(game)).toEqual([]);
    expect(text('.borrow')).toBe('Potwierdź: pożyczam 10000 PLN');
    click('.borrow');

    expect(loans(game).length).toBe(1);
    expect(game.player$.value.totalCash).toBe(12000);
    expect(text('.available')).toBe('10000 PLN');
  });

  it('should forget a loan waiting for confirmation when the week or the player changes', () => {
    fixture.componentInstance.amount = 5000;
    fixture.detectChanges();
    click('.borrow'); // asks for the confirmation
    playTurns(game, 1);
    fixture.detectChanges();

    expect(text('.borrow')).toBe('Weź pożyczkę');
    click('.borrow');
    expect(loans(game)).toEqual([]);
  });

  it('should print the interest rate without floating point noise', () => {
    fixture.componentInstance.amount = 5000;
    fixture.detectChanges();
    click('.borrow');
    click('.borrow');
    loans(game)[0].rate = 0.14; // 0.14 * 100 is 14.000000000000002
    fixture.detectChanges();

    expect(page().textContent).toContain('14% rocznie');
    expect(page().textContent).not.toContain('14.0000');
  });

  it('should offer no loan beyond the limit', () => {
    fixture.componentInstance.amount = 20001;
    fixture.detectChanges();

    expect(page().querySelector('.borrow')).toBeNull();
  });

  it('should sell a thing after a confirmation', () => {
    playCard(game, GIFT);
    fixture.detectChanges();

    click('.sell');
    expect(game.player$.value.assets.length).toBe(1);
    click('.sell');

    expect(game.player$.value.assets).toEqual([]);
    expect(game.player$.value.totalCash).toBe(2800);
  });

  it('should say what each thing brings or costs every month, before it is sold', () => {
    playCard(game, { ...STUDIO, value: 1500 }); // earns 1500 a month
    playCard(game, CAR); // costs 500 a month
    playCard(game, GIFT);
    fixture.detectChanges();

    const flows = Array.from(page().querySelectorAll('.asset'))
      .map(asset => asset.querySelector('.flow')?.textContent!.replace(/\s+/g, ' ').trim());

    expect(flows).toEqual(['przynosi 1500 PLN miesięcznie', 'kosztuje 500 PLN miesięcznie', undefined]);
  });

  it('should say how much is missing and what selling everything would bring', () => {
    playCard(game, GIFT); // worth 1000
    const player = game.player$.value;
    player.totalCash = -500;
    player.insolvent = true;
    fixture.detectChanges();

    expect(text('.shortfall')).toContain('Brakuje 500 PLN');
    expect(text('.shortfall')).toContain('800 PLN');

    click('.sell');
    click('.sell');

    expect(player.insolvent).toBe(false);
    expect(page().querySelector('.shortfall')).toBeNull();
  });

  it('should be closed while a card is open', async () => {
    openCard(game, FEE);
    fixture.detectChanges();
    await fixture.whenStable(); // the form control is disabled asynchronously

    expect(text('.closed')).toContain('Bank jest teraz zamknięty');
    expect((page().querySelector('.loan-amount') as HTMLInputElement).disabled).toBe(true);
  });

  describe('early repayment', () => {
    const shares = () => Array.from(page().querySelectorAll('.share')) as HTMLButtonElement[];
    const labels = () => shares().map(b => b.textContent!.replace(/\s+/g, ' ').trim());
    const borrow = (amount: number) => {
      game.borrow(amount);
      fixture.detectChanges();
    };

    it('should offer shares of the capital still owed, with the amounts', () => {
      borrow(4321);

      expect(labels()).toEqual(['20% · 864 PLN', '40% · 1728 PLN', '60% · 2593 PLN', '80% · 3457 PLN', '100% · 4321 PLN']);
    });

    it('should show the new instalment before anything is paid', () => {
      borrow(6000);
      const cash = game.player$.value.totalCash;

      shares()[1].click(); // 40 %
      fixture.detectChanges();

      expect(text('.preview')).toContain(`Nowa rata: ${game.quotePrepayment(1, 2400)!.instalment} PLN`);
      expect(game.player$.value.totalCash).toBe(cash);
      click('.prepay');
      expect(loans(game)[0].principal).toBe(3600);
      expect(shares()[0].textContent).toContain('720 PLN');
    });

    it('should not offer what the account cannot pay', () => {
      borrow(6000);
      game.player$.value.totalCash = 2500;
      fixture.detectChanges();

      expect(shares().map(b => b.disabled)).toEqual([false, false, true, true, true]);
    });

    it('should only repay a small remainder in full', () => {
      borrow(999);

      expect(shares()).toEqual([]);
      click('.payoff');
      expect(loans(game)).toEqual([]);
    });
  });
});
