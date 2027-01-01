import { Injectable } from '@angular/core';
import _ from 'lodash';

/** The only source of randomness in the game, so that tests can control it. */
@Injectable({
  providedIn: 'root'
})
export class RandomService {

  /** Same contract as `_.random`: 0..lower, or lower..upper; a float when a bound is a float. */
  random(lower: number, upper?: number): number {
    return upper === undefined ? _.random(lower) : _.random(lower, upper);
  }
}
