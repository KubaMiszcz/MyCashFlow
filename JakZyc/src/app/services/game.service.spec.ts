import { TestBed } from '@angular/core/testing';

import { ALL_EVENTS_LIST } from '../models/event.model';
import { GameService } from './game.service';

describe('GameService', () => {
  it('should not rename catalog events while initialising', () => {
    const namesBefore = ALL_EVENTS_LIST.map(e => e.name);

    TestBed.inject(GameService);

    expect(ALL_EVENTS_LIST.map(e => e.name)).toEqual(namesBefore);
  });
});
