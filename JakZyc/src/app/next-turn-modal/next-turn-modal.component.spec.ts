import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { EventCardComponent } from '../event-card/event-card.component';
import { EventTypeEnum } from '../models/constants/event-type.enum';
import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { ALL_EVENTS_LIST, BUYBACK_EVENT_ID, IEvent } from '../models/event.model';
import { PlnPipePipe } from '../pipes/pln.pipe';
import { GameService } from '../services/game.service';
import { createGame, FakeRandom, loans, setSalary } from '../testing/game-test-setup';
import { CAR, COINS, FEE, GIFT, JOB_LOSS, OFFER, STREAMING, TV } from '../testing/test-cards';
import { NextTurnModalComponent } from './next-turn-modal.component';

const ANIMATION_MS = 3000;

describe('next turn modal', () => {
  let game: GameService;
  let fixture: ComponentFixture<NextTurnModalComponent>;

  beforeEach(() => {
    vi.useFakeTimers();
    game = createGame(new FakeRandom(), {
      imports: [NgbModule],
      declarations: [NextTurnModalComponent, EventCardComponent, PlnPipePipe],
    }).game;
    setSalary(game, 1600);
    fixture = TestBed.createComponent(NextTurnModalComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.inject(NgbModal).dismissAll();
    vi.useRealTimers();
  });

  const dialog = () => document.querySelector('ngb-modal-window') as HTMLElement | null;
  const buttons = () => Array.from(dialog()!.querySelectorAll('button')) as HTMLButtonElement[];
  const button = (label: string) => buttons().find(b => b.textContent!.trim() === label)!;
  const cash = () => game.player$.value.totalCash;

  const render = (ms = 0) => {
    vi.advanceTimersByTime(ms);
    TestBed.tick(); // checks the views attached outside the fixture, like the modal window
    fixture.detectChanges();
  };

  const startTurn = (card?: IEvent) => {
    if (card) {
      // the card has to be on the table before the dialog describes it
      const emit = game.showNextTurnModalE$.emit.bind(game.showNextTurnModalE$);
      vi.spyOn(game.showNextTurnModalE$, 'emit').mockImplementationOnce(show => {
        game.currentEvent$.next({ ...card });
        emit(show);
      });
    }
    game.startNewTurn();
    render();
  };

  const finish = () => {
    TestBed.inject(NgbModal).dismissAll();
    vi.clearAllTimers();
  };

  const press = (target: HTMLElement, key: string) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, bubbles: true }));
    render(500);
  };

  it('should stay open and unresolved on Escape, other keys and backdrop clicks', () => {
    startTurn(FEE);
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
  });

  it('should offer only explicit decision buttons, with no close cross', () => {
    startTurn(OFFER);
    render(ANIMATION_MS);

    expect(buttons().map(b => b.textContent!.trim())).toEqual(['Odrzuć', 'Kup']);
    finish();
  });

  it('should not put the keyboard focus on a decision button', () => {
    startTurn();
    render(ANIMATION_MS);

    expect(document.activeElement?.tagName).not.toBe('BUTTON');
    finish();
  });

  it('should not accept a decision before the card is revealed', () => {
    startTurn(FEE);

    button('OK').click();
    render(100);

    expect(button('OK').disabled).toBe(true);
    expect(cash()).toBe(1600);
    render(ANIMATION_MS);
    expect(button('OK').disabled).toBe(false);
    finish();
  });

  it('should resolve a card once on a double click and close', () => {
    startTurn(FEE);
    render(ANIMATION_MS);

    const ok = button('OK');
    ok.click();
    ok.click();
    render(1000);

    expect(cash()).toBe(1550);
    expect(dialog()).toBeNull();
    vi.clearAllTimers();
  });

  it('should show the same card again after a reload', () => {
    startTurn(FEE);
    render(ANIMATION_MS);
    TestBed.inject(NgbModal).dismissAll();
    render(1000);
    fixture.destroy();
    game.updatePlayerInfo(game.player$.value); // stores the card set up above

    fixture = TestBed.createComponent(NextTurnModalComponent);
    fixture.detectChanges();
    render();
    render(ANIMATION_MS);

    expect(dialog()!.textContent).toContain('Opłata');
    finish();
  });

  it('should show the terms of the loan before a purchase on credit', () => {
    startTurn(TV);
    render(ANIMATION_MS);

    const text = dialog()!.textContent!.replace(/\s+/g, ' ');
    expect(text).toContain('Kredyt 1000 PLN, liczba rat: 3, po 339 PLN');
    expect(text).toContain('Razem oddasz 1017 PLN');
    finish();
  });

  it('should not allow an offer that cannot be paid for', () => {
    startTurn(); // the drawn card is a coin for 5000, only for cash
    render(ANIMATION_MS);

    expect(button('Kup').disabled).toBe(true);
    expect(dialog()!.textContent).toContain('tylko za gotówkę');
    finish();
  });

  it('should say that the bank has granted an emergency loan', () => {
    game.player$.value.totalCash = -1000;
    game.player$.value.age.day = 22; // the next week is a payday

    startTurn();
    render(ANIMATION_MS);

    expect(dialog()!.querySelector('.emergency')!.textContent).toContain('kredytu awaryjnego: 1600 PLN');
    finish();
  });

  it('should say that something has to be sold when the bank lends no more', () => {
    const player = game.player$.value;
    player.assets.push({ name: 'rower', value: 1000, assetId: 1 }); // limit 16800, sells for 800
    player.totalCash = -18100;
    player.age.day = 22; // the next week is a payday

    startTurn(FEE);
    render(ANIMATION_MS);

    expect(dialog()!.querySelector('.insolvent')!.textContent).toContain('Brakuje 500 PLN');
    finish();
  });

  [JOB_LOSS, STREAMING].forEach(card => {
    it(`should mark a card that cannot be refused even when it takes nothing today: ${card.name}`, () => {
      startTurn(card);
      render(ANIMATION_MS);

      expect(dialog()!.textContent).toContain('bez możliwości odmowy');
      finish();
    });
  });

  describe('a card that cannot be avoided', () => {
    // PT14: money that comes by itself is as inevitable as a cost
    const care = { ...ALL_EVENTS_LIST.find(c => c.id === 543)!, monthlyProfit: 250 };
    const bonus = ALL_EVENTS_LIST.find(c => c.id === 166)!;

    [care, bonus, FEE, TV].forEach(card => {
      it(`should have only OK and stay on Escape: ${card.name}`, () => {
        startTurn(card);
        render(ANIMATION_MS);
        expect(buttons().map(b => b.textContent!.trim())).toEqual(['OK']);

        press(dialog()!.querySelector('.modal-body') as HTMLElement, 'Escape');
        expect(game.turnPending$.value).toBe(true);
        expect(game.finishTurn(DialogResultEnum.Reject)).toBe(false);
        finish();
      });
    });
  });

  describe('money on a card', () => {
    // PT17: the colour follows what the card does with the money, not its wording
    const cases: [string, IEvent, string, string, string][] = [
      ['a cost', FEE, '.amount', 'money-out', 'Koszt: 50 PLN'],
      ['money received', ALL_EVENTS_LIST.find(c => c.id === 171)!, '.amount', 'money-in', 'Dostajesz: 300 PLN'],
      ['a present', GIFT, '.amount', 'money-in', 'Dostajesz rzecz o wartości: 1000 PLN'],
      ['a mandatory purchase', TV, '.amount', 'money-out', 'Cena: 1000 PLN'],
      ['a temporary income', ALL_EVENTS_LIST.find(c => c.id === 543)!, '.monthly', 'money-in', '+150 PLN przez 2 mies.'],
      ['a subscription', STREAMING, '.monthly', 'money-out', '-50 PLN przez 3 mies.'],
    ];

    cases.forEach(([name, card, selector, tone, text]) => {
      it(`should mark ${name}`, () => {
        startTurn(card);
        render(ANIMATION_MS);

        const line = dialog()!.querySelector(selector)!;
        expect(line.classList).toContain(tone);
        expect(line.textContent!.replace(/\s+/g, ' ')).toContain(text);
        finish();
      });
    });

    it('should leave the price of a voluntary offer neutral', () => {
      startTurn();
      render(ANIMATION_MS);

      const amount = dialog()!.querySelector('.amount')!;
      expect(amount.classList).not.toContain('money-in');
      expect(amount.classList).not.toContain('money-out');
      finish();
    });
  });

  it('should leave no animation timer behind when destroyed', () => {
    startTurn();

    fixture.destroy();
    TestBed.inject(NgbModal).dismissAll();
    vi.advanceTimersByTime(1000); // lets the window's own closing transition finish

    expect(vi.getTimerCount()).toBe(0); // the drawing animation interval is gone
  });
  describe('a loan taken on the card', () => {
    const click = (selector: string) => {
      (dialog()!.querySelector(selector) as HTMLButtonElement).click();
      render(100);
    };
    const inDialog = (selector: string) => dialog()!.querySelector(selector);

    // cash 1600, the card costs 2000
    const dear = { ...COINS, value: 2000 };

    it('should show the terms first and lend exactly what is missing, leaving the card open', () => {
      startTurn(dear);
      render(ANIMATION_MS);
      expect(button('Kup').disabled).toBe(true);

      click('.open-loan');
      expect((inDialog('.card-loan-amount') as HTMLInputElement).value).toBe('400');
      expect(inDialog('.card-loan-terms')!.textContent).toContain('12% rocznie');
      expect(cash()).toBe(1600);

      click('.take-loan');

      expect(cash()).toBe(2000);
      expect(game.turnPending$.value).toBe(true);
      expect(game.currentEvent$.value.name).toBe(COINS.name);
      expect(game.player$.value.assets).toEqual([]);
      expect(inDialog('.card-loan')).toBeNull();
      expect(button('Kup').disabled).toBe(false);
      finish();
    });

    it('should close the loan form with Escape and only then turn the offer down', () => {
      startTurn(dear);
      render(ANIMATION_MS);
      click('.open-loan');
      const body = inDialog('.modal-body') as HTMLElement;

      press(body, 'Escape');
      expect(inDialog('.card-loan-amount')).toBeNull();
      expect(game.turnPending$.value).toBe(true);

      press(body, 'Escape');
      expect(game.turnPending$.value).toBe(false);
      expect(cash()).toBe(1600);
      finish();
    });
  });

  describe('keyboard shortcuts', () => {
    const body = () => dialog()!.querySelector('.modal-body') as HTMLElement;
    const pending = () => game.turnPending$.value;

    it('should accept a mandatory card with Enter, once it is revealed', () => {
      startTurn(FEE);

      press(body(), 'Enter');
      expect(cash()).toBe(1600);

      render(ANIMATION_MS);
      press(body(), 'Enter');

      expect(cash()).toBe(1550);
      expect(pending()).toBe(false);
      finish();
    });

    it('should buy an offer that can be paid in cash with Enter, once', () => {
      startTurn(OFFER);
      render(ANIMATION_MS);

      press(body(), ' ');
      expect(pending()).toBe(true);
      body().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      body().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      render(500);

      expect(pending()).toBe(false);
      expect(cash()).toBe(700);
      expect(game.player$.value.assets.map(a => a.name)).toEqual([OFFER.name]);
      finish();
    });

    it('should never take a loan on an offer with Enter', () => {
      startTurn(CAR); // 5000 with 1600 on the account: the button says "Kup na kredyt"
      render(ANIMATION_MS);
      expect(button('Kup na kredyt').disabled).toBe(false);

      press(body(), 'Enter');

      expect(pending()).toBe(true);
      expect(cash()).toBe(1600);
      expect(loans(game)).toEqual([]);
      finish();
    });

    it('should sell to a buyer with Enter', () => {
      game.player$.value.assets.push({ name: 'rower', value: 1000, assetId: 1 });
      startTurn({
        id: BUYBACK_EVENT_ID, name: 'rower', description: '', type: EventTypeEnum.Event, value: 1200,
        isRejectable: true, effect: 'buyback', assetId: 1, assetValue: 1000,
      });
      render(ANIMATION_MS);

      press(body(), 'Enter');

      expect(cash()).toBe(2800);
      expect(game.player$.value.assets).toEqual([]);
      finish();
    });

    it('should not borrow for a cash offer with Enter, but turn it down with Escape', () => {
      startTurn();
      render(ANIMATION_MS);

      press(body(), 'Enter');
      press(body(), ' ');
      expect(pending()).toBe(true);
      expect(loans(game)).toEqual([]);

      press(body(), 'Escape');

      expect(pending()).toBe(false);
      expect(cash()).toBe(1600);
      expect(game.player$.value.assets).toEqual([]);
      finish();
    });

    it('should not turn down a mandatory card with Escape', () => {
      startTurn(FEE);
      render(ANIMATION_MS);

      press(body(), 'Escape');

      expect(pending()).toBe(true);
      finish();
    });

    it('should ignore a held key', () => {
      startTurn(FEE);
      render(ANIMATION_MS);

      body().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true }));

      expect(pending()).toBe(true);
      finish();
    });
  });
});
