import { EventTypeEnum } from '../models/constants/event-type.enum';
import { IEvent } from '../models/event.model';

/* Cards with round numbers, so that the tests of the rules do not depend on the catalog. */

const { SmallDeal, BigDeal, Event: Happening, Purchase } = EventTypeEnum;

const card = (id: number, name: string, type: EventTypeEnum, value: number, more: Partial<IEvent> = {}): IEvent =>
  ({ id, name, description: '', type, value, ...more });

export const FEE = card(9001, 'Opłata', Happening, -50);
export const WINDFALL = card(9002, 'Znalezione pieniądze', Happening, 500);
export const TV = card(9003, 'Telewizor na raty', Purchase, 1000, { asset: true, onCredit: true });
export const GADGET = card(9004, 'Gadżet', Purchase, 900, { asset: true });
export const OFFER = card(9005, 'Rower od sąsiada', Purchase, 900, { asset: true, isRejectable: true });
export const STUDIO = card(9006, 'Kawalerka', BigDeal, 150000, { asset: true, monthlyProfit: 1500, isRejectable: true });
export const CAR = card(9007, 'Samochód', BigDeal, 5000, { asset: true, monthlyProfit: -500, isRejectable: true });
export const STREAMING = card(9008, 'Abonament', Purchase, 0, { monthlyProfit: -50, months: 3, effect: 'subscription' });
export const JOB_LOSS = card(9009, 'Utrata pracy', Happening, 0, { effect: 'jobLoss', months: 2 });
export const GIFT = card(9010, 'Rower w prezencie', Happening, 0, { asset: true, assetValue: 1000, effect: 'gift' });
export const COINS = card(9011, 'Moneta', SmallDeal, 500,
  { asset: true, valueOutcomes: [900, 300], cashOnly: true, isRejectable: true });
export const COURSE = card(9012, 'Kurs', SmallDeal, 300,
  { incomeOutcomes: [0, 60], cashOnly: true, isRejectable: true, once: true });
export const bill = (amount: number) => card(9100, 'Duży rachunek', Happening, -amount);
