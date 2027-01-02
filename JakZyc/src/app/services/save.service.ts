import { Inject, Injectable, InjectionToken } from '@angular/core';

import { isBasicSaveGame, isSaveGame, ISaveGame, SAVE_VERSION } from '../models/save-game.model';
import { migrateFromVersion1, migrateFromVersion2, migrateFromVersion3 } from '../models/save-migration';

export const SAVE_KEY = 'jakzyc.save';
/** A copy of a save of an older version, kept before it is first overwritten in the new format. */
export const OLD_SAVE_BACKUP_KEY = 'jakzyc.save.v1';
export const V2_SAVE_BACKUP_KEY = 'jakzyc.save.v2';
export const V3_SAVE_BACKUP_KEY = 'jakzyc.save.v3';
const BACKUP_KEYS: Record<number, string> = { 1: OLD_SAVE_BACKUP_KEY, 2: V2_SAVE_BACKUP_KEY, 3: V3_SAVE_BACKUP_KEY };

/** The browser may refuse access to local storage altogether; then there is none. */
export const GAME_STORAGE = new InjectionToken<Storage | null>('GAME_STORAGE', {
  providedIn: 'root',
  factory: () => {
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  },
});

export type LoadResult =
  | { status: 'loaded', save: ISaveGame, migrated: boolean }
  | { status: 'empty' | 'damaged' | 'newer' | 'unavailable' };

export type WriteResult = 'saved' | 'conflict' | 'failed';

/** Keeps one game in the browser. It never deletes or silently replaces a save it cannot read. */
@Injectable({
  providedIn: 'root'
})
export class SaveService {

  /** Revision this window last read or wrote. */
  private revision = 0;
  /** The text this window wrote last; while it is still stored, there is no need to read it again. */
  private written: string | null = null;

  constructor(@Inject(GAME_STORAGE) private storage: Storage | null) { }

  load(): LoadResult {
    let text: string | null;
    try {
      if (!this.storage) {
        return { status: 'unavailable' };
      }
      text = this.storage.getItem(SAVE_KEY);
    } catch {
      return { status: 'unavailable' };
    }

    if (text === null) {
      return { status: 'empty' };
    }

    let save = this.parse(text);
    if (save?.version > SAVE_VERSION) {
      return { status: 'newer' };
    }

    // only a version 1 save changes in a way the player has to be told about
    const migrated = save?.version === 1 && isBasicSaveGame(save);
    try {
      if (migrated) {
        save = migrateFromVersion1(save);
      }
      if (save?.version === 2 && isBasicSaveGame(save)) {
        save = migrateFromVersion2(save);
      }
      if (save?.version === 3 && isBasicSaveGame(save)) {
        save = migrateFromVersion3(save);
      }
    } catch {
      return { status: 'damaged' };
    }
    if (save?.version !== SAVE_VERSION || !isSaveGame(save)) {
      return { status: 'damaged' };
    }

    this.revision = save.revision;

    return { status: 'loaded', save, migrated };
  }

  /** `replace` is for a new game the player has asked for: it overwrites whatever is there. */
  write(game: Omit<ISaveGame, 'version' | 'revision'>, replace = false): WriteResult {
    try {
      if (!this.storage) {
        return 'failed';
      }

      const stored = this.storage.getItem(SAVE_KEY);
      // a save holds the whole history, so parsing it before every write would grow with the game
      const previous = stored !== null && stored === this.written
        ? { version: SAVE_VERSION, revision: this.revision }
        : this.parse(stored ?? '');
      if (!replace && stored !== null && previous?.revision !== this.revision) {
        return 'conflict';
      }
      if (BACKUP_KEYS[previous?.version]) {
        this.storage.setItem(BACKUP_KEYS[previous.version], stored!);
      }

      const revision = (previous?.revision ?? 0) + 1;
      const text = JSON.stringify({ ...game, version: SAVE_VERSION, revision });
      this.storage.setItem(SAVE_KEY, text);
      this.written = text;
      this.revision = revision;

      return 'saved';
    } catch {
      return 'failed';
    }
  }

  private parse(text: string): any {
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  }
}
