/*
 * Loan arithmetic, in whole złoty:
 * interest for a month = capital still owed x rate / 12, rounded to the nearest złoty;
 * the instalment is the equal (annuity) payment rounded up, and raised by a złoty if the rounding of interest
 * would otherwise make the last payment bigger than the rest; no payment ever exceeds it.
 */

export interface IPayment {
  payment: number;
  interest: number;
  principal: number;
}

export interface ILoanQuote {
  borrowed: number;
  rate: number;
  months: number;
  instalment: number;
  /** All the instalments together. */
  total: number;
}

/** The shares of the capital still owed that are offered for early repayment. */
const PREPAY_SHARES = [20, 40, 60, 80, 100];
/** A smaller remainder is only repaid whole. */
const WHOLE_ONLY_BELOW = 1000;

export function prepaymentOptions(principal: number): { share: number, amount: number }[] {
  const shares = principal < WHOLE_ONLY_BELOW ? [100] : PREPAY_SHARES;

  return shares.map(share => ({ share, amount: Math.round(principal * share / 100) }));
}

export function termFor(amount: number, terms: { upTo: number, months: number }[]): number {
  return terms.find(term => amount <= term.upTo)!.months;
}

export function instalmentFor(principal: number, rate: number, months: number): number {
  const monthly = rate / 12;
  const exact = monthly ? principal * monthly / (1 - Math.pow(1 + monthly, -months)) : principal / months;

  let instalment = Math.ceil(exact - 1e-9);
  while (schedule(principal, rate, instalment, months).some(p => p.payment > instalment)) {
    instalment++;
  }

  return instalment;
}

/** The payment due next; the last one takes whatever capital is left. */
export function nextPayment(principal: number, rate: number, instalment: number, monthsLeft: number): IPayment {
  const interest = Math.round(principal * rate / 12);
  const last = monthsLeft <= 1 || principal + interest <= instalment;
  const paid = last ? principal : instalment - interest;

  return { payment: paid + interest, interest, principal: paid };
}

export function schedule(principal: number, rate: number, instalment: number, months: number): IPayment[] {
  const payments: IPayment[] = [];
  let left = principal;
  for (let month = months; left > 0 && month > 0; month--) {
    const next = nextPayment(left, rate, instalment, month);
    payments.push(next);
    left -= next.principal;
  }

  return payments;
}

export function quoteLoan(amount: number, rate: number, terms: { upTo: number, months: number }[]): ILoanQuote {
  const months = termFor(amount, terms);
  const instalment = instalmentFor(amount, rate, months);
  const payments = schedule(amount, rate, instalment, months);

  return {
    borrowed: amount,
    rate,
    // rounding up can repay a very small loan early
    months: payments.length,
    instalment: payments.length === 1 ? payments[0].payment : instalment,
    total: payments.reduce((sum, p) => sum + p.payment, 0),
  };
}

/** What a contract looks like after part of the capital is repaid early: the term stays, the instalment drops. */
export function afterPrepayment(principal: number, rate: number, monthsLeft: number, amount: number) {
  const left = principal - amount;
  if (left <= 0) {
    return { principal: 0, instalment: 0, months: 0 };
  }

  const instalment = instalmentFor(left, rate, monthsLeft);

  // rounding up can repay a very small remainder early
  return { principal: left, instalment, months: schedule(left, rate, instalment, monthsLeft).length };
}
