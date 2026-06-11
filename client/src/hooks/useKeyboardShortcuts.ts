import { useEffect } from "react";

interface KeyboardShortcutMap {
  [key: string]: () => void;
}

export function useKeyboardShortcuts(shortcuts: KeyboardShortcutMap) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in input fields
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      // Create a key string like "ctrl+k" or "shift+d"
      const keys = [];
      if (event.ctrlKey || event.metaKey) keys.push("ctrl");
      if (event.shiftKey) keys.push("shift");
      if (event.altKey) keys.push("alt");
      keys.push(event.key.toLowerCase());

      const keyString = keys.join("+");

      // Check if this shortcut exists
      if (shortcuts[keyString]) {
        event.preventDefault();
        shortcuts[keyString]();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcuts]);
}

/**
 * Common keyboard shortcuts:
 * - ctrl+k: Search/command palette
 * - d: Dismiss/delete
 * - r: Reply
 * - a: Archive
 * - m: Mark as read
 * - j: Next item
 * - k: Previous item
 * - ?: Show help
 */
