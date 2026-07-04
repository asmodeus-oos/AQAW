import { useEffect, useCallback } from 'react';

type KeyPredicate = (e: KeyboardEvent) => boolean;

interface ShortcutOptions {
  key: string | KeyPredicate;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
}

export function useKeyboardShortcut(
  options: ShortcutOptions,
  callback: (e: KeyboardEvent) => void
) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const isKeyMatch = typeof options.key === 'function' 
        ? options.key(event) 
        : event.key.toLowerCase() === options.key.toLowerCase();

      if (!isKeyMatch) return;

      if (options.ctrlKey && !event.ctrlKey) return;
      if (options.metaKey && !event.metaKey) return;
      if (options.shiftKey && !event.shiftKey) return;
      if (options.altKey && !event.altKey) return;

      if (options.preventDefault) {
        event.preventDefault();
      }
      
      if (options.stopPropagation) {
        event.stopPropagation();
      }

      callback(event);
    },
    [options, callback]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
}
