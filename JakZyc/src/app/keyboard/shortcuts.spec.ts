import { Shortcut, shortcutOf, stopRepeatedPress } from './shortcuts';

describe('keyboard shortcuts', () => {
  const press = (key: string, target?: Element, more: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...more });
    let result: Shortcut | null = null;
    const listener = (e: Event) => result = shortcutOf(e as KeyboardEvent);
    const source = target ?? document.body;
    document.body.append(source === document.body ? document.createTextNode('') : source);
    source.addEventListener('keydown', listener);
    source.dispatchEvent(event);
    source.removeEventListener('keydown', listener);

    return { result, event };
  };
  const element = (html: string) => {
    const host = document.createElement('div');
    host.innerHTML = html;

    return host.firstElementChild!;
  };

  it('should map the three keys', () => {
    expect(press('Enter').result).toBe('confirm');
    expect(press('Escape').result).toBe('cancel');
    expect(press(' ').result).toBe('next');
    expect(press('a').result).toBeNull();
  });

  it('should ignore a held key, modifiers and a press somebody else has handled', () => {
    expect(press(' ', undefined, { repeat: true }).result).toBeNull();
    expect(press('Enter', undefined, { ctrlKey: true }).result).toBeNull();
    expect(press(' ', undefined, { shiftKey: true }).result).toBeNull();

    const handled = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    handled.preventDefault();
    expect(shortcutOf(handled)).toBeNull();
  });

  it.each(['<input>', '<textarea></textarea>', '<select></select>', '<div contenteditable="true"></div>'])(
    'should leave the keyboard to %s', html => {
      for (const key of ['Enter', 'Escape', ' ']) {
        expect(press(key, element(html)).result, key).toBeNull();
      }
    });

  it('should leave a focused button to itself, and use Space on a link', () => {
    expect(press('Enter', element('<button></button>')).result).toBeNull();
    expect(press(' ', element('<button></button>')).result).toBeNull();
    expect(press('Escape', element('<button></button>')).result).toBe('cancel');
    expect(press('Enter', element('<a href="#"></a>')).result).toBeNull();
    expect(press(' ', element('<a href="#"></a>')).result).toBe('next');
  });

  it('should stop a held key from pressing a button again', () => {
    const button = element('<button></button>');
    const { event: first } = press('Enter', button);
    stopRepeatedPress(first);
    expect(first.defaultPrevented).toBe(false);

    const held = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, cancelable: true });
    Object.defineProperty(held, 'target', { value: button });
    stopRepeatedPress(held);
    expect(held.defaultPrevented).toBe(true);
  });
});
