import { Injectable } from '@angular/core';

/** The only source of randomness in the game, so that tests can control it. */
@Injectable({
  providedIn: 'root'
})
export class RandomService {

  /** 0..lower, or lower..upper, both inclusive; whole numbers unless a bound has a fraction. */
  random(lower: number, upper?: number): number {
    const [from, to] = upper === undefined ? [0, lower] : [lower, upper];

    return Number.isInteger(from) && Number.isInteger(to)
      ? from + Math.floor(Math.random() * (to - from + 1))
      : from + Math.random() * (to - from);
  }
}
