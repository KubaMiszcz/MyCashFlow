import { EventTypeEnum } from './constants/event-type.enum';
import { IncomeTypeEnum } from './constants/income-type.enum';
import { IIncome } from './income.model';
import { IPlayer } from './player.model';
import { ISaveGame } from './save-game.model';

/** Trainings of the old catalog; they were listed as property, but there is nothing to sell. */
const OLD_TRAINING_IDS = [67, 68, 69];

/**
 * Reads a version 1 save (0.2.5/0.2.6 before the new economy). Nothing already agreed changes:
 * a loan keeps its instalment and the number of instalments left, and bears no further interest.
 */
export function migrateFromVersion1(save: any): ISaveGame {
  save.seats.forEach((seat: any) => migratePlayer(seat.player));

  const card = save.currentEvent;
  const buys = [EventTypeEnum.SmallDeal, EventTypeEnum.BigDeal, EventTypeEnum.Purchase].includes(card.type);
  if (buys && !OLD_TRAINING_IDS.includes(card.id)) {
    card.asset = true; // in version 1 every such card left the player with an item
  }

  return { ...save, version: 2, handover: null };
}

/**
 * Reads a version 2 save (0.2.6). Money, loans, things and the open card stay as they are; what was
 * paid for things and how debt and net worth went in the past is not known and is not made up.
 */
export function migrateFromVersion2(save: any): ISaveGame {
  save.seats.forEach((seat: any) => seat.player.seenCards = {});

  return { ...save, version: 3 };
}

/**
 * Reads a version 3 save (0.2.7). Nothing changes for the players: a party for several goes on changing
 * hands every week, and the plan of offers to buy is made at the next turn, for what is left of the year.
 */
export function migrateFromVersion3(save: any): ISaveGame {
  return { ...save, version: 4, turnLength: 1, turnWeeks: save.turnPending ? 1 : 0 };
}

function migratePlayer(player: IPlayer): void {
  player.expenses.filter(e => e.type === IncomeTypeEnum.Loan).forEach(loan => {
    loan.name = loan.name.replace(/\s*\(\d+(mcy|mce|mc)\)$/, '');
    loan.principal = Math.abs(loan.value) * loan.duration!;
    loan.borrowed = loan.principal;
    loan.rate = 0;
    loan.loanKind = 'legacy';
  });

  player.assets.forEach((asset, index) => {
    asset.assetId = index + 1;
    if (OLD_TRAINING_IDS.includes(asset.relatedEventId!)) {
      asset.unsellable = true;
    }
  });
  linkFlows(player.assets, [...player.incomes, ...player.expenses].filter(i => i.type !== IncomeTypeEnum.Loan));

  player.assetsAcquired = player.assets.length;
  player.status = 'playing';
  player.unemployedPaydays = 0;
  player.insolvent = false;
  player.takenCards = {};
}

/** Version 1 did not say which item a monthly flow belongs to; each card gave at most one of each. */
function linkFlows(assets: IIncome[], flows: IIncome[]): void {
  assets.forEach(asset => {
    const flow = flows.find(f => f.assetId === undefined && f.relatedEventId === asset.relatedEventId);
    if (flow) {
      flow.assetId = asset.assetId;
    }
  });
}
