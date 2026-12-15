import { useEffect, useRef } from 'react';

export interface HotkeyOptions {
  /** Whether the hotkey is currently active. Default: true */
  enabled?: boolean;
  /** Prevent default browser behavior. Default: true */
  preventDefault?: boolean;
  /** Stop event propagation. Default: false */
  stopPropagation?: boolean;
  /** Only fire when target is document/body (ignore when typing in inputs). Default: true */
  ignoreInputs?: boolean;
}

type HotkeyHandler = (event: KeyboardEvent) => void;

/**
 * React hook for handling keyboard shortcuts.
 * Supports modifiers: mod (Cmd on Mac, Ctrl elsewhere), ctrl, alt, shift, meta.
 *
 * @example
 * useHotkeys('mod+k', () => openSearch());
 * useHotkeys('esc', () => closeModal(), { enabled: isOpen });
 * useHotkeys(['mod+s', 'ctrl+s'], (e) => saveDocument(e));
 */
export function useHotkeys(
  keys: string | string[],
  handler: HotkeyHandler,
  options: HotkeyOptions = {},
): void {
  const {
    enabled = true,
    preventDefault = true,
    stopPropagation = false,
    ignoreInputs = true,
  } = options;

  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!enabled) return;

    const keyList = Array.isArray(keys) ? keys : [keys];
    const normalized = keyList.map(normalizeHotkey);

    const onKeyDown = (event: KeyboardEvent) => {
      if (ignoreInputs && isInputTarget(event.target)) {
        return;
      }

      const pressed = normalizeEvent(event);

      if (normalized.some((combo) => combo === pressed)) {
        if (preventDefault) event.preventDefault();
        if (stopPropagation) event.stopPropagation();
        handlerRef.current(event);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [keys, enabled, preventDefault, stopPropagation, ignoreInputs]);
}

function isInputTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

function normalizeHotkey(hotkey: string): string {
  const parts = hotkey.toLowerCase().split('+').map((p) => p.trim());
  const modifiers: string[] = [];
  let key = '';

  for (const part of parts) {
    if (part === 'mod') {
      modifiers.push(isMac() ? 'meta' : 'ctrl');
    } else if (part === 'ctrl' || part === 'control') {
      modifiers.push('ctrl');
    } else if (part === 'alt' || part === 'option') {
      modifiers.push('alt');
    } else if (part === 'shift') {
      modifiers.push('shift');
    } else if (part === 'meta' || part === 'cmd' || part === 'command') {
      modifiers.push('meta');
    } else {
      key = part === 'esc' || part === 'escape' ? 'escape' : part;
    }
  }

  const sortedMods = [...new Set(modifiers)].sort();
  return [...sortedMods, key].filter(Boolean).join('+');
}

function normalizeEvent(event: KeyboardEvent): string {
  const modifiers: string[] = [];
  if (event.ctrlKey) modifiers.push('ctrl');
  if (event.altKey) modifiers.push('alt');
  if (event.shiftKey) modifiers.push('shift');
  if (event.metaKey) modifiers.push('meta');

  const key = event.key.toLowerCase();
  const sortedMods = [...new Set(modifiers)].sort();
  return [...sortedMods, key].join('+');
}

function isMac(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Mac|iPod|iPhone|iPad/.test(navigator.platform);
}

// Usage example
/*
function CommandPalette() {
  const [open, setOpen] = useState(false);

  useHotkeys('mod+k', () => setOpen(true));
  useHotkeys('esc', () => setOpen(false), { enabled: open });

  return open ? <div>Search...</div> : null;
}
*/
