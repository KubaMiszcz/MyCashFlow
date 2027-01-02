import { GameSettingsService } from '../services/game-settings.service';
import { instalmentFor, nextPayment, quoteLoan, schedule, termFor } from './loan';

const { terms } = new GameSettingsService().credit;

const total = (values: number[]) => values.reduce((a, b) => a + b, 0);

describe('loan arithmetic', () => {

  it('should choose a few terms depending on the amount', () => {
    const months = (amount: number) => termFor(amount, terms);

    expect([100, 1000, 1001, 3000, 8000, 8001, 20000, 50000, 50001, 400000].map(months))
      .toEqual([3, 3, 6, 6, 12, 24, 24, 36, 48, 48]);
  });

  it('should charge interest on the capital still owed and repay it in full', () => {
    const quote = quoteLoan(10000, 0.1, terms);
    const payments = schedule(10000, 0.1, quote.instalment, quote.months);

    expect(quote).toEqual({ borrowed: 10000, rate: 0.1, months: 24, instalment: 462, total: 11074 });
    expect(payments[0]).toEqual({ payment: 462, interest: 83, principal: 379 });
    expect(payments[1].interest).toBe(80);
    expect(payments[23].payment).toBeLessThanOrEqual(462);
    expect(total(payments.map(p => p.principal))).toBe(10000);
    expect(total(payments.map(p => p.payment))).toBe(quote.total);
  });

  it('should keep every amount in whole złoty and never repay more capital than borrowed', () => {
    for (let amount = 100; amount <= 60000; amount += 997) {
      [0.1, 0.12, 0.14].forEach(rate => {
        const { instalment, months } = quoteLoan(amount, rate, terms);
        const payments = schedule(amount, rate, instalmentFor(amount, rate, termFor(amount, terms)), termFor(amount, terms));

        expect(payments.length).toBe(months);
        expect(total(payments.map(p => p.principal))).toBe(amount);
        expect(payments.every(p => Number.isInteger(p.payment) && p.principal > 0)).toBe(true);
        expect(payments.every(p => p.payment <= instalment)).toBe(true);
      });
    }
  });

  it('should never take more than the announced instalment, the last one included', () => {
    // with 1078 zł over 6 months, rounding the interest would leave 186 zł for a last instalment after five of 185
    const { instalment, months } = quoteLoan(1078, 0.1, [{ upTo: 2000, months: 6 }]);

    expect(instalment).toBe(186);
    expect(schedule(1078, 0.1, instalment, months).every(p => p.payment <= instalment)).toBe(true);
  });

  it('should repay a contract without interest in equal parts', () => {
    expect(schedule(300, 0, 100, 3).map(p => p.payment)).toEqual([100, 100, 100]);
  });

  it('should take whatever capital is left with the last instalment', () => {
    expect(nextPayment(50, 0.12, 100, 5)).toEqual({ payment: 51, interest: 1, principal: 50 });
    expect(nextPayment(500, 0.12, 100, 1)).toEqual({ payment: 505, interest: 5, principal: 500 });
  });
});
