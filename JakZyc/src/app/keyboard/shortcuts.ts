/*
 * The keyboard shortcuts of the game. Every screen that reacts to a key asks here first, so that the
 * same rules hold everywhere: typing in a field and using a focused control keep working as usual,
 * a held key counts once, and one press is never handled twice.
 */

export type Shortcut = 'confirm' | 'cancel' | 'next';

const KEYS: Record<string, Shortcut> = { Enter: 'confirm', Escape: 'cancel', ' ': 'next' };

const isEditable = (target: Element) =>
  !!target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');

/** Controls that already do something on their own with the key. */
const handlesItself = (target: Element, shortcut: Shortcut) => {
  if (shortcut === 'confirm') {
    return !!target.closest('button, a[href], summary, [role="button"]');
  }

  // a link does nothing on Space, so the game may use it there
  return shortcut === 'next' && !!target.closest('button, summary, [role="button"]');
};

export function shortcutOf(event: KeyboardEvent): Shortcut | null {
  const shortcut = KEYS[event.key];
  if (!shortcut || event.defaultPrevented || event.repeat
    || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) {
    return null;
  }

  const target = event.target instanceof Element ? event.target : null;
  if (target && (isEditable(target) || handlesItself(target, shortcut))) {
    return null;
  }

  return shortcut;
}

/** A key held down on a button would press it again and again. */
export function stopRepeatedPress(event: KeyboardEvent): void {
  if (event.repeat && (event.key === 'Enter' || event.key === ' ')
    && event.target instanceof Element && event.target.closest('button, a[href]')) {
    event.preventDefault();
  }
}
